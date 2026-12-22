#!/usr/bin/env node
// Generates src/data/tastes.js: a preferred food, two dislikes and one poison per species.
// Run once to seed the table; after Justin's review the table is hand-edited data, so don't rerun blindly.
//   node tools/gen-tastes.js            print a summary
//   node tools/gen-tastes.js --write    overwrite src/data/tastes.js
// Rules (per evolution line, so a creature keeps its tastes when it evolves):
//  - Favourite: home region (the region of its school) or a bordering region, cycling through a school's lines so
//    they don't all want the same thing; about a third of the fourth lines want a far region's food, as a goal.
//  - Dislikes and poison: foods of the regions whose schools beat its school (the two counters). Poison is one food
//    of the first counter; dislikes are its other food plus one of the second counter's. Staples are always safe.
'use strict';
const fs = require('fs'), path = require('path');
const D = require('./load-data');
const { SP, FOOD, SC_BEATS } = D;
// REGIONS from data; the fallback is the approved continent page (2026-12-02): id, school, borders.
const REG = D.REGIONS || [
  { id: 'reed', sc: 'wild', nb: ['cinder', 'gloam'] },
  { id: 'cinder', sc: 'ancestral', nb: ['reed', 'gloam', 'ridge'] },
  { id: 'gloam', sc: 'hollow', nb: ['reed', 'cinder', 'ridge', 'tallyholm', 'nullreach', 'candlecoast'] },
  { id: 'ridge', sc: 'chaos', nb: ['cinder', 'gloam', 'tallyholm', 'inkfells'] },
  { id: 'tallyholm', sc: 'order', nb: ['ridge', 'gloam', 'inkfells', 'lullmere'] },
  { id: 'inkfells', sc: 'rune', nb: ['ridge', 'tallyholm'] },
  { id: 'lullmere', sc: 'dream', nb: ['tallyholm', 'heartmoor', 'nullreach'] },
  { id: 'heartmoor', sc: 'blood', nb: ['lullmere', 'nullreach'] },
  { id: 'nullreach', sc: 'void', nb: ['lullmere', 'heartmoor', 'gloam', 'candlecoast', 'veilwood'] },
  { id: 'candlecoast', sc: 'light', nb: ['gloam', 'nullreach', 'veilwood'] },
  { id: 'veilwood', sc: 'shadow', nb: ['candlecoast', 'nullreach'] },
];
const reg = Object.fromEntries(REG.map(r => [r.id, r]));
const home = Object.fromEntries(REG.filter(r => r.sc).map(r => [r.sc, r]));
const foodsOf = id => Object.keys(FOOD).filter(k => FOOD[k].r === id && !FOOD[k].dish); // healing dishes have no tastes
const hearty = id => foodsOf(id).find(k => FOOD[k].k === 'hearty'), treat = id => foodsOf(id).find(k => FOOD[k].k === 'treat');
const hash = s => { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };

const pre = {}; for (const k in SP) if (SP[k].evo) pre[SP[k].evo] = k;
const root = k => { while (pre[k]) k = pre[k]; return k; };
const lines = {}; // school -> root ids, in species order
for (const k in SP) if (!pre[k]) (lines[SP[k].sc] = lines[SP[k].sc] || []).push(k);

const T = {}, why = {};
for (const sc in lines) {
  const h = home[sc], beat = SC_BEATS.filter(b => b[1] === sc).map(b => b[0]);
  const bad = new Set(beat.flatMap(s => foodsOf(home[s].id)));
  const nbs = h.nb.filter(n => reg[n].sc && !beat.includes(reg[n].sc)); // borders whose food isn't a counter's
  const far = REG.filter(r => r.sc && r.id !== h.id && !h.nb.includes(r.id) && !beat.includes(r.sc));
  lines[sc].forEach((rt, i) => {
    const hs = hash(rt);
    let love, src;
    const slot = i % 4;
    if (slot === 0) { love = treat(h.id); src = 'home'; }
    else if (slot === 2) { love = hearty(h.id); src = 'home'; }
    else if ((slot === 1 || (slot === 3 && !(hs % 3 === 0))) && nbs.length) { const n = nbs[(hs + i) % nbs.length]; love = (hs & 1 ? treat : hearty)(n); src = 'border'; }
    else { const f = far[hs % far.length]; love = (hs & 2 ? treat : hearty)(f.id); src = 'far'; }
    if (!love || bad.has(love)) { love = treat(h.id); src = 'home'; }
    const [b1, b2] = (hs & 4 ? beat.slice().reverse() : beat).map(s => home[s].id);
    const p = foodsOf(b1), q = foodsOf(b2);
    const poison = p[(hs >> 3) & 1], dislike = [p[1 - ((hs >> 3) & 1)], q[(hs >> 4) & 1]];
    let k = rt; const line = [];
    while (k) { line.push(k); k = SP[k].evo; }
    for (const s of line) T[s] = { love, dislike, poison };
    why[rt] = src;
  });
}
// sanity
for (const s in SP) {
  const t = T[s]; if (!t) throw new Error('no tastes for ' + s);
  const all = [t.love, ...t.dislike, t.poison];
  if (new Set(all).size !== 4 || all.some(k => !FOOD[k])) throw new Error('bad tastes for ' + s + ' ' + all);
}
const count = {}; for (const r in why) count[why[r]] = (count[why[r]] || 0) + 1;
console.log('lines by favourite source:', count);
if (process.argv.includes('--write')) {
  const rows = Object.keys(SP).map(s => ` ${s}:{love:'${T[s].love}',dislike:['${T[s].dislike.join("','")}'],poison:'${T[s].poison}'}`);
  const out = `/* ============ tastes (2.0) ============ */
/* Per species: love (favourite: fills belly, big joy, bond +3), dislike (fills belly, drains joy, bond -1) and poison
   (a little belly, drains joy and energy, bond -4). Foods from the species' home region that it doesn't love are 'like';
   everything else is neutral. Seeded by tools/gen-tastes.js from school and region (see its header), then hand-edited:
   edit this table freely. A species missing here gets the reed-region default from tasteOf(). */
const TASTE={
${rows.join(',\n')}
};
`;
  fs.writeFileSync(path.join(__dirname, '..', 'src', 'data', 'tastes.js'), out);
  console.log('wrote src/data/tastes.js (' + rows.length + ' species)');
}
