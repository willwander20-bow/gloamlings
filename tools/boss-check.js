// Headless checks for the boss system: node tools/boss-check.js
// Every chain region has a boss file with the approved sub-boss count; every team (written or placeholder)
// has 2 to 3 creatures, sits in the region's band, never holds a creature below the level its line evolves
// into it, and a boss fields only its region's school. Exits 1 on any failure.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const SRC = path.join(__dirname, '..', 'src');
const man = JSON.parse(fs.readFileSync(path.join(SRC, 'manifest.json'), 'utf8'));
const want = ['js/util.js', 'js/evolution.js', 'js/portrait.js', 'js/bosses.js'];
const files = man.script.filter(f => f.startsWith('data/') || want.includes(f));
const ctx = { console, localStorage: { getItem: () => null, setItem() {} } };
vm.createContext(ctx);
const G = vm.runInContext(files.map(f => fs.readFileSync(path.join(SRC, f), 'utf8')).join('\n') +
  '\n;var S={cleared:{},subWins:{}};({SP,ZONES,BOSSES,wildFloor,bossChar,bossSubCount,bossSubLv,subsLeft,bossBeaten,setS:x=>{S=x}})', ctx);

// The approved continent page (A2): id, school, band, sub-boss count
const DESIGN = [['reed', 'wild', 2, 10, 1], ['cinder', 'ancestral', 11, 20, 1], ['gloam', 'hollow', 21, 32, 2], ['ridge', 'chaos', 33, 45, 2],
  ['tallyholm', 'order', 46, 58, 2], ['inkfells', 'rune', 59, 72, 3], ['lullmere', 'dream', 73, 88, 3], ['heartmoor', 'blood', 89, 104, 3],
  ['nullreach', 'void', 105, 120, 4], ['candlecoast', 'light', 121, 135, 4], ['veilwood', 'shadow', 136, 150, 4]];
const fails = [], ok = (c, m) => { if (!c) fails.push(m); };
const byId = Object.fromEntries(DESIGN.map(d => [d[0], d]));
for (const [id, sc, lo, hi, n] of DESIGN) {
  const d = G.BOSSES[id];
  ok(d, `${id}: no src/data/bosses/${id}.js`); if (!d) continue;
  ok((d.subs || []).length === n, `${id}: ${(d.subs || []).length} sub-bosses, design says ${n}`);
  // Resolve against the live region when it exists, else a stand-in built from the design numbers (regions 5 to 11 arrive with B1)
  const z = G.ZONES.find(r => r.id === id) || { id, n: id, sc, lv: [lo, hi], nb: [] };
  const zz = Object.assign({}, z, { sc: z.sc || sc, lv: [lo, hi] });
  for (let k = -1; k < n; k++) {
    const w = G.bossChar(zz, k), who = `${id} ${k < 0 ? 'boss' : 'sub ' + (k + 1)} (${w.n})`;
    ok(w.team.length >= 2 && w.team.length <= 3, `${who}: team of ${w.team.length}`);
    for (const [sp, lv] of w.team) {
      ok(G.SP[sp] && !G.SP[sp].legend, `${who}: ${sp} is not a usable species`); if (!G.SP[sp]) continue;
      ok(lv >= lo && lv <= hi, `${who}: ${sp} Lv ${lv} outside band ${lo}-${hi}`);
      ok(lv >= G.wildFloor(sp), `${who}: ${sp} Lv ${lv} is below its evolution level ${G.wildFloor(sp)}`);
      if (k < 0) ok(G.SP[sp].sc === sc, `${who}: ${sp} is ${G.SP[sp].sc}, boss must be ${sc} only`);
    }
    // Written teams must pass on their own, not just after the runtime fix-up
    const raw = (k < 0 ? d.boss : d.subs[k]).team || [];
    for (const [sp, lv] of raw) ok(G.SP[sp] && lv >= G.wildFloor(sp), `${who}: data lists ${sp} Lv ${lv}, below its evolution level`);
  }
}
for (const id in G.BOSSES) ok(byId[id], `bosses/${id}.js is not a chain region`);
// First names: no two Wardens or sub-bosses share one
const TITLE = /^(Old|Warden|Brother|The|Thane|Clerk|Provost|Archivist|Ferryman|Mother|Reeve|Mapmaker|Sir|Margrave|Captain|Dame) /, first = {};
for (const b of Object.values(G.BOSSES)) for (const c of [...(b.subs || []), b.boss]) { const f = c.n.replace(TITLE, '').split(' ')[0]; ok(!first[f], `two characters called ${f}: ${first[f]} and ${c.n}`); first[f] = c.n; }
// Progress rules
G.setS({ cleared: {}, subWins: {} });
const gl = G.ZONES.find(z => z.id === 'gloam');
ok(G.subsLeft(gl).length === 2, 'fresh save: gloam should have 2 sub-bosses left');
G.setS({ cleared: {}, subWins: { gloam: { 0: 1 } } });
ok(G.subsLeft(gl).length === 1, 'one sub win: 1 left');
G.setS({ cleared: { gloam: 1 } });
ok(G.subsLeft(gl).length === 0 && G.bossBeaten(gl, 1), 'old save with gloam cleared counts its sub-bosses as beaten');
if (fails.length) { console.log(fails.map(f => '✗ ' + f).join('\n')); process.exit(1); }
console.log(`boss-check: ${DESIGN.length} regions, ${DESIGN.reduce((a, d) => a + d[4] + 1, 0)} characters, all teams valid.`);
