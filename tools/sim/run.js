#!/usr/bin/env node
// Gloamlings battle simulator: thousands of headless fights with the game's own engine and data.
//   node tools/sim/run.js                    full report (markdown) to stdout
//   node tools/sim/run.js --quick            fewer fights per cell, for a fast look
//   node tools/sim/run.js --check            also test the balance targets; exits 1 if any fail
//   node tools/sim/run.js --json out.json    save the headline numbers
//   node tools/sim/run.js --compare old.json print a before and after list against a saved run
//   --tweak try.js  run with trial numbers: try.js exports (G) => { G.MV.x.p = 90; ... }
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
// --tweak file.js: a module exporting (G) => {...} that changes data in the sandbox before the run, to try numbers without editing src/
if (opt('tweak')) require(require('path').resolve(opt('tweak')))(G);

// ---- targets (from the ticket "Battle simulator and number tuning pass 1") ----
const T = {
  wildRounds: [4, 6],     // median rounds for an equal-level 1v1 wild fight
  bossRounds: [12, 18],   // median rounds for a boss fight (boss team vs a party of three at the boss's level)
  bossWin: [.4, .75],     // D1: a random party of three at the boss's level should win this share (care off, so a cared-for party does better)
  schoolMirror: 8,        // D1: median rounds of a school against itself, at any sampled level, at most this
  oneHitMax: 2 / 3,       // no move's 95th-percentile non-crit hit should take this share of an equal-level foe's HP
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

const J = { seed: SEED, n: N, policy: POLICY, equal: {}, gap: {}, boss: {}, subs: {}, mirror: {}, moves: {}, lv2v7: null, checks: {} };

(async () => {
  const t0 = Date.now();
  say(`# Gloamlings battle simulator\n\nSeed ${SEED}, ${N} fights per cell, side A uses the ${POLICY === 'ai' ? "game's foe AI" : 'greedy (highest expected damage)'} policy. ` +
    `Live fights run the game's own doMove; the analytic tables call its pure dmgCalc.`);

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
  // Each school's win rate in the cross-school fights of section 1, by level
  const byLv = {};
  for (const x of equalAll) {
    const a = G.SP[x.A[0].sp].sc, b = G.SP[x.B[0].sp].sc, L = x.A[0].lv;
    if (a === b || x.win === 'draw') continue;
    for (const [k, w] of [[a, x.win === 'A'], [b, x.win === 'B']]) { const c = ((byLv[k] = byLv[k] || {})[L] = byLv[k][L] || [0, 0]); c[0] += w; c[1]++; }
  }
  J.schools = {};
  say('\nEach school\'s win rate against other schools in the equal-level fights of section 1 (small samples per cell; read the All column).\n');
  say(table(['School', ...LEVELS.map(L => 'Lv ' + L), 'All'], sch.map(k => {
    const c = byLv[k] || {}, tot = Object.values(c).reduce((s, v) => [s[0] + v[0], s[1] + v[1]], [0, 0]);
    J.schools[k] = +(tot[0] / (tot[1] || 1)).toFixed(3);
    return [G.SC[k].n, ...LEVELS.map(L => c[L] ? pc(c[L][0] / c[L][1]) : '-'), pc(tot[0] / (tot[1] || 1))];
  })));

  // 3b. Fight length by school: each school against itself, where stalling kits (wards, heals, sleep) add up
  const ML = [15, 50, 80, 120];
  say(`\n## 3b. Fight length by school (own school against itself, 1 v 1)\n\nMedian rounds, 90th percentile in brackets. Target: median at most ${T.schoolMirror} at every level. Timed out at 40 rounds.`);
  const mrows = [];
  for (const k of sch) {
    const row = [G.SC[k].n];
    J.mirror[k] = {};
    for (const L of ML) {
      const Pk = pool(L, s => s.sc === k);
      if (!Pk.length) { row.push('-'); continue; }
      const s = summary(await many(Math.max(40, N / 3 | 0), () => [[{ sp: pickOf(Pk), lv: L }], [{ sp: pickOf(Pk), lv: L }]], { maxRounds: 40 }));
      J.mirror[k][L] = { med: s.med, p90: s.p90, draw: +s.draw.toFixed(3) };
      row.push(`${s.med} (${s.p90})${s.draw ? ' ' + pc(s.draw) + ' timed out' : ''}`);
    }
    mrows.push(row);
  }
  say(table(['School', ...ML.map(L => 'Lv ' + L)], mrows));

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
  say(`\n## 5. Biggest single hits (equal level)\n\nIn live fights: share of the target's max HP that one hit took, from the hits in section 1 that landed on a target with at least that much HP left (so overkill doesn't hide a big hit). Crits (6% of hits, 1.5 times damage) are left out: they are meant to spike. Flag: 95th percentile above ${pc(T.oneHitMax)}.`);
  const byMv = {};
  for (const x of equalAll) for (const h of x.hits) if (h.alv === h.dlv && h.room >= T.oneHitMax && !h.crit && G.MV[h.mv]) (byMv[h.mv] = byMv[h.mv] || []).push(h.share);
  const mvRows = Object.entries(byMv).filter(([, v]) => v.length >= 20).map(([k, v]) => ({ k, n: v.length, mean: mean(v), p95: q(v, .95), max: q(v, 1) })).sort((a, b) => b.p95 - a.p95);
  for (const m of mvRows) J.moves[m.k] = { mean: +m.mean.toFixed(3), p95: +m.p95.toFixed(3) };
  say(table(['Move', 'Power', 'Hits', 'Mean', '95th', 'Max'], mvRows.slice(0, 12).map(m => [`${G.MV[m.k].n} (${m.k})`, G.MV[m.k].p + (G.MV[m.k].sw ? ' sw' : ''), m.n, pc(m.mean), pc(m.p95), pc(m.max)])));
  // The check itself is analytic, so it doesn't depend on the seed: every species that carries the move in its
  // best four at a sampled level, against every species in that level's pool, average roll and swing, no crit,
  // no stat changes, school matchup neutral (a 1.5 times matchup is the point of the school web, so it isn't
  // held against the move), same-element bonus included. The 95th percentile of those must stay under the target.
  const an = {};
  for (const L of LEVELS) {
    const P = pool(L), F = P.map(id => G.mkB({ sp: id, lv: L }, false));
    for (const a of F) for (const k of a.moves) {
      if (!G.MV[k].p) continue;
      const xs = an[k] = an[k] || [];
      for (const d of F) xs.push(DMG.hit(G, k, a, Object.assign({}, d, { sc: null })) / d.maxHp);
    }
  }
  const anRows = Object.entries(an).map(([k, v]) => ({ k, n: v.length, p50: q(v, .5), p95: q(v, .95), max: q(v, 1) })).sort((a, b) => b.p95 - a.p95);
  for (const m of anRows) (J.moves[m.k] = J.moves[m.k] || {}).hit95 = +m.p95.toFixed(3);
  const flagged = anRows.filter(m => m.p95 > T.oneHitMax);
  say(`\nThe check, on paper: each move from every species that carries it at a sampled level into every species of that level, average roll, no crit, neutral school matchup. Flag: 95th percentile above ${pc(T.oneHitMax)}.\n`);
  say(table(['Move', 'Power', 'Pairs', 'Median', '95th', 'Max', ''], anRows.slice(0, 12).map(m => [`${G.MV[m.k].n} (${m.k})`, G.MV[m.k].p + (G.MV[m.k].sw ? ' sw' : ''), m.n, pc(m.p50), pc(m.p95), pc(m.max), m.p95 > T.oneHitMax ? 'FLAG' : ''])));
  say(`\n${flagged.length} move(s) flagged out of ${anRows.length} damaging moves in use at the sampled levels.`);

  // 6. Bosses
  say('\n## 6. Bosses (current zones)\n\nThe boss team against a party of three random species at the boss\'s top level. Target: a median of ' + T.bossRounds.join(' to ') + ' rounds.');
  const brows = [];
  for (const z0 of G.ZONES) {
    // 2.0: boss data lives in src/data/bosses/<id>.js; fall back to the old regions.js field
    const bd = G.BOSSES && G.BOSSES[z0.id] && G.BOSSES[z0.id].boss, z = bd && bd.team && bd.team.length ? Object.assign({}, z0, { boss: bd }) : z0;
    if (!z.boss || !z.boss.team) continue;
    const top = Math.max(...z.boss.team.map(t => t[1]));
    const P = pool(top);
    const res = await many(Math.max(60, N / 2 | 0), () => [[0, 1, 2].map(() => ({ sp: pickOf(P), lv: top })), z.boss.team.map(([sp, lv]) => ({ sp, lv, edge: z.boss.edge || 1 }))]);
    const s = summary(res);
    J.boss[z.id] = { med: s.med, win: +s.win.toFixed(3) };
    brows.push([`${z.boss.n} (${z.n})`, z.boss.team.map(t => `${G.SP[t[0]].n} ${t[1]}`).join(', '), s.med, `${s.p10} to ${s.p90}`, pc(s.win)]);
  }
  say(table(['Boss', 'Team', 'Median rounds', '10th to 90th', 'Party wins'], brows));
  // Sub-bosses: same test at each sub-boss's top level, so a boss softer than its own sub-bosses shows up
  say('\nSub-bosses, the same test at each one\'s top level. Target for both tables: the party wins ' + T.bossWin.map(pc).join(' to ') + '.');
  const sbrows = [];
  for (const z0 of G.ZONES) {
    const subs = (G.BOSSES && G.BOSSES[z0.id] && G.BOSSES[z0.id].subs) || [];
    for (const c of subs) {
      if (!c.team || !c.team.length) continue;
      const top = Math.max(...c.team.map(t => t[1])), P = pool(top);
      const s = summary(await many(Math.max(60, N / 2 | 0), () => [[0, 1, 2].map(() => ({ sp: pickOf(P), lv: top })), c.team.map(([sp, lv]) => ({ sp, lv, edge: c.edge || 1 }))]));
      (J.subs[z0.id] = J.subs[z0.id] || []).push({ med: s.med, win: +s.win.toFixed(3) });
      sbrows.push([`${c.n} (${z0.n})`, c.team.map(t => `${G.SP[t[0]].n} ${t[1]}`).join(', '), s.med, pc(s.win)]);
    }
  }
  say(table(['Sub-boss', 'Team', 'Median rounds', 'Party wins'], sbrows));

  // 6b. Battle stakes: HP carries between fights, so a region's sub-bosses wear the party down before its boss
  if (has('chain')) {
    say('\n## 6b. Region ladders with carried HP (--chain)\n\nA party of three random species at the boss\'s top level fights every sub-boss in order, then the boss, with no healing and no items in between. A creature that faints stays out (Worn out). Fresh is the boss table above.');
    J.chain = {};
    const crows = [];
    for (const z0 of G.ZONES) {
      const bz = G.BOSSES && G.BOSSES[z0.id];
      if (!bz || !bz.boss || !bz.boss.team || !bz.boss.team.length) continue;
      const ladder = [...(bz.subs || []).filter(c => c.team && c.team.length), bz.boss];
      const top = Math.max(...bz.boss.team.map(t => t[1])), P = pool(top), n = Math.max(60, N / 2 | 0);
      let wins = 0, reach = 0, hpAtBoss = [];
      for (let i = 0; i < n; i++) {
        let party = [0, 1, 2].map(() => ({ sp: pickOf(P), lv: top, hpf: 1 })), ok = true;
        for (let k = 0; k < ladder.length; k++) {
          const c = ladder[k], up = party.filter(s => s.hpf > 0);
          if (!up.length) { ok = false; break; }
          if (k === ladder.length - 1) { reach++; hpAtBoss.push(mean(party.map(s => s.hpf))); }
          const x = await fight(G, up, c.team.map(([sp, lv]) => ({ sp, lv, edge: c.edge || 1 })), { policy: POLICY });
          up.forEach((s, j) => { s.hpf = x.left[j]; });
          if (x.win !== 'A') { ok = false; break; }
        }
        if (ok) wins++;
      }
      const fresh = J.boss[z0.id] ? J.boss[z0.id].win : NaN;
      J.chain[z0.id] = { win: +(wins / n).toFixed(3), reach: +(reach / n).toFixed(3), hp: +mean(hpAtBoss).toFixed(3) };
      crows.push([`${bz.boss.n} (${z0.n})`, ladder.length - 1, pc(reach / n), pc(mean(hpAtBoss)), pc(wins / n), pc(fresh), wins / n < T.bossWin[0] ? 'below target' : '']);
    }
    say(table(['Boss', 'Sub-bosses first', 'Reach the boss', 'Party HP at the boss', 'Clear the ladder', 'Boss alone, fresh', ''], crows));
  }

  // 6c. Battle stakes: what healing costs against what a win pays
  if (has('costs')) {
    say('\n## 6c. Healing cost against win pay (--costs)\n\nEqual-level 1 v 1 wild fights the player wins. "HP lost" is the median share of max HP the winner lost. The cost columns are glints to heal that much back with each item, at the prices for a player whose top Gloamling is that level. Silas is the price of his 1st, 2nd and 3rd paid heal of the day (after the handoff), each a full party heal. Rest is hours awake to get it back for free.');
    J.costs = {};
    const krows = [];
    for (const L of [5, 10, 25, 45, 80]) {
      const P = pool(L);
      const res = (await many(N, () => [[{ sp: pickOf(P), lv: L }], [{ sp: pickOf(P), lv: L }]])).filter(x => x.win === 'A');
      const lost = q(res.map(x => 1 - x.left[0]), .5), hp = q(res.map(x => G.stat(x.A[0].sp, L, 'hp')), .5);
      const pay = G.winPay(L), it = k => G.itemPriceAt(k, L);
      const dab = Math.ceil(lost * hp / G.ITEMS.dab.flat) * it('dab'), salve = Math.ceil(lost / G.ITEMS.salve.heal) * it('salve'), tonic = Math.ceil(lost / G.ITEMS.tonic.heal) * it('tonic');
      const size = G.HEAL.hp ? Math.min(1, Math.max(G.HEAL.hp.min, Math.pow(G.HEAL.hp.ref / hp, G.HEAL.hp.pow))) : 1;
      const rest = lost * 100 / (G.HEAL.awake * size), silas = [0, 1, 2].map(n => G.silasPriceAt(n, L));
      J.costs[L] = { pay, lost: +lost.toFixed(3), hp, dab, salve, tonic, silas, rest: +rest.toFixed(2) };
      krows.push([L, pay, hp, pc(lost), `${dab} (${it('dab')} each)`, `${salve} (${it('salve')} each)`, `${tonic} (${it('tonic')} each)`, silas.join(' / '), f1(rest) + 'h']);
    }
    say(table(['Lv', 'Win pays', 'Max HP', 'HP lost', 'Moss Dab', 'Fen Salve', 'Hearth Tonic', 'Silas 1st / 2nd / 3rd', 'Rest'], krows));
  }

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
        const two = 2 * DMG.hit(G, k, A, D, { roll: 'hi', crit: true, sw: m.sw ? (useSw ? m.sw[1] : m.sw[0]) : undefined }) / D.maxHp;
        if (two > w.share) w = { share: two, a, d, k };
      }
    }
    return w;
  };
  const wPlain = worstCase(false), wSw = worstCase(true);
  const rep = await many(Math.max(10000, N * 30), () => [[{ sp: pickOf(P2), lv: 2 }], [{ sp: pickOf(P7), lv: 7 }]], { maxRounds: 30 });
  let ko2 = 0;
  for (const x of rep) { const mine = x.hits.filter(h => h.byA); if (x.win === 'A' && mine.length <= 2) ko2++; }
  const winLow = rep.filter(x => x.win === 'A').length / rep.length;
  J.lv2v7 = { twoHitKO: ko2 / rep.length, worstTwo: +wPlain.share.toFixed(3), worstTwoSwing: +wSw.share.toFixed(3), lv2wins: +winLow.toFixed(3) };
  const wl = w => `${G.SP[w.a].n}'s ${G.MV[w.k].n} into ${G.SP[w.d].n}: ${pc(w.share)} of its HP`;
  say(`- Monte Carlo, ${rep.length} fights of a random Lv 2 against a random Lv 7: the Lv 2 knocked the Lv 7 out within its own first two hits in **${ko2}** fights (${(ko2 / rep.length * 100).toFixed(2)}%). The Lv 2 won ${pc(winLow)} of them overall.`);
  say(`- Worst case on paper, both hits at top roll and both crits: ${wl(wPlain)}.`);
  say(`- The same with swingy power at the top of its range: ${wl(wSw)}.`);
  say(`- Verdict: ${ko2 ? `reproduced in live fights, ${ko2} in ${rep.length}.` : wPlain.share >= 1 ? 'possible on paper with two crits, not seen in live fights.' : wSw.share >= 1 ? 'only with a swingy move at the top of its range plus two crits; not seen in live fights.' : 'cleared: not possible even on paper.'}`);

  // Checks
  const C = J.checks;
  C.wildRounds = LEVELS.every(L => J.equal[L].med >= T.wildRounds[0] && J.equal[L].med <= T.wildRounds[1]);
  C.bossRounds = Object.values(J.boss).every(b => b.med >= T.bossRounds[0] && b.med <= T.bossRounds[1]);
  C.bossWin = Object.values(J.boss).every(b => b.win >= T.bossWin[0] && b.win <= T.bossWin[1]);
  C.schoolMirror = Object.values(J.mirror).every(m => Object.values(m).every(x => x.med <= T.schoolMirror));
  C.oneHitMax = flagged.length === 0;
  C.lv2v7 = J.lv2v7.twoHitKO <= T.lv2v7;
  say('\n## Targets\n');
  say(table(['Target', 'Result'], [
    [`Wild fight median ${T.wildRounds.join(' to ')} rounds at every level`, C.wildRounds ? 'PASS' : 'FAIL: ' + LEVELS.filter(L => J.equal[L].med < T.wildRounds[0] || J.equal[L].med > T.wildRounds[1]).map(L => `Lv ${L} ${J.equal[L].med}`).join(', ')],
    [`Boss fight median ${T.bossRounds.join(' to ')} rounds`, C.bossRounds ? 'PASS' : 'FAIL: ' + Object.entries(J.boss).filter(([, b]) => b.med < T.bossRounds[0] || b.med > T.bossRounds[1]).map(([k, b]) => `${k} ${b.med}`).join(', ')],
    [`Boss: a random party at its level wins ${T.bossWin.map(pc).join(' to ')}`, C.bossWin ? 'PASS' : 'FAIL: ' + Object.entries(J.boss).filter(([, b]) => b.win < T.bossWin[0] || b.win > T.bossWin[1]).map(([k, b]) => `${k} ${pc(b.win)}`).join(', ')],
    [`Own-school fight median at most ${T.schoolMirror} rounds`, C.schoolMirror ? 'PASS' : 'FAIL: ' + Object.entries(J.mirror).flatMap(([k, m]) => Object.entries(m).filter(([, x]) => x.med > T.schoolMirror).map(([L, x]) => `${k} Lv ${L} ${x.med}`)).join(', ')],
    [`No move's 95th-percentile hit (on paper, no crit, neutral matchup) over ${pc(T.oneHitMax)} of an equal-level foe`, C.oneHitMax ? 'PASS' : 'FAIL: ' + flagged.map(m => m.k).join(', ')],
    [`Lv 2 two-hit KO of a Lv 7 under ${T.lv2v7 * 100}%`, C.lv2v7 ? 'PASS' : `FAIL: ${(J.lv2v7.twoHitKO * 100).toFixed(2)}%`],
  ]));
  say(`\n${((Date.now() - t0) / 1000).toFixed(1)} s.`);

  // Before and after
  const cmp = opt('compare');
  if (cmp) {
    const old = JSON.parse(fs.readFileSync(cmp, 'utf8')), lines = [];
    for (const L of Object.keys(J.equal)) if (old.equal[L] && old.equal[L].med !== J.equal[L].med) lines.push(`- Lv ${L} wild fight: ${old.equal[L].med} → ${J.equal[L].med} rounds (median)`);
    for (const k of Object.keys(J.boss)) if (old.boss[k] && (old.boss[k].med !== J.boss[k].med || Math.abs(old.boss[k].win - J.boss[k].win) > .05)) lines.push(`- Boss ${k}: ${old.boss[k].med} → ${J.boss[k].med} rounds, party wins ${pc(old.boss[k].win)} → ${pc(J.boss[k].win)}`);
    for (const k of Object.keys(J.subs)) (J.subs[k] || []).forEach((b, i) => { const o = old.subs && old.subs[k] && old.subs[k][i]; if (o && Math.abs(o.win - b.win) > .05) lines.push(`- Sub-boss ${k} ${i + 1}: party wins ${pc(o.win)} → ${pc(b.win)}`); });
    for (const k of Object.keys(J.mirror)) for (const L of Object.keys(J.mirror[k])) { const o = old.mirror && old.mirror[k] && old.mirror[k][L]; if (o && (o.med !== J.mirror[k][L].med || Math.abs(o.p90 - J.mirror[k][L].p90) > 2)) lines.push(`- ${G.SC[k].n} against itself at Lv ${L}: ${o.med} (${o.p90}) → ${J.mirror[k][L].med} (${J.mirror[k][L].p90}) rounds, median (90th)`); }
    for (const k of Object.keys(J.moves)) if (old.moves[k] && Math.abs(old.moves[k].p95 - J.moves[k].p95) > .05) lines.push(`- ${G.MV[k].n}: 95th-percentile hit ${pc(old.moves[k].p95)} → ${pc(J.moves[k].p95)}`);
    if (old.lv2v7 && old.lv2v7.twoHitKO !== J.lv2v7.twoHitKO) lines.push(`- Lv 2 two-hit KO of Lv 7: ${(old.lv2v7.twoHitKO * 100).toFixed(2)}% → ${(J.lv2v7.twoHitKO * 100).toFixed(2)}%`);
    say(`\n## Before and after (against ${cmp})\n\n` + (lines.join('\n') || 'No change worth listing.'));
  }

  console.log(out.join('\n'));
  const jp = opt('json');
  if (jp) fs.writeFileSync(jp, JSON.stringify(J, null, 1));
  if (has('check') && Object.values(C).some(v => !v)) process.exit(1);
})().catch(e => { console.error(e); process.exit(2); });
