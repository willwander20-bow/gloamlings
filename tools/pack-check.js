#!/usr/bin/env node
// Headless checks for the Pack: node tools/pack-check.js
// Every item sits in exactly one pocket, and the pack offers an item only when using it works. Exits 1 on any failure.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const SRC = path.join(__dirname, '..', 'src');
const man = JSON.parse(fs.readFileSync(path.join(SRC, 'manifest.json'), 'utf8'));
const want = ['js/util.js', 'js/rules.js', 'js/status.js', 'js/evolution.js', 'js/creature.js', 'js/daily.js', 'js/onboarding.js', 'js/food.js', 'js/dishes.js', 'js/stakes.js', 'js/screens/pack.js'];
const files = man.script.filter(f => f.startsWith('data/') || want.includes(f));
const ctx = { console, window: { addEventListener() {} }, document: { addEventListener() {} }, isNight: () => false };
vm.createContext(ctx);
const G = vm.runInContext("var S={};const GILDED_D='';let B=null;\n" + files.map(f => fs.readFileSync(path.join(SRC, f), 'utf8')).join('\n') +
  '\n;({HAMPER,hamperOn,FOOD,ITEMS,CHARMS,POCKETS,SP,HEAL,packThing,packFit,useItemOut,feedOne,reactionOf,KETTLE,kettleOn,kettleMs,hpNow,tick,warmMs,itemHeld,setS:x=>{S=x},getS:()=>S})', ctx);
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
// the Get-well Kettle: speeds up HP and sleep for its hours and no longer, however rarely the game ticks
{
  const H = 3.6e6, now = Date.now(), team = o => ({ crea: [Object.assign({ id: 'a', sp, name: 'a', lv: 10, xp: 0, belly: 80, joy: 80, energy: 0, bond: 20, hpf: 0, sleeping: false }, o)], party: ['a'], inv: { kettle: 2 }, stats: {}, last: now });
  const run = (o, kettle, hours, steps) => { const s = team(o); if (kettle) s.kettle = now + kettle * H; G.setS(s); for (let i = 0; i < steps; i++) { G.tick(s.crea[0], hours / steps); s.last += hours / steps * H; } return s.crea[0]; };
  const near = (a, b) => Math.abs(a - b) < 1e-6, per = run({}, 0, 1, 1).hpf;
  ok(near(run({}, 6, 1, 1).hpf, per * G.KETTLE.x), 'kettle: HP comes back ' + G.KETTLE.x + ' times as fast');
  ok(near(run({}, 1, 3, 1).hpf, per * (G.KETTLE.x + 2)) && near(run({}, 1, 3, 60).hpf, per * (G.KETTLE.x + 2)), 'kettle: only its own hours count, whether the game was open or closed');
  ok(near(run({ sleeping: true }, 6, 1, 1).energy, Math.min(100, G.KETTLE.x * run({ sleeping: true }, 0, 1, 1).energy)), 'kettle: sleep gives energy back faster too');
  ok(near(run({}, -5, 1, 1).hpf, per), 'kettle: one that has run out does nothing');
  const s = team({ hpf: .5 }); G.setS(s);
  ok(!G.itemHeld().includes('kettle'), 'kettle: not offered in fights or on one creature');
  ok(G.kettleOn() && Math.abs(G.kettleMs() / H - G.KETTLE.h) < .01 && G.kettleOn() && Math.abs(G.kettleMs() / H - 2 * G.KETTLE.h) < .01 && s.inv.kettle === 0 && !G.kettleOn(), 'kettle: a second adds its hours, and none left means none used');
  s.kettle = Date.now() + H; ok(near(G.warmMs(1) / H, 1 / G.KETTLE.x) && Math.abs(G.warmMs(G.KETTLE.x + 2) / H - 3) < .01, 'kettle: the time shown allows for it running out');
  const mk = o => Object.assign({ id: o.id, sp, name: o.id, lv: 10, xp: 0, bond: 20, sleeping: false }, o);
  const h = { crea: [mk({ id: 'a', belly: 10, joy: 90, energy: 0, hpf: 0, worn: true }), mk({ id: 'b', belly: 100, joy: 40, energy: 70, hpf: .5 })], party: ['a'], inv: { hamper: 1 }, stats: {}, last: Date.now() };
  G.setS(h); ok(!G.itemHeld().includes('hamper'), 'hamper: not offered in fights or on one creature');
  ok(G.hamperOn() && !G.hamperOn() && h.inv.hamper === 0, 'hamper: one use');
  const [x, y] = h.crea, T = G.HAMPER.to;
  ok(T === 69 && x.hpf === 1 && !x.worn && y.hpf === 1, 'hamper: everyone at full HP, Den as well as party, and nobody worn out');
  ok(Math.round(x.belly) === T && Math.round(x.energy) === T && Math.round(y.joy) === T, 'hamper: low meters come up to just under Radiant');
  ok(x.joy > 89 && y.belly > 99 && y.energy >= 69.9, 'hamper: higher meters are left alone');
}
console.log(fails.length ? `${fails.length} failed` : 'all pack checks passed'); process.exit(fails.length ? 1 : 0);
