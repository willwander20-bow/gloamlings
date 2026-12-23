#!/usr/bin/env node
// Headless checks for the battle engine rules (2.0 engine follow-up). Run: node tools/engine-check.js
// Exits 1 if any check fails. Rates are checked over many seeded-free rolls with loose bounds.
'use strict';
const E = require('./load-engine');
E.ctx.paintHud = () => {}; // no DOM
const N = 20000; let fails = 0;
const ok = (c, msg) => { console.log((c ? 'PASS ' : 'FAIL ') + msg); if (!c) fails++; };
const spOf = sc => Object.keys(E.SP).find(k => E.SP[k].sc === sc);
const mk = (sc, lv = 50, o) => E.fighter(spOf(sc), lv, o);
const st = (id, left = 3) => ({ id, left, stacks: 1, fresh: false });
const fixed = v => () => v;
const pct = x => (100 * x).toFixed(1) + '%';

(async () => {
  // 1. pierce ignores Guard
  {
    const a = mk('void'), d = mk('order', 50, { guard: true });
    const plain = Object.assign({}, E.MV.vo_through, { pierce: false });
    const p = E.dmgCalc(E.MV.vo_through, a, d, fixed(.5)), q = E.dmgCalc(plain, a, d, fixed(.5));
    ok(p.pierced && Math.abs(p.dmg / q.dmg - 2.5) < .05, `pierce: Pass Through into Guard does ${p.dmg} vs ${q.dmg} without pierce (x${(p.dmg / q.dmg).toFixed(2)}, guard is x0.4)`);
    const d2 = mk('order', 50, { guard: true }); const a2 = mk('void');
    E.ctx.hitRoll = () => 'hit'; await E.doMove(a2, d2, 'vo_through'); delete E.ctx.hitRoll;
    ok(d2.guard === true && d2.hp < d2.maxHp, 'pierce: doMove leaves the Guard up and deals damage');
  }
  // 2. confusion self-hits
  {
    let hits = 0, lost = 0;
    for (let i = 0; i < 4000; i++) {
      const b = mk('dream', 50, { sts: [st('dr_daze')] }); const r = await E.stBefore(b, b.moves[0]);
      if (r.skip) { hits++; lost += b.maxHp - b.hp; }
    }
    const rate = hits / 4000;
    ok(Math.abs(rate - .33) < .03 && lost > 0, `confusion: Dazed fighter hit itself ${pct(rate)} of turns (set 33%), avg ${(lost / hits).toFixed(1)} damage per self-hit`);
    const b = mk('dream'); ok(E.selfHit(b, fixed(.5)) > 0 && E.selfHit(b, fixed(.5)) < b.maxHp * .25, `confusion: self-hit is a low-power hit (${E.selfHit(b, fixed(.5))} of ${b.maxHp} HP at Lv 50)`);
  }
  // 3. swingy power
  {
    const a = mk('chaos'), d = mk('order'); const m = E.MV.ch_entropy; const pw = [];
    for (let i = 0; i < N; i++) pw.push(E.dmgCalc(m, a, d).pow);
    const lo = Math.min(...pw), hi = Math.max(...pw), mean = pw.reduce((x, y) => x + y) / N;
    ok(lo >= m.p * m.sw[0] && hi <= m.p * m.sw[1] && lo < m.p * (m.sw[0] + .05) && hi > m.p * (m.sw[1] - .05), `swingy: Entropy power spread ${lo.toFixed(0)} to ${hi.toFixed(0)} (range ${m.p * m.sw[0]}-${m.p * m.sw[1]}), mean ${mean.toFixed(1)}`);
    ok(Math.abs(E.mvPow(m) - m.p * (m.sw[0] + m.sw[1]) / 2) < 1e-9, `swingy: foe AI counts Entropy at ${E.mvPow(m)} (middle of range)`);
  }
  // 4. evasion
  {
    const a = mk('light'), d = mk('shadow', 50, { sts: [st('sh_shroud')] }); let miss = 0;
    for (let i = 0; i < N; i++) if (E.hitRoll({ a: 100 }, a, d) !== 'hit') miss++;
    ok(Math.abs(miss / N - .3) < .02, `evasion: Shroud made a 100-accuracy move miss ${pct(miss / N)} (set 30%)`);
    const d2 = mk('shadow'); miss = 0; for (let i = 0; i < N; i++) if (E.hitRoll({ a: 100 }, a, d2) !== 'hit') miss++;
    ok(miss === 0, 'evasion: no Shroud, no misses');
  }
  // 5. noBuff blocks self boons
  {
    const b = mk('order', 50, { sts: [st('expose')] });
    const boons = ['or_bulwark', 'ch_surge', 'ru_inscribed', 'an_ward', 'an_hearth', 'an_honor', 'wi_bloom', 'wi_root'];
    ok(boons.every(id => E.stWould(b, id) === 'stripped'), 'Strip: Exposed blocks Bulwark, Surge, Inscribed, Ward, Hearthwarm, Honored, Bloom, Rooted');
    ok(E.stWould(b, 'bleed') === 'ok', 'Strip: afflictions still land on an Exposed fighter');
    await E.doMove(b, mk('chaos'), 'or_firm');
    ok(!E.stHas(b, 'or_bulwark'), 'Strip: Stand Firm used while Exposed adds no Bulwark');
    const lk = mk('order', 50, { sts: [st('ru_lock')] }); ok(E.stWould(lk, 'an_ward') === 'stripped', 'Strip: Lockrune (noBuff) blocks boons too');
  }
  // 6. Unbending Law keeps its Guard on a status miss
  {
    const a = mk('order'), d = mk('chaos');
    E.ctx.hitRoll = () => 'miss'; await E.doMove(a, d, 'or_law');
    ok(a.guard === true && !E.stHas(d, 'or_shackle'), 'Unbending Law: shackle roll misses, Guard still up');
    const a2 = mk('order'), d2 = mk('chaos'); E.ctx.hitRoll = () => 'hit'; await E.doMove(a2, d2, 'or_law');
    ok(a2.guard === true && !!E.stHas(d2, 'or_shackle'), 'Unbending Law: on a hit, Guard and shackle both land');
    const a3 = mk('shadow'), d3 = mk('chaos'); E.ctx.hitRoll = () => 'miss'; await E.doMove(a3, d3, 'sh_murk');
    ok(!E.stHas(d3, 'blind'), 'pure status move (Murk) still misses as a whole');
    delete E.ctx.hitRoll;
  }
  // 7. AI: self afflictions are a cost
  {
    const f = mk('blood'), p = mk('order'); const x = 3;
    const vein = E.stWeigh(f, p, E.MV.bl_vein, x), hemo = E.stWeigh(f, p, Object.assign({}, E.MV.bl_vein, { st: { id: 'bleed' } }), x);
    ok(vein < x && hemo > x, `AI: Open Vein weighs ${vein.toFixed(2)} (base ${x}), same move bleeding the foe ${hemo.toFixed(2)}`);
  }
  // 8. AI: heal-over-time scales with missing HP
  {
    const p = mk('order'); const full = mk('ancestral'), low = mk('ancestral'); low.hp = Math.round(low.maxHp * .3);
    const wf = E.stWeigh(full, p, E.MV.an_tend, .6), wl = E.stWeigh(low, p, E.MV.an_tend, .6);
    ok(wf < .1 && wl > 2, `AI: Tend the Fire weighs ${wf.toFixed(2)} at full HP, ${wl.toFixed(2)} at 30% HP`);
  }
  // 9. Entangle vs Wild
  {
    const w = mk('wild'); ok(E.stWould(w, 'entangle') === 'ok', 'Entangle: Wild can be tangled now');
    ok(E.stTurns(w, 'entangle') === 2 && E.stTurns(mk('order'), 'entangle') === 3, 'Entangle: Wild resists (2 turns instead of 3)');
  }
  // 10. bench
  {
    const b = mk('order', 50, { sts: [st('bleed', 2), st('bind', 3), st('entangle', 3), st('an_hearth', 1)] }); const hp = b.hp;
    E.stBenchTick(b);
    ok(b.hp === hp && E.stHas(b, 'bleed').left === 1 && !E.stHas(b, 'an_hearth'), 'bench: timed statuses count down, no bleed damage, expired ones drop');
    const n = E.stSwapOut(b); ok(n === 2 && !E.stHas(b, 'bind') && !E.stHas(b, 'entangle') && E.stHas(b, 'bleed'), 'bench: Bind and Entangle clear on swap-out, Bleed stays');
  }
  // 11. tiers
  {
    const tiers = new Set(Object.values(E.MV).filter(m => m.tier).map(m => m.tier));
    ok([...tiers].every(t => t >= 1 && t <= 6) && tiers.has(6), `tiers: moves use ${[...tiers].sort().join(', ')}`);
  }
  // 12. vs bonus
  {
    const a = mk('blood'), d = mk('order'), db = mk('order', 50, { sts: [st('bleed')] });
    const r = E.dmgCalc(E.MV.bl_exsang, a, db, fixed(.5)).dmg / E.dmgCalc(E.MV.bl_exsang, a, d, fixed(.5)).dmg;
    ok(Math.abs(r - 1.5) < .02, `vs: Exsanguinate on a bleeding foe x${r.toFixed(2)}`);
  }
  console.log(fails ? `${fails} check(s) failed` : 'all engine checks passed'); process.exit(fails ? 1 : 0);
})();
