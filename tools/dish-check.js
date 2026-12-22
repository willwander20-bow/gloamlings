#!/usr/bin/env node
// Headless checks for the healing dishes: node tools/dish-check.js
// One dish per playable region, each rule does what it says, no tastes, no drops. Exits 1 on any failure.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const SRC = path.join(__dirname, '..', 'src');
const man = JSON.parse(fs.readFileSync(path.join(SRC, 'manifest.json'), 'utf8'));
const want = ['js/util.js', 'js/rules.js', 'js/status.js', 'js/evolution.js', 'js/daily.js', 'js/onboarding.js', 'js/food.js', 'js/shops.js', 'js/dishes.js', 'js/stakes.js'];
const files = man.script.filter(f => f.startsWith('data/') || want.includes(f));
const ctx = { console, window: { addEventListener() {} }, document: { addEventListener() {} }, NIGHT: false, isNight: () => ctx.NIGHT };
vm.createContext(ctx);
const names = 'FOOD,DISH,TASTE,ZONES,SP,CARE,feedOne,foodDrop,dishWon,dishBlock,dishRule,marketOf,stat,careOf';
const G = vm.runInContext('var S={};const byId=id=>S.crea.find(c=>c.id===id);\n' + files.map(f => fs.readFileSync(path.join(SRC, f), 'utf8')).join('\n') +
  `\n;({${names},Math,setS:x=>{S=x},getS:()=>S})`, ctx);
const fails = [], ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails.push(m); };
const near = (a, b) => Math.abs(a - b) < 1e-9;
const dishes = Object.keys(G.FOOD).filter(k => G.FOOD[k].dish), of = r => dishes.find(k => G.FOOD[k].dish === r);
const sp = Object.keys(G.SP)[0];
const mk = (id, o) => Object.assign({ id, sp, name: id, lv: 10, xp: 0, belly: 40, joy: 40, energy: 60, bond: 20, hpf: .4, sleeping: false }, o);
// feeds dish r to a creature; returns [creature, party mates, line]
function eat(r, o = {}, mates = []) {
  const c = mk('a', o), crea = [c, ...mates];
  G.setS({ crea, party: crea.map(x => x.id), inv: { [of(r)]: 1 }, stats: { fed: 0 }, tastes: {}, last: Date.now() });
  const line = G.feedOne(c, of(r)); return [c, mates, line];
}

for (const z of G.ZONES) ok(G.marketOf(z.id).filter(k => G.FOOD[k].dish).length === 1, `${z.n}: its market has one dish`);
for (const k of dishes) {
  const f = G.FOOD[k], other = Math.max(...G.marketOf(f.r).filter(x => x !== k).map(x => G.FOOD[x].price));
  ok(f.price > other, `${f.n}: costs more (${f.price}) than the region's other foods (${other})`);
  ok(!/undefined|NaN/.test(G.dishRule(k)), `${f.n}: ${G.dishRule(k)}`);
}
ok(!Object.values(G.TASTE).some(t => [t.love, t.poison, ...t.dislike].some(k => dishes.includes(k))), 'no species has a taste for a dish');
let drop = false; G.Math.random = () => 0; G.setS({ inv: {} });
for (const z of G.ZONES) for (const v of [0, .5, .999]) { let n = 0; G.Math.random = () => (n++ ? v : 0); G.foodDrop(z); }
drop = Object.keys(G.getS().inv).some(k => dishes.includes(k)); ok(!drop && Object.keys(G.getS().inv).length > 0, 'wild wins never drop a dish');
G.Math.random = Math.random; // back to real rolls

let c, m, l;
[c] = eat('flat'); ok(near(c.hpf, .4 + 10 / G.stat(sp, 10, 'hp')), 'flat: 10 HP'); ok(c.belly === 70 && c.joy === 52, 'a dish gives 30 belly and 12 joy');
ok(Object.keys(G.getS().tastes).length === 0 && G.getS().stats.fed === 1, 'eating a dish teaches no taste and counts as a meal');
[c, m] = eat('share', {}, [mk('b'), mk('w', { worn: true, hpf: .1 }), mk('z', { sleeping: true })]);
ok(near(c.hpf, .54) && near(m[0].hpf, .45) && m[1].hpf === .1 && m[2].hpf === .4, 'share: 14% to the eater, 5% to awake mates, none to Worn out or asleep');
[c] = eat('hungry', { belly: 49 }); ok(near(c.hpf, .7), 'hungry: 30% at Belly 49'); [c] = eat('hungry', { belly: 50 }); ok(c.hpf === .4 && c.belly === 80, 'hungry: only a meal at Belly 50');
const rolls = Array.from({ length: 4000 }, () => eat('dice')[0].hpf - .4), avg = rolls.reduce((a, b) => a + b) / 4000;
ok(Math.min(...rolls) >= .01 - 1e-9 && Math.max(...rolls) <= .35 + 1e-9 && Math.abs(avg - .18) < .01, `dice: 1 to 35%, average ${(avg * 100).toFixed(1)}%`);
ok(near(eat('third', { hpf: .1 })[0].hpf, 1 / 3) && near(eat('third', { hpf: 1 / 3 })[0].hpf, 2 / 3) && near(eat('third', { hpf: .7 })[0].hpf, 1), 'third: to 33, 67 and 100%');
[c] = eat('later'); ok(near(c.hpf, .5), 'later: 10% now'); l = G.dishWon(c); ok(near(c.hpf, .64) && l, 'later: 14% after the win'); ok(G.dishWon(c) === '' && near(c.hpf, .64), 'later: paid once');
[c] = eat('later'); c.worn = true; ok(G.dishWon(c) === '' && c.dishWin, 'later: a creature that fainted keeps the second half for its next win');
[c] = eat('drowsy'); ok(near(c.hpf, .68) && c.energy === 40, 'drowsy: 28% for 20 energy');
[c] = eat('last', { hpf: .29 }); ok(near(c.hpf, .64), 'last: 35% under 30% HP'); [c] = eat('last', { hpf: .3 }); ok(c.hpf === .3, 'last: nothing at 30% HP');
[c] = eat('joyless'); ok(near(c.hpf, .68) && c.joy === 25, 'joyless: 28% for 15 joy, and no joy from the food');
[c] = eat('clear', { energy: 5, joy: 5, wokeAt: Date.now() }); ok(c.energy === 50 && c.joy === 50 && c.hpf === .4 && G.careOf(c).length === 0, 'clear: Tired, Sulky and Groggy gone, no HP');
ctx.NIGHT = false; ok(near(eat('night')[0].hpf, .54), 'night: 14% by day'); ctx.NIGHT = true; ok(near(eat('night')[0].hpf, .66), 'night: 26% after dark');
for (const k of dishes) {
  const r = G.FOOD[k].dish, low = r === 'last' ? .2 : .4;
  [c] = eat(r, { belly: 71, hpf: low, energy: 10 }); ok(c.hpf === low && c.energy === 10, `${r}: no heal and no cost at Belly 71`);
  [c] = eat(r, { worn: true, hpf: .1 }); ok(c.hpf === .1 && c.worn && !c.dishWin, `${r}: no HP for a Worn out creature`);
}
[c, , l] = eat('flat', { belly: 96 }); ok(l === null && G.getS().inv[of('flat')] === 1, 'a full creature still refuses food');
console.log(fails.length ? `${fails.length} failed` : 'all dish checks passed'); process.exit(fails.length ? 1 : 0);
