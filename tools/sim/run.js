#!/usr/bin/env node
// Gloamlings battle simulator: thousands of headless fights with the game's own engine and data.
//   node tools/sim/run.js                    full report (markdown) to stdout
//   node tools/sim/run.js --quick            fewer fights per cell, for a fast look
//   node tools/sim/run.js --check            also test the balance targets; exits 1 if any fail
//   node tools/sim/run.js --json out.json    save the headline numbers
//   node tools/sim/run.js --compare old.json print a before and after list against a saved run
//   --seed N (default 1), --n N fights per cell, --policy ai|greedy (how side A picks moves)
// Use it as a regression check after any change to moves, statuses, species stats or the damage line.
'use strict';
const fs = require('fs');
const load = require('./game');
const { fight } = require('./fight');
const DMG = require('./dmg');

// ---- options ----
const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf('--' + k); return i < 0 ? d : argv[i + 1]; };
const has = k => argv.includes('--' + k);
const SEED = +opt('seed', 1), QUICK = has('quick'), N = +opt('n', QUICK ? 60 : 300), POLICY = opt('policy', 'ai');
const G = load({ seed: SEED });

// ---- targets (from the ticket "Battle simulator and number tuning pass 1") ----
const T = {
  wildRounds: [4, 6],     // median rounds for an equal-level 1v1 wild fight
  bossRounds: [12, 18],   // median rounds for a boss fight (boss team vs a party of three at the boss's level)
  oneHitMax: 2 / 3,       // no move's 95th-percentile hit should take this share of an equal-level foe's HP
  lv2v7: .001,            // chance a Lv 2 knocks out a Lv 7 with its first two hits
};

// ---- helpers ----
const rng = load.rng(SEED * 7919 + 11);   // scenario picks, separate from the engine's stream
const pickOf = a => a[Math.floor(rng() * a.length)];
const q = (xs, p) => { if (!xs.length) return NaN; const s = xs.slice().sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
const mean = xs => xs.reduce((a, b) => a + b, 0) / (xs.length || 1);
const pc = x => isNaN(x) ? '-' : Math.round(x * 100) + '%';
const f1 = x => isNaN(x) ? '-' : (Math.round(x * 10) / 10).toString();
const table = (head, rows) => ['| ' + head.join(' | ') + ' |', '|' + head.map(() => '---').join('|') + '|', ...rows.map(r => '| ' + r.join(' | ') + ' |')].join('\n');
const out = [];
const say = s => out.push(s);

// Which species you'd meet at level L: not legendary, the right stage for the level (evolved forms from
// their earlier form's evolution level; unevolved forms below their own; the last form of a line from then
// on), single-stage species up to the next stage's wild floor.
const SPECIES = G.ORDER.filter(id => !G.SP[id].legend && id !== 'backlink');
function validAt(id, L) {
  const sp = G.SP[id];
  if (L < G.wildFloor(id)) return false;
  if (sp.evo) return L < (sp.evoLv || G.MAX_LV);
  if (G.ORDER.some(k => G.SP[k].evo === id)) return true;
  const next = G.EVO_WILD_MIN[sp.s + 1];
  return !next || L < next;
}
const pool = (L, f = () => true) => SPECIES.filter(id => validAt(id, L) && f(G.SP[id]));

async function many(n, mk, o = {}) {
  const res = [];
  for (let i = 0; i < n; i++) { const [A, B] = mk(i); const x = await fight(G, A, B, Object.assign({ policy: POLICY }, o)); x.A = A; x.B = B; res.push(x); }
  return res;
}
const summary = res => {
  const rd = res.map(x => x.rounds);
  return { n: res.length, med: q(rd, .5), mean: mean(rd), p10: q(rd, .1), p90: q(rd, .9), win: res.filter(x => x.win === 'A').length / res.length, draw: res.filter(x => x.win === 'draw').length / res.length, inBand: (lo, hi) => rd.filter(v => v >= lo && v <= hi).length / rd.length };
};

const J = { seed: SEED, n: N, policy: POLICY, equal: {}, gap: {}, boss: {}, moves: {}, lv2v7: null, checks: {} };

(async () => {
  const t0 = Date.now();
  say(`# Gloamlings battle simulator\n\nSeed ${SEED}, ${N} fights per cell, side A uses the ${POLICY === 'ai' ? "game's foe AI" : 'greedy (highest expected damage)'} policy. ` +
    `Damage in live fights comes from the game's own doMove${G.dmgCalc ? ' (pure dmgCalc found)' : '; the analytic tables use the temporary local copy in tools/sim/dmg.js'}.`);

  // 1. Equal level 1v1
  say('\n## 1. Equal-level wild fights (1 v 1)\n\nTarget: a median of ' + T.wildRounds.join(' to ') + ' rounds. A round is one move from each side.');
  const LEVELS = [5, 15, 30, 50, 80, 120, 150];
  const equalAll = [], rows = [];
  for (const L of LEVELS) {
    const P = pool(L);
    const res = await many(N, () => [[{ sp: pickOf(P), lv: L }], [{ sp: pickOf(P), lv: L }]]);
    equalAll.push(...res);
    const s = summary(res);
    J.equal[L] = { med: s.med, mean: +s.mean.toFixed(2), inBand: +s.inBand(...T.wildRounds).toFixed(3), draw: s.draw };
    rows.push([L, P.length, s.med, f1(s.mean), `${s.p10} to ${s.p90}`, pc(s.inBand(...T.wildRounds)), pc(s.draw)]);
  }
  say(table(['Lv', 'Species', 'Median rounds', 'Mean', '10th to 90th', 'In 4 to 6', 'Timed out'], rows));

  // 2. Level gaps
  say('\n## 2. Level gap (1 v 1)\n\nWin rate of a creature at the row level against a foe that many levels above (+) or below (-). Same stage pool at the row level.');
  const GAPS = [-10, -5, -2, 0, 2, 5, 10], BASES = [10, 30, 60, 100];
  const grows = [];
  for (const L of BASES) {
    const row = [L];
    J.gap[L] = {};
    for (const g of GAPS) {
      const P = pool(L), Pf = pool(Math.max(2, L + g));
      const res = await many(Math.max(40, N / 2 | 0), () => [[{ sp: pickOf(P), lv: L }], [{ sp: pickOf(Pf), lv: Math.max(2, L + g) }]]);
      const s = summary(res);
      J.gap[L][g] = +s.win.toFixed(3);
      row.push(`${pc(s.win)} (${s.med}r)`);
    }
    grows.push(row);
  }
  say(table(['Lv', ...GAPS.map(g => (g > 0 ? 'foe +' : g < 0 ? 'foe ' : 'even ') + (g || ''))], grows));

  // 3. Schools
  const SL = 40;
  say(`\n## 3. School against school (Lv ${SL}, 1 v 1)\n\nRow school's win rate against the column school. The matchup table gives 1.5 times damage one way and 0.67 the other, but neutral moves ignore schools.`);
  const sch = G.SC_ORDER, srows = [];
  for (const a of sch) {
    const Pa = pool(SL, s => s.sc === a), row = [G.SC[a].n];
    let tot = 0, cnt = 0;
    for (const b of sch) {
      const Pb = pool(SL, s => s.sc === b);
      if (!Pa.length || !Pb.length || a === b) { row.push(a === b ? '·' : '-'); continue; }
      const res = await many(Math.max(30, N / 6 | 0), () => [[{ sp: pickOf(Pa), lv: SL }], [{ sp: pickOf(Pb), lv: SL }]]);
      const w = summary(res).win; tot += w; cnt++;
      row.push(pc(w).replace('%', ''));
    }
    row.push(pc(tot / (cnt || 1)));
    srows.push(row);
  }
  say(table(['', ...sch.map(k => G.SC[k].n.slice(0, 4)), 'All'], srows));

  // 4. Archetypes and stages, from the equal-level fights
  say('\n## 4. Archetypes (equal-level fights from section 1)\n');
  const arch = {};
  for (const x of equalAll) {
    const a = G.SP[x.A[0].sp].arch, b = G.SP[x.B[0].sp].arch;
    if (a === b) continue;
    (arch[a] = arch[a] || []).push(x.win === 'A' ? 1 : 0);
    (arch[b] = arch[b] || []).push(x.win === 'B' ? 1 : 0);
  }
  say(table(['Archetype', 'Fights', 'Win rate'], Object.keys(arch).sort().map(k => [k, arch[k].length, pc(mean(arch[k]))])));

  // 5. Moves
  say(`\n## 5. Biggest single hits (equal level)\n\nShare of the target's max HP that one hit took, from the hits in section 1 that landed on a target with at least that much HP left (so overkill doesn't hide a big hit). Flag: 95th percentile above ${pc(T.oneHitMax)}.`);
  const byMv = {};
  for (const x of equalAll) for (const h of x.hits) if (h.alv === h.dlv && h.room >= T.oneHitMax && G.MV[h.mv]) (byMv[h.mv] = byMv[h.mv] || []).push(h.share);
  const mvRows = Object.entries(byMv).filter(([, v]) => v.length >= 20).map(([k, v]) => ({ k, n: v.length, mean: mean(v), p95: q(v, .95), max: q(v, 1) })).sort((a, b) => b.p95 - a.p95);
  for (const m of mvRows) J.moves[m.k] = { mean: +m.mean.toFixed(3), p95: +m.p95.toFixed(3) };
  const flagged = mvRows.filter(m => m.p95 > T.oneHitMax);
  say(table(['Move', 'Power', 'Hits', 'Mean', '95th', 'Max', ''], mvRows.slice(0, 15).map(m => [`${G.MV[m.k].n} (${m.k})`, G.MV[m.k].p + (G.MV[m.k].sw ? ' sw' : ''), m.n, pc(m.mean), pc(m.p95), pc(m.max), m.p95 > T.oneHitMax ? 'FLAG' : ''])));
  say(`\n${flagged.length} move(s) flagged out of ${mvRows.length} with 20 or more qualifying hits. ${Object.keys(G.MV).length - mvRows.length} moves had fewer (utility moves, or learned too rarely at the sampled levels).`);

  // 6. Bosses
  say('\n## 6. Bosses (current zones)\n\nThe boss team against a party of three random species at the boss\'s top level. Target: a median of ' + T.bossRounds.join(' to ') + ' rounds.');
  const brows = [];
  for (const z0 of G.ZONES) {
    // 2.0: boss data lives in src/data/bosses/<id>.js; fall back to the old regions.js field
    const bd = G.BOSSES && G.BOSSES[z0.id] && G.BOSSES[z0.id].boss, z = bd && bd.team && bd.team.length ? Object.assign({}, z0, { boss: bd }) : z0;
    if (!z.boss || !z.boss.team) continue;
    const top = Math.max(...z.boss.team.map(t => t[1]));
    const P = pool(top);
    const res = await many(Math.max(60, N / 2 | 0), () => [[0, 1, 2].map(() => ({ sp: pickOf(P), lv: top })), z.boss.team.map(([sp, lv]) => ({ sp, lv }))]);
    const s = summary(res);
    J.boss[z.id] = { med: s.med, win: +s.win.toFixed(3) };
    brows.push([`${z.boss.n} (${z.n})`, z.boss.team.map(t => `${G.SP[t[0]].n} ${t[1]}`).join(', '), s.med, `${s.p10} to ${s.p90}`, pc(s.win)]);
  }
  say(table(['Boss', 'Team', 'Median rounds', '10th to 90th', 'Party wins'], brows));

  // 7. "Level 2 knocked out my level 7 in two hits"
  say('\n## 7. "A level 2 knocked out my level 7 in two hits"\n');
  const P2 = pool(2), P7 = pool(7);
  // Worst case on paper: the Lv 2's best move, both hits at top roll and crit, with and without top swing
  const worstCase = useSw => {
    let w = { share: 0 };
    for (const a of P2) for (const d of P7) {
      const A = G.mkB({ sp: a, lv: 2 }, false), D = G.mkB({ sp: d, lv: 7 }, false);
      for (const k of A.moves) {
        const m = G.MV[k]; if (!m.p) continue;
        const two = 2 * DMG.hit(G, k, A, D, { roll: 'hi', crit: true, sw: useSw && m.sw ? m.sw[1] : 1 }) / D.maxHp;
        if (two > w.share) w = { share: two, a, d, k };
      }
    }
    return w;
  };
  const wPlain = worstCase(false), wSw = worstCase(true);
  const rep = await many(Math.max(2000, N * 5), () => [[{ sp: pickOf(P2), lv: 2 }], [{ sp: pickOf(P7), lv: 7 }]], { maxRounds: 30 });
  let ko2 = 0;
  for (const x of rep) { const mine = x.hits.filter(h => h.byA); if (x.win === 'A' && mine.length <= 2) ko2++; }
  const winLow = rep.filter(x => x.win === 'A').length / rep.length;
  J.lv2v7 = { twoHitKO: ko2 / rep.length, worstTwo: +wPlain.share.toFixed(3), worstTwoSwing: +wSw.share.toFixed(3), lv2wins: +winLow.toFixed(3) };
  const wl = w => `${G.SP[w.a].n}'s ${G.MV[w.k].n} into ${G.SP[w.d].n}: ${pc(w.share)} of its HP`;
  say(`- Monte Carlo, ${rep.length} fights of a random Lv 2 against a random Lv 7: the Lv 2 knocked the Lv 7 out within its own first two hits in **${ko2}** fights (${(ko2 / rep.length * 100).toFixed(2)}%). The Lv 2 won ${pc(winLow)} of them overall.`);
  say(`- Worst case on paper, both hits at top roll and both crits: ${wl(wPlain)}.`);
  say(`- The same with swingy power at the top of its range (once the engine reads \`sw\`): ${wl(wSw)}.`);
  say(`- Verdict: ${ko2 ? 'reproduced in live fights.' : wPlain.share >= 1 ? 'possible on paper with two crits, not seen in live fights.' : wSw.share >= 1 ? 'not possible today; possible once swingy power is live, with two crits and two top swings.' : 'cleared: not possible even on paper.'}`);

  // Checks
  const C = J.checks;
  C.wildRounds = LEVELS.every(L => J.equal[L].med >= T.wildRounds[0] && J.equal[L].med <= T.wildRounds[1]);
  C.bossRounds = Object.values(J.boss).every(b => b.med >= T.bossRounds[0] && b.med <= T.bossRounds[1]);
  C.oneHitMax = flagged.length === 0;
  C.lv2v7 = J.lv2v7.twoHitKO <= T.lv2v7;
  say('\n## Targets\n');
  say(table(['Target', 'Result'], [
    [`Wild fight median ${T.wildRounds.join(' to ')} rounds at every level`, C.wildRounds ? 'PASS' : 'FAIL: ' + LEVELS.filter(L => J.equal[L].med < T.wildRounds[0] || J.equal[L].med > T.wildRounds[1]).map(L => `Lv ${L} ${J.equal[L].med}`).join(', ')],
    [`Boss fight median ${T.bossRounds.join(' to ')} rounds`, C.bossRounds ? 'PASS' : 'FAIL: ' + Object.entries(J.boss).map(([k, b]) => `${k} ${b.med}`).join(', ')],
    [`No move's 95th-percentile hit over ${pc(T.oneHitMax)} of an equal-level foe`, C.oneHitMax ? 'PASS' : 'FAIL: ' + flagged.map(m => m.k).join(', ')],
    [`Lv 2 two-hit KO of a Lv 7 under ${T.lv2v7 * 100}%`, C.lv2v7 ? 'PASS' : `FAIL: ${(J.lv2v7.twoHitKO * 100).toFixed(2)}%`],
  ]));
  say(`\n${((Date.now() - t0) / 1000).toFixed(1)} s.`);

  // Before and after
  const cmp = opt('compare');
  if (cmp) {
    const old = JSON.parse(fs.readFileSync(cmp, 'utf8')), lines = [];
    for (const L of Object.keys(J.equal)) if (old.equal[L] && old.equal[L].med !== J.equal[L].med) lines.push(`- Lv ${L} wild fight: ${old.equal[L].med} → ${J.equal[L].med} rounds (median)`);
    for (const k of Object.keys(J.boss)) if (old.boss[k] && (old.boss[k].med !== J.boss[k].med || Math.abs(old.boss[k].win - J.boss[k].win) > .05)) lines.push(`- Boss ${k}: ${old.boss[k].med} → ${J.boss[k].med} rounds, party wins ${pc(old.boss[k].win)} → ${pc(J.boss[k].win)}`);
    for (const k of Object.keys(J.moves)) if (old.moves[k] && Math.abs(old.moves[k].p95 - J.moves[k].p95) > .05) lines.push(`- ${G.MV[k].n}: 95th-percentile hit ${pc(old.moves[k].p95)} → ${pc(J.moves[k].p95)}`);
    if (old.lv2v7 && old.lv2v7.twoHitKO !== J.lv2v7.twoHitKO) lines.push(`- Lv 2 two-hit KO of Lv 7: ${(old.lv2v7.twoHitKO * 100).toFixed(2)}% → ${(J.lv2v7.twoHitKO * 100).toFixed(2)}%`);
    say(`\n## Before and after (against ${cmp})\n\n` + (lines.join('\n') || 'No change worth listing.'));
  }

  console.log(out.join('\n'));
  const jp = opt('json');
  if (jp) fs.writeFileSync(jp, JSON.stringify(J, null, 1));
  if (has('check') && Object.values(C).some(v => !v)) process.exit(1);
})().catch(e => { console.error(e); process.exit(2); });
