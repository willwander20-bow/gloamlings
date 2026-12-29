#!/usr/bin/env node
// Headless checks for breeding: node tools/breed-check.js. Exits 1 on any failure.
// The rules are the game's own (src/js/breeding.js, numbers in src/data/breeding.js).
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const SRC = path.join(__dirname, '..', 'src'), man = JSON.parse(fs.readFileSync(path.join(SRC, 'manifest.json'), 'utf8'));
const want = ['util', 'schools', 'rules', 'creature', 'evolution', 'status', 'stakes', 'traits', 'battle', 'food', 'trips', 'breeding'].map(f => `js/${f}.js`);
const noop = () => {}, ctx = vm.createContext({ console, setTimeout: f => f(), clearTimeout: noop, window: { addEventListener: noop }, document: { querySelector: () => null, querySelectorAll: () => [], addEventListener: noop }, draw: () => '', TOASTS: [], SCENES_PLAYED: [] });
const G = vm.runInContext(`var S={};const save=()=>{},toast=m=>TOASTS.push(m),dayPhase=()=>'day',isNight=()=>false,playScenes=(l,o)=>{SCENES_PLAYED.push(o.label);o.done()},buildTabs=()=>{};
${man.script.filter(f => f.startsWith('data/') || want.includes(f)).map(f => fs.readFileSync(path.join(SRC, f), 'utf8')).join('\n')}
;({BROOD_SCENE,scenes:SCENES_PLAYED,PLACES,SHOPS,breeder,breederAt,SP,MV,SC_ORDER,ORDER,REGIONS,ARCH,BREED,learnset,effSc,breedOpen,babyOf,breedBlock,pairBlock,breedMoves,breedOdds,bredNeed,bredTake,breedHours,breedEgg,nestBlock,nestStart,nestReady,nestAway,nestBaby,nestPing,isAway,
 tick,tripBlock,stat,mkB,dmgCalc,moveEff,newCreature,giveXp,xpNeed,canEvolve,ensureMoves,setS:x=>{S=x},toasts:TOASTS})`, ctx);
const fails = [], ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails.push(m); };
const B = G.BREED, H = 3.6e6, D = 864e5, regs = G.REGIONS.filter(r => r.sc);
const state = (list, n = B.ord) => { G.setS({ owned: {}, seen: {}, crea: [] }); const crea = list.map(([sp, lv, o]) => Object.assign(G.newCreature(sp, lv), { hpf: 1, bond: 60, energy: 90, belly: 90, joy: 90 }, o));
  const s = { cleared: Object.fromEntries(regs.slice(0, n).map(r => [r.id, 1])), crea, party: crea.slice(0, 3).map(c => c.id), active: crea[0].id, inv: {}, last: Date.now(), glints: 5000, seen: {}, owned: {}, stats: {}, nest: null }; G.setS(s); return s; };

// data
{ const own = sc => G.ORDER.find(id => G.SP[id].sc === sc && G.SP[id].s === 1), n = G.SC_ORDER.map(a => G.SC_ORDER.filter(b => b !== a && !G.pairBlock({ id: 1, sp: own(a) }, { id: 2, sp: own(b) })).length);
  ok(n.every(x => x === 6), 'every school suits six others: ' + n.join(' ')); }
ok(G.ORDER.every(id => { const b = G.babyOf(id); return b === null || G.SP[b].s === 1 && G.SP[b].sc === G.SP[id].sc && G.SP[b].arch === G.SP[id].arch; }), 'a baby is the first form of its line, with the same school and build');
ok(G.babyOf('kilnhound') === 'smolt' && G.babyOf('sailfang') === null, 'Kilnhound has Smolts, Sailfang has no baby form');

// who can
{ const s = state([['smolt', 50], ['drip', 50], ['sprig', 50], ['haplet', 50]], B.ord - 1); ok(!G.breedOpen() && G.nestBlock(s.crea[0], s.crea[3]), 'closed before the third Warden'); }
{ const s = state([['smolt', 30], ['whittlin', 99], ['smolt', 29], ['smolt', 100], ['smolt', 50, { bond: 49 }], ['jaxen', 50], ['smolt', 50, { bred: { a: 'bal' } }], ['smolt', 50, { bredAt: Date.now() + D }], ['smolt', 50, { sleeping: true }], ['smolt', 50, { worn: true }]]), r = s.crea.map(c => G.breedBlock(c));
  ok(!r[0] && !r[1], 'Lv 30 and Lv 99 can'); ok(r.slice(2).every(Boolean), 'too young, too old, too little bond, legendary, bred, resting, asleep and worn out cannot'); }
{ const s = state([['smolt', 50], ['drip', 50], ['sailfang', 50], ['ichorn', 50], ['smolt', 50]]), [a, b, c, d] = s.crea; ok(!!G.pairBlock(a, b), 'schools with an edge cannot'); ok(!!G.pairBlock(c, d), 'two with no baby form cannot'); ok(!G.pairBlock(a, c) && G.breedOdds(c, a) === 0 && G.breedOdds(a, c) === 1, 'nothing takes after one with no baby form'); ok(!!G.pairBlock(a, a), 'nobody breeds alone'); }

// the same school
{ const at = (x, y) => +G.breedOdds({ sp: 'smolt', lv: x }, { sp: 'hoblet', lv: y }).toFixed(3); ok(at(50, 50) === .5 && at(60, 50) === .55 && at(50, 60) === .45 && at(99, 30) === .65 && at(30, 99) === .35, 'a toss leaning to the higher level: ' + [at(50, 50), at(60, 50), at(99, 30)].join(' '));
  let n = 0, N = 6000; for (let i = 0; i < N; i++) { const s = state([['smolt', 60], ['hoblet', 40], ['drip', 40]]); G.nestStart(s.crea[0], s.crea[1]); if (s.nest.egg.sp === 'smolt') n++; } ok(Math.abs(n / N - .6) < .03, `the odds shown are the odds: 60% shown, ${(n / N * 100).toFixed(0)}% came out`); }
{ const s = state([['kilnhound', 80], ['cairnold', 40], ['smolt', 20]]), [p, o, z] = s.crea, now = Date.now(); s.glints = B.gl - 1; ok(/glints/.test(G.nestBlock(p, o)), 'it costs glints'); s.glints = 1000;
  ok(G.nestStart(p, o), 'a pair sets off'); const n = s.nest; ok(s.glints === 1000 - B.gl, 'and pays once');
  ok(G.isAway(p) && G.isAway(o) && !G.isAway(z) && s.party.join() === z.id && s.active === z.id, 'parents leave the party and Home; someone stays');
  ok(!!G.tripBlock(p) && !G.canEvolve(p) && !!G.breedBlock(p), 'no expeditions, evolving or second pairing while away'); ok(!!G.nestBlock(z, z) && !G.nestStart(p, o), 'one nest, one egg');
  const h = (n.back - now) / H; ok(Math.abs(h - G.breedHours(p, o)) < .01 && h > 12 && h < 18, `gone ${h.toFixed(1)} hours`);
  const e0 = p.energy; G.tick(p, 5); ok(p.energy === e0, 'time does not touch their meters while they are away');
  n.back = Date.now() - H; G.tick(p, 10); ok(!G.nestAway(p) && Math.abs(e0 - p.energy) < 3, 'only the time since they came back counts'); ok(!G.nestReady() && /again/.test(G.breedBlock(p)), 'the egg is still to come, and they rest');
  n.end = Date.now() - 1; ok(G.nestReady(), 'ready'); const c = G.nestBaby('Bit'); s.crea.push(c);
  ok(c.sp === 'smolt' && c.lv === 1 && s.nest === null && G.breedBlock(c), 'hatches a Lv 1 Smolt that cannot breed');
  ok(['hp', 'atk', 'def', 'spd'].every(k => { const m = (G.ARCH.str[k] + G.ARCH.tank[k]) / 2 / G.ARCH.str[k] * (1 + B.up); return Math.abs((G.stat('smolt', 60, k, c.bred) - (k === 'hp' ? 8 : 0)) / (G.stat('smolt', 60, k) - (k === 'hp' ? 8 : 0)) - m) < .03; }), 'its build is the average, plus the bonus');
  c.sp = 'cinderfox'; const f = G.mkB(c, true); ok(f.maxHp === G.stat('cinderfox', 1, 'hp', c.bred) && !f.inh, 'and keeps both after evolving, in a fight too');
  // XP
  c.sp = 'smolt'; const plain = G.newCreature('smolt', 1), w = { lv: 1, xp: 0 }; G.giveXp(plain, 5000); G.giveXp(c, 2500); ok(c.lv === plain.lv && c.xp === plain.xp && c.lv < 40, 'double XP while catching up');
  c.lv = 39; c.xp = G.xpNeed(39) - 10; G.giveXp(c, 105); ok(c.lv === 40 && c.xp === 100, 'what is left over at its lower parent\'s level counts once'); G.giveXp(c, 50); ok(c.xp === 150, 'then XP is the usual'); }

// different schools
{ const s = state([['smolt', 60], ['lullamb', 45], ['smolt', 50]]), [p, o] = s.crea, l = G.breedMoves(p, o); ok(l.length > 2 && l.every(x => G.MV[x[1]].sc === 'dream' && x[0] <= 45), 'the other parent offers its own school\'s moves, only ones it knows');
  s.glints = 1e6; for (let i = 0; i < 200 && !(s.nest && s.nest.egg.sp === 'smolt'); i++) { s.nest = null; delete p.bredAt; delete o.bredAt; G.nestStart(p, o); } s.nest.back = s.nest.end = Date.now() - 1; const c = G.nestBaby('Mix'); s.crea.push(c);
  ok(G.bredNeed(c) === 2 && !c.bred.up && JSON.stringify(c.bred.opts) === JSON.stringify(l), 'no bonus; its moves wait to be picked');
  ok(!G.bredTake(c, []) && !G.bredTake(c, [l[0][1]]) && !G.bredTake(c, [l[0][1], l[0][1]]) && !G.bredTake(c, [l[0][1], 'dr_dreamfall']) && G.bredNeed(c) === 2, 'exactly two, and only from that list');
  ok(G.bredTake(c, [l[0][1], 'dr_wisp']) && !G.bredNeed(c) && !G.bredTake(c, [l[1][1], 'dr_wisp']) && c.moves.includes('dr_wisp') && !c.learned.includes(l[0][1]), 'picked once: a Lv 1 move is known at once, the other waits');
  const got = []; while (c.lv < l[0][0]) got.push(...G.giveXp(c, G.xpNeed(c.lv))); ok(c.learned.includes(l[0][1]) && got.some(x => /learn/.test(x)), 'and is learned at its level');
  const x = JSON.parse(JSON.stringify(c)); G.ensureMoves(x); ok(x.learned.includes(l[0][1]) && x.learned.length === c.learned.length, 'a save keeps it');
  const a = G.mkB(c, true), dream = G.MV.dr_wisp, blood = { sc: 'blood' }, own = G.MV.an_spark; ok(G.moveEff(dream, a, blood) === G.effSc('dream', 'blood') && G.moveEff(own, a, blood) === G.effSc('ancestral', 'blood'), 'a brought move hits as its own school, the rest as the baby\'s');
  ok(G.moveEff(dream, G.mkB({ sp: 'smolt', lv: 9 }, false), blood) === G.effSc('ancestral', 'blood'), 'nothing changes for anyone else'); }

// time, and odd saves
{ let lo = 99, hi = 0, rl = 99, rh = 0; for (let i = 0; i < 800; i++) { const s = state([['smolt', 30], ['smolt', 30], ['smolt', 30]]); G.nestStart(s.crea[0], s.crea[1]); const h = (s.nest.end - s.nest.back) / H, r = (s.crea[0].bredAt - s.nest.back) / D; lo = Math.min(lo, h); hi = Math.max(hi, h); rl = Math.min(rl, r); rh = Math.max(rh, r); }
  ok(lo >= B.hatch[0] && hi <= B.hatch[1] && hi - lo > 1.8, `eggs take ${lo.toFixed(1)} to ${hi.toFixed(1)} hours`); ok(rl >= B.rest[0] && rh <= B.rest[1] && rh - rl > 8.5, `parents rest ${rl.toFixed(1)} to ${rh.toFixed(1)} days`); }
ok(G.breedHours({ lv: 30 }, { lv: 30 }) === B.away[0] && G.breedHours({ lv: 99 }, { lv: 99 }) === B.away[1], 'away 12 hours at Lv 30, 18 at Lv 99');
{ const s = state([['smolt', 50], ['smolt', 50]]); ok(/stay/.test(G.nestBlock(s.crea[0], s.crea[1])), 'two alone cannot both leave'); delete s.nest; ok(!G.isAway(s.crea[0]) && !G.nestReady(), 'a save from before breeding has an empty nest'); s.nest = { a: s.crea[0].id, back: 9e15 }; ok(!G.isAway(s.crea[0]), 'a damaged nest holds nobody'); }
{ const s = state([['smolt', 50], ['smolt', 50], ['smolt', 50]]); s.road = { ids: [s.crea[0].id] }; ok(!!G.breedBlock(s.crea[0]) && !G.breedBlock(s.crea[1]), 'nobody leaves in the middle of a Night Road walk'); }
{ const s = state([['smolt', 50], ['smolt', 50], ['smolt', 50]]); G.nestPing(); G.nestPing(); ok(G.scenes.length === 1 && G.toasts.length === 0 && s.nestSeen === 1, 'Silas\u2019s scene plays once, the first time the house is open'); }
{ const words = G.BROOD_SCENE.map(x => x[1]).join(' '); ok([G.breeder().by, G.breeder().n.replace('The ', ''), G.breederAt().n, 'Points of interest', `${B.gl} glints`, `${B.lv[0]} to ${B.lv[1]}`, `${B.bond} bond`].every(w => words.includes(w)), 'the scene says who, where, the price and who can'); }
{ const regs = new Set(G.REGIONS.map(r => r.id)), all = Object.entries(G.PLACES).flatMap(([r, l]) => l.map(p => [r, p])); ok(all.every(([r, p]) => regs.has(r) && p.n && p.by && p.d && p.shut && p.face && p.say.length && ['open', 'due', 'go'].every(k => typeof p[k] === 'function')), 'every point of interest is in a real region and complete');
  state([['smolt', 50]], B.ord - 1); ok(!G.breeder().open(), 'the house is shut before its Warden falls'); const s = state([['smolt', 50]]); ok(G.breeder().open() && G.breeder().due(), 'then open, with a dot'); s.nestSeen = 2; ok(!G.breeder().due(), 'until it has been visited'); }
console.log(fails.length ? `${fails.length} breeding checks FAILED: ${fails.join('; ')}` : 'all breeding checks passed'); process.exit(fails.length ? 1 : 0);
