// Measures the late game with the game's own engine: how far the Night Road is walked, what it pays against ordinary
// wins, and how hard Elders are.   node tools/sim/late.js [walks per row, default 60] [seed] [levels, default 73,104,150]
// The party is three at one level, played by the game's own foe AI, leading with whoever has most HP. Boosts are picked by a plain
// order of use. It goes home only by falling, so "steps" is the furthest that party gets.
'use strict';
const load = require('./game'), { fight } = require('./fight');
const N = +process.argv[2] || 60, G = load({ seed: +process.argv[3] || 1 }), LV = (process.argv[4] || '73,104,150').split(',').map(Number);
const med = a => { const s = a.slice().sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
const avg = a => a.reduce((x, y) => x + y, 0) / a.length;
const pickOne = a => a[Math.floor(G.random() * a.length)];
const grown = lv => G.ORDER.filter(id => { const s = G.SP[id]; return !s.legend && !s.special && s.s > 1 && !s.evo && lv >= G.wildFloor(id); });
const team = lv => { const p = grown(lv), t = []; while (t.length < 3) { const x = pickOne(p); if (!t.includes(x)) t.push(x); } return t; };
const LIKE = ['ember', 'broth', 'wind', 'thirst', 'whet', 'coat', 'fire', 'crest', 'blow', 'boots', 'purse', 'spite', 'coin', 'dare'];
async function walk(lv, cap = 60) {
  const cs = team(lv).map((sp, i) => ({ id: 'c' + i, sp, lv, hpf: 1 })); G.setS({ party: [], crea: cs, inv: {}, cleared: {} });
  const R = G.roadNew(cs); let rounds = 0, stats = [];
  while (R.n < cap) {
    G.roadTake(R, LIKE.find(k => R.offer.includes(k)) || R.offer[0]);
    const up = cs.filter(c => R.hp[c.id] > 0).sort((a, b) => R.hp[b.id] - R.hp[a.id]), tr = G.roadTraits(R.b);
    const r = await fight(G, up.map(c => ({ sp: c.sp, lv: c.lv, hpf: R.hp[c.id], tr })), R.next.map(f => ({ ...f, tr: f.k ? G.TRAITS[f.k] : null })), { saves: R.save, maxRounds: 120 });
    rounds += r.rounds; R.save = r.saves; if (r.win !== 'A') break;
    const hp = {}; for (const c of cs) hp[c.id] = 0; up.forEach((c, i) => { hp[c.id] = r.left[i]; });
    G.roadStep(R, R.next, hp); stats.push(R.pot.xp);
  }
  return { n: R.n, xp: R.pot.xp, rounds, at: k => stats[k - 1] || 0, bn: Object.keys(R.b) };
}
(async () => {
  for (const lv of LV) {
    const ws = []; for (let i = 0; i < N; i++) ws.push(await walk(lv));
    const win = G.foeXp(lv), ns = ws.map(w => w.n), reach = k => Math.round(100 * ns.filter(n => n >= k).length / N);
    console.log(`Night Road Lv ${lv}: median ${med(ns)} steps, reach 5/10/15/20/30: ${[5, 10, 15, 20, 30].map(k => reach(k) + '%').join(' ')}; rounds per step ${(avg(ws.map(w => w.rounds)) / (avg(ns) + 1)).toFixed(1)}; pot in wins at median walk ${(med(ws.map(w => w.xp)) / win).toFixed(1)} (falling pays ${(G.ROAD.fall * med(ws.map(w => w.xp)) / win).toFixed(1)})`);
    for (const k of Object.keys(G.TRAITS)) {
      let w = 0, r = 0, dn = 0; const M = Math.max(20, Math.round(N / 2));
      for (let i = 0; i < M; i++) { const t = team(lv), e = await fight(G, t.map(sp => ({ sp, lv })), [{ sp: pickOne(grown(lv)), lv: Math.min(G.MAX_LV, lv + G.ELDER.lv), edge: G.ELDER.edge, tr: G.TRAITS[k] }], { maxRounds: 120 }); if (e.win === 'A') w++; r += e.rounds; dn += e.left.filter(x => !x).length; }
      console.log(`  Elder ${k.padEnd(7)} party wins ${Math.round(100 * w / M)}%, ${(r / M).toFixed(1)} rounds, ${(dn / M).toFixed(1)} faint`);
    }
  }
})();
