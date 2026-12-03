// Checks src/data/regions.js against the approved region design (A2). Run: node tools/check-regions.js
'use strict';
const D = require('./load-data');
const { REGIONS, REGION, ZONES, SP, LV_CAP, RARITY, SPAWN_MIX, legendLv, regionOpen } = D;
const errs = [], ok = (c, m) => { if (!c) errs.push(m); };
const CHAIN = [['reed','wild',2,10,1],['cinder','ancestral',11,20,1],['gloam','hollow',21,32,2],['ridge','chaos',33,45,2],['tallyholm','order',46,58,2],['inkfells','rune',59,72,3],['lullmere','dream',73,88,3],['heartmoor','blood',89,104,3],['nullreach','void',105,120,4],['candlecoast','light',121,135,4],['veilwood','shadow',136,150,4]];
const THIN = ['ridge','inkfells','candlecoast'];
ok(LV_CAP === 155, 'LV_CAP is not 155');
ok(Math.abs(SPAWN_MIX.dom + SPAWN_MIX.nb + SPAWN_MIX.far - 1) < 1e-9, 'SPAWN_MIX does not sum to 1');
ok(REGIONS.length === 12, 'expected 12 regions, got ' + REGIONS.length);
CHAIN.forEach(([id, sc, lo, hi, subs], i) => {
  const r = REGIONS[i];
  ok(r && r.id === id, `chain position ${i + 1} should be ${id}, is ${r && r.id}`); if (!r) return;
  ok(r.sc === sc && r.ord === i + 1 && !r.locked, `${id}: school/ord/locked wrong`);
  ok(r.lv[0] === lo && r.lv[1] === hi, `${id}: band ${r.lv} should be ${lo}-${hi}`);
  const want = Array.from({ length: subs }, (_, k) => lo + Math.round((hi - lo) * (k + 1) / (subs + 1)));
  ok(JSON.stringify(r.subLv) === JSON.stringify(want), `${id}: subLv ${r.subLv} should be ${want}`);
  ok(THIN.includes(id) ? r.mix && r.mix.dom === .45 && r.mix.nb === .35 && r.mix.far === .2 : r.mix === null, `${id}: mix override wrong`);
  ok(legendLv(r) === Math.min(155, Math.max(hi + 4, 22)), `${id}: legendary level wrong`);
  if (r.boss) {
    ok(Math.max(...r.boss.team.map(t => t[1])) === hi && r.boss.team[0][1] === hi, `${id}: boss lead should be Lv ${hi}`);
    for (const [s] of r.boss.team) ok(SP[s] && SP[s].sc === sc && !SP[s].legend, `${id}: boss creature ${s} is not ${sc}`);
  }
});
const sealed = REGIONS[11];
ok(sealed.id === 'sealed' && sealed.sc === null && sealed.locked === true && sealed.ord === null && JSON.stringify(sealed.nb) === '["ridge"]' && sealed.lv[0] === 151 && sealed.lv[1] === 155, 'sealed region wrong');
for (const r of REGIONS) {
  for (const n of r.nb) ok(REGION[n] && REGION[n].nb.includes(r.id), `border ${r.id}-${n} not symmetric`);
  for (const k of ['market', 'kingdoms', 'landmarks', 'extra', 'ban', 'day', 'night']) ok(Array.isArray(r[k]), `${r.id}.${k} missing`);
  for (const s of [...r.day, ...r.night, ...(r.sp || [])]) ok(SP[s], `${r.id}: unknown species ${s}`);
}
// every evolution level sits inside a chain band
for (const [id, s] of Object.entries(SP)) if (s.evoLv) ok(CHAIN.some(c => s.evoLv >= c[2] && s.evoLv <= c[3]), `${id} evolves at ${s.evoLv}, outside every band`);
// rarity
for (const [id, s] of Object.entries(SP)) ok(s.legend ? s.rar === 'Legendary' : RARITY[s.rar] > 0, `${id}: rarity ${s.rar}`);
// progress carry-over
// ZONES = the playable regions: the four 1.x regions plus any a boss batch opened with play:true, in chain order, never a locked one
const playIds = REGIONS.filter(r => !r.locked && (r.play || (r.boss && r.sp))).map(r => r.id);
ok(ZONES.map(z => z.id).join() === playIds.join() && ['reed', 'cinder', 'gloam', 'ridge'].every(id => playIds.includes(id)), 'ZONES should hold the four 1.x regions plus the play:true regions');
ok(REGION.cinder.boss.gift === 'backlink', 'Backlink gift lost');
const c = { reed: 1, cinder: 1, gloam: 1, ridge: 1 };
ok(regionOpen(REGION.reed, {}) && !regionOpen(REGION.cinder, {}) && regionOpen(REGION.tallyholm, c) && !regionOpen(REGION.inkfells, c) && !regionOpen(REGION.sealed, c), 'regionOpen chain order wrong');
if (errs.length) { console.log(errs.join('\n')); process.exit(1); }
console.log(`regions ok: ${REGIONS.length} regions, ${Object.keys(SP).length} species with rarity`);
