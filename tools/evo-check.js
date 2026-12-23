#!/usr/bin/env node
// Headless checks for the school evolution conditions: node tools/evo-check.js. Exits 1 on any failure.
// Every school has one and it can be described; Rune counts wins with four Rune moves set, Hollow counts wins while Hungry.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const SRC = path.join(__dirname, '..', 'src');
const man = JSON.parse(fs.readFileSync(path.join(SRC, 'manifest.json'), 'utf8'));
const want = ['js/util.js', 'js/schools.js', 'js/rules.js', 'js/evolution.js'];
const files = man.script.filter(f => f.startsWith('data/') || want.includes(f));
const ctx = vm.createContext({ console });
const G = vm.runInContext("var S={party:[],crea:[]};const dayPhase=()=>'day',isNight=()=>false,nestAway=()=>false,moodOf=()=>({label:'Content'}),MOOD=0;\n" +
  files.map(f => fs.readFileSync(path.join(SRC, f), 'utf8')).join('\n') + '\n;({SP,SC_ORDER,SC_LEARN,EVO_COND,CARE,MV,evNew,evoWon,evoReqs,canEvolve,wildFloor,ORDER,TASTE,FOOD})', ctx);
const fails = [], ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails.push(m); };
const mk = (sp, o = {}) => Object.assign({ id: 1, sp, lv: G.SP[sp].evoLv, bond: 100, belly: 80, joy: 80, energy: 80, ev: G.evNew(), moves: [] }, o);
const school = (sc, n = 4) => G.SC_LEARN[sc].map(x => x[1]).filter(k => G.MV[k].sc === sc).slice(0, n);

ok(G.SC_ORDER.every(k => G.EVO_COND[k]), 'every school has a condition');
const evolves = G.ORDER.filter(k => G.SP[k].evo);
ok(evolves.every(k => { const r = G.evoReqs(mk(k)); return r.length === 3 && r[2].n && !/undefined|NaN/.test(r[2].n + r[2].have); }), `all ${evolves.length} that evolve can say what they need`);
ok(evolves.every(k => { const n = G.SP[G.SP[k].evo]; return n && n.s === G.SP[k].s + 1 && n.sc === G.SP[k].sc && (!n.evo || n.evoLv > G.SP[k].evoLv); }), 'every line climbs one stage at a time, in one school');
ok(G.ORDER.every(k => G.TASTE[k] && [G.TASTE[k].love, ...G.TASTE[k].dislike, G.TASTE[k].poison].every(f => G.FOOD[f])), 'everyone has tastes');

const run = (c, n) => { for (let i = 0; i < n; i++) G.evoWon(c); return c; };
for (const sp of ['scrivlet', 'quirelet', 'vellumane']) {
  const need = G.EVO_COND.rune.need[G.SP[sp].s], four = school('rune');
  ok(!G.canEvolve(run(mk(sp, { moves: four }), need - 1)) && G.canEvolve(run(mk(sp, { moves: four }), need)), `${sp}: ready at ${need} wins with four Rune moves, not before`);
  ok(run(mk(sp, { moves: [...four.slice(0, 3), 'headbutt'] }), need).ev.exact === 0, `${sp}: three Rune moves and Headbutt don't count`);
  ok(run(mk(sp, { moves: four.slice(0, 3) }), need).ev.exact === 0, `${sp}: three Rune moves alone don't count`);
}
for (const sp of ['drip', 'shivlet', 'droopkin', 'brinefin', 'rimewraith']) {
  const need = G.EVO_COND.hollow.need[G.SP[sp].s], edge = G.CARE.hungry.belly;
  ok(!G.canEvolve(run(mk(sp, { belly: edge - 1 }), need - 1)) && G.canEvolve(run(mk(sp, { belly: edge - 1 }), need)), `${sp}: ready at ${need} wins while Hungry, not before`);
  ok(run(mk(sp, { belly: edge }), need).ev.famish === 0, `${sp}: belly at ${edge} is not Hungry`);
}
{ const old = mk('drip'); delete old.ev.famish; delete old.ev.exact; G.evoReqs(old); ok(old.ev.famish === 0 && old.ev.exact === 0, 'a creature raised before these rules starts them at zero'); }
console.log(fails.length ? fails.length + ' failed' : 'all evolution checks passed'); process.exit(fails.length ? 1 : 0);
