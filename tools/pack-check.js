#!/usr/bin/env node
// Headless checks for the Pack: node tools/pack-check.js
// Every item sits in exactly one pocket, and the pack offers an item only when using it works. Exits 1 on any failure.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const SRC = path.join(__dirname, '..', 'src');
const man = JSON.parse(fs.readFileSync(path.join(SRC, 'manifest.json'), 'utf8'));
const want = ['js/util.js', 'js/rules.js', 'js/status.js', 'js/evolution.js', 'js/daily.js', 'js/onboarding.js', 'js/food.js', 'js/dishes.js', 'js/stakes.js', 'js/screens/pack.js'];
const files = man.script.filter(f => f.startsWith('data/') || want.includes(f));
const ctx = { console, window: { addEventListener() {} }, document: { addEventListener() {} }, isNight: () => false };
vm.createContext(ctx);
const G = vm.runInContext("var S={};const GILDED_D='';const byId=id=>S.crea.find(c=>c.id===id);\n" + files.map(f => fs.readFileSync(path.join(SRC, f), 'utf8')).join('\n') +
  '\n;({FOOD,ITEMS,CHARMS,POCKETS,SP,HEAL,packThing,packFit,useItemOut,feedOne,reactionOf,setS:x=>{S=x},getS:()=>S})', ctx);
const fails = [], ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails.push(m); };
const sp = Object.keys(G.SP)[0];
const states = [{}, { hpf: 1 }, { hpf: 0, worn: true }, { hpf: .2, worn: true }, { sleeping: true }, { belly: 96 }, { belly: 71 }];
const everything = [...Object.keys(G.ITEMS), ...Object.keys(G.CHARMS), ...Object.keys(G.FOOD)];

const pocketed = G.POCKETS.flatMap(([, f]) => [...f()]);
for (const k of everything) ok(pocketed.filter(x => x === k).length === 1 && G.packThing(k).n, `${k}: in exactly one pocket`);
ok(pocketed.length === everything.length, 'no pocket holds something unknown');
for (const k of everything.filter(k => !G.CHARMS[k] && (G.FOOD[k] || G.ITEMS[k].out))) {
  let bad = '';
  for (const s of states) {
    const c = Object.assign({ id: 'a', sp, name: 'a', lv: 10, xp: 0, belly: 40, joy: 40, energy: 60, bond: 20, hpf: .4, sleeping: false }, s);
    G.setS({ crea: [c], party: ['a'], inv: { [k]: 1 }, stats: { fed: 0 }, tastes: {}, last: Date.now() });
    const f = G.packFit(k, c), told = /→ (\d+)%/.exec(f.t); if (!f.ok && c.sleeping && G.FOOD[k]) continue;// the pack, like Feed, never wakes one to eat
    const did = !!(G.ITEMS[k] ? G.useItemOut(k, c) : G.feedOne(c, k));
    if (did !== !!f.ok || G.getS().inv[k] !== (did ? 0 : 1)) bad += ` ${JSON.stringify(s)}: offered ${!!f.ok}, worked ${did}.`;
    if (told && Math.abs(+told[1] - c.hpf * 100) > 1) bad += ` ${JSON.stringify(s)}: promised ${told[1]}%, gave ${Math.round(c.hpf * 100)}%.`;
  }
  ok(!bad, `${k}: offered only when it works, HP as shown.${bad}`);
}
console.log(fails.length ? `${fails.length} failed` : 'all pack checks passed'); process.exit(fails.length ? 1 : 0);
