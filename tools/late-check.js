#!/usr/bin/env node
// Headless checks for Elders, expeditions and the Night Road: node tools/late-check.js. Exits 1 on any failure.
// The rules are the game's own (src/js/traits.js, elders.js, trips.js, road.js). How hard and how long: tools/sim/late.js.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const SRC = path.join(__dirname, '..', 'src'), man = JSON.parse(fs.readFileSync(path.join(SRC, 'manifest.json'), 'utf8'));
const want = ['util', 'schools', 'rules', 'spawn', 'creature', 'evolution', 'status', 'stakes', 'traits', 'battle', 'food', 'shops', 'elders', 'trips', 'road'].map(f => `js/${f}.js`).concat('js/screens/pack.js');
const noop = () => {}, ctx = vm.createContext({ console, setTimeout: f => f(), clearTimeout: noop, window: { addEventListener: noop }, document: { querySelector: () => null, querySelectorAll: () => [], addEventListener: noop, createElement: () => ({ classList: { add: noop } }) }, SFX: new Proxy({}, { get: () => noop }), draw: () => '', TOASTS: [] });
const G = vm.runInContext(`var S={};const save=()=>{},toast=m=>TOASTS.push(m),dayPhase=()=>'day',isNight=()=>false;
${man.script.filter(f => f.startsWith('data/') || want.includes(f)).map(f => fs.readFileSync(path.join(SRC, f), 'utf8')).join('\n')}
checkMedals=()=>{};paintHud=()=>{};say=async()=>{};floatDmg=()=>{};
;({REGIONS,REGION,SP,MV,ITEMS,FOOD,CHARMS,TRAITS,ELDER,ELDER_SAY,TRIP,TRIP_TALE,LATE,ROAD,BOONS,MAX_LV,SC_ORDER,lateOpen,traitMul,traitHit,traitRound,grownAt,elderWild,elderSpec,elderWon,
 localItem,tripPlan,tick,tripSlots,tripFull,tripBlock,tripSend,tripEnd,tripBack,tripXp,tripsOut,canEvolve,roadNew,roadFoes,roadTake,roadOffer,roadStep,roadPay,roadSync,roadTraits,roadLeftOpen,roadGuard,newCreature,packThing,foeXp,setS:x=>{S=x}})`, ctx);
const fails = [], ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails.push(m); };
const regs = G.REGIONS.filter(r => r.sc), item = k => !!(G.ITEMS[k] || G.CHARMS[k] || G.FOOD[k]);
const state = (n, lvs = [80, 80, 80, 80]) => { G.setS({ owned: {}, seen: {} }); const crea = lvs.map(lv => Object.assign(G.newCreature('sprig', lv), { hpf: 1, energy: 80, belly: 80 })); const s = { cleared: Object.fromEntries(regs.slice(0, n).map(r => [r.id, 1])), crea, party: crea.slice(0, 3).map(c => c.id), active: crea[0].id, inv: {}, last: Date.now(), glints: 100, seen: {}, owned: {}, stats: { wins: 0 }, streak: { n: 1 } }; G.setS(s); return s; };
(async () => {
  // data
  ok(regs.every(r => (G.TRIP_TALE[r.id] || []).length >= 3 && G.TRIP_TALE[r.id].every(t => t.includes('{n}'))), 'every region has three expedition stories or more, naming the creature');
  ok([...Object.keys(G.ELDER.loot), ...Object.keys(G.TRIP.loot).filter(k => k !== 'local'), ...Object.values(G.ROAD.gifts).flatMap(Object.keys)].every(item), 'every reward is a real item');
  ok(regs.every(r => item(G.localItem(r.id))), 'every region has a battle item for an expedition to find');
  ok(Object.values(G.TRAITS).every(t => t.n && t.d && (t.go || t.slow)), 'every trait says what it does');
  state(5); ok(!G.lateOpen(), 'five Wardens: closed'); state(6); ok(G.lateOpen(), 'six Wardens: open');
  // traits
  const b = o => Object.assign({ hp: 100, maxHp: 100, sc: 'wild', st: { atk: 0, def: 0 }, name: 'x', sts: [] }, o), m = { sc: 'wild' };
  ok(G.traitMul(b(), b(), m, 'k') === 1, 'no traits: damage is unchanged');
  { const a = b(), d = b({ tr: G.TRAITS.memory }); const one = G.traitMul(a, d, m, 'k'); G.traitHit(a, d, 'k', 5); ok(one === 1 && G.traitMul(a, d, m, 'k') === .5 && G.traitMul(a, d, m, 'j') === 1, 'Long Memory halves only a repeated move'); }
  { const d = b({ tr: G.TRAITS.scars, hp: 50 }); await G.traitRound(d); const s1 = d.st.atk; await G.traitRound(d); ok(s1 === 2 && d.st.atk === 2, 'Old Scars: Attack jumps once'); }
  { const d = b({ tr: G.TRAITS.hide }), g = []; for (let i = 0; i < 6; i++) { d.guard = false; await G.traitRound(d); g.push(d.guard ? 1 : 0); } ok(g.join('') === '001001', 'Stone Hide braces every third round'); }
  { const d = b({ tr: G.TRAITS.breath, hp: 95 }); for (let i = 0; i < 3; i++) await G.traitRound(d); ok(d.hp === 100, 'Deep Breath never heals past full'); }
  // Elders
  { const s = state(6); let z = regs[5], seen = 0; for (let i = 0; i < 60; i++) if (G.elderWild(z)) seen++; ok(!seen, 'no Elders in region 6'); z = regs[6]; let gap = 0, worst = 0, n = 0; for (let i = 0; i < 400; i++) { gap++; const e = G.elderWild(z); if (e) { n++; worst = Math.max(worst, gap); gap = 0; const f = e.foes[0]; if (f.lv < z.lv[0] || f.lv > z.lv[1] + G.ELDER.lv || G.SP[f.sp].legend || !G.TRAITS[e.elder]) fails.push('bad Elder ' + JSON.stringify(e)); } }
    ok(n > 20 && worst <= G.ELDER.pity, `Elders in region 7: ${n} in 400 wanders, never more than ${worst} apart`); const before = JSON.stringify(s.inv); G.elderWon(); ok(JSON.stringify(s.inv) !== before, 'an Elder always leaves something'); }
  // expeditions
  { const s = state(7), [a, , , d] = s.crea; d.belly = d.energy = 100; ok(!!G.tripBlock(a) && !G.tripBlock(d), 'party stays, the Den can go'); ok(!G.tripSend(d, regs[8].id, 'day'), 'not to a region still held'); ok(G.tripSend(d, regs[2].id, 'far') && !G.tripBack(d) && !!G.tripBlock(d), 'sets out, and is not back yet');
    const e0 = d.energy; G.tick(d, 10); ok(d.energy === e0, 'time does not touch its meters while it is out');
    ok(!G.canEvolve(d), 'cannot evolve while away'); d.trip.end = Date.now() - 1; const x = [d.lv, d.xp].join(), o = G.tripEnd(d); ok(!o.why && !d.trip && [d.lv, d.xp].join() !== x && Object.values(o.got).reduce((p, q) => p + q, 0) >= G.TRIP.len.far.food && s.glints > 100 && !/\{/.test(o.tale) && d.hpf < 1 && d.belly < 100 && d.energy < 100 && d.joy === 70, 'comes back with XP, food, glints and a story');
    // whether it makes it
    const cr = (lv, o) => Object.assign(G.newCreature('drip', lv), { hpf: 1, belly: 100, energy: 100 }, o), v = (lv, r, k, o) => G.tripPlan(cr(lv, o), G.REGION[r], k).v;
    ok(regs.every(r => r.id === 'reed' || ['short', 'day', 'far'].every(k => v(1, r.id, k) === 'wont')), 'a level 1 makes it nowhere but Reedbank');
    ok(regs.every(r => ['short', 'day', 'far'].every(k => v(r.lv[1], r.id, k) !== 'wont') && v(r.lv[1], r.id, 'day') === 'will'), 'a fresh one at the top level makes it anywhere, for a day at least');
    ok(v(88, 'lullmere', 'day', { hpf: .1 }) === 'wont' && v(88, 'lullmere', 'day', { belly: 10 }) === 'wont' && v(88, 'lullmere', 'far', { energy: 40 }) === 'might', 'hurt, hungry or tired, it does not');
    { const z = state(7), c = z.crea[3]; Object.assign(c, { belly: 40, energy: 100, bond: 50, joy: 70 }); let good = 0, N = 4000; const p = G.tripPlan(c, G.REGION.reed, 'far').p; for (let i = 0; i < N; i++) { delete c.trip; G.tripSend(c, 'reed', 'far'); if (!c.trip.why) good++; } ok(p > .2 && p < .8 && Math.abs(good / N - p) < .04, `the odds shown are the odds: ${p.toFixed(2)} shown, ${(good / N).toFixed(2)} made it`);
      while (!c.trip.why) { delete c.trip; G.tripSend(c, 'reed', 'far'); } const inv = JSON.stringify(z.inv), xp = c.xp, gl = z.glints, o = G.tripEnd(c); ok(o.why === 'belly' && c.xp === xp && z.glints === gl && JSON.stringify(z.inv) === inv && c.joy === 50 && c.bond === 45 && !c.worn && !z.stats.trips, 'turned back: no prizes, less joy and bond');
      Object.assign(c, { lv: 5, belly: 100, energy: 100, hpf: 1 }); G.tripSend(c, 'lullmere', 'short'); G.tripEnd(c); ok(c.worn && c.hpf === 0, 'out of HP: comes home worn out'); }
    ok(G.tripXp({ sp: 'sprig', lv: 80 }, G.REGION.reed, 'day') < G.tripXp({ sp: 'sprig', lv: 80 }, G.REGION.lullmere, 'day'), 'a region it has outgrown teaches less');
    const t = state(7, [80, 80, 80, 80, 80, 80, 80, 80]); ok(t.crea.slice(3).map(c => G.tripSend(c, 'reed', 'short')).join() === 'true,true,false,false,false' && !!G.tripFull(), 'no more out than there are slots');
    const slots = [0, 1, 2, 4, 5, 7, 8, 11].map(n => { state(n); return G.tripSlots(); }).join(''); ok(slots === '00112233', 'slots open with regions 3, 6 and 9: ' + slots);
    const at = lv => G.tripXp({ sp: 'smolt', lv }, G.REGION.reed, 'far'); ok(at(10) === G.foeXp(10) * G.TRIP.len.far.wins && Math.abs(at(11) - at(10) / 4) < 1, 'full pay at a region\'s top level, a quarter above it'); }
  // the Night Road
  { let bad = 0; for (const top of [40, 73, 110, 155]) for (let n = 1; n <= 40; n++) { const f = G.roadFoes(n, top); if (f.length !== (G.roadGuard(n) ? 2 : 1) || f.some(x => !G.SP[x.sp] || G.SP[x.sp].legend || x.lv < 2 || x.lv > G.MAX_LV)) bad++; } ok(!bad, 'foes are real, in range, and two at every guardian step'); }
  { const s = state(6), R = s.road = G.roadNew(s.crea.slice(0, 3)); ok(R.offer.length === 3 && new Set(R.offer).size === 3 && !R.offer.some(k => ['ember', 'broth', 'purse', 'coin'].includes(k)), 'three different boosts, none of them useless');
    const id = R.ids[0]; G.roadTake(R, 'whet'); G.roadTake(R, 'whet'); ok(Math.abs(G.roadTraits(R.b).out - 1.24) < 1e-9 && R.offer === null, 'boosts add up'); G.roadTake(R, 'fire');
    G.roadStep(R, R.next, { [id]: .5, [R.ids[1]]: 0 }); ok(R.n === 1 && R.pot.xp > 0 && Math.abs(R.hp[id] - .56) < 1e-9 && R.hp[R.ids[1]] === 0, 'a step fills the pot; the fire warms only those standing'); G.roadTake(R, 'ember'); ok(R.hp[R.ids[1]] === .4, 'Kept Ember brings one back'); G.roadTake(R, 'dare'); ok(R.dare, 'the dare is on');
    s.crea[0].hpf = 1; s.party = [s.crea[3].id]; G.roadSync(); ok(Math.abs(s.crea[0].hpf - R.hp[id]) < 1e-9 && s.party.length === 3, 'closing the game rests nobody and changes no party');
    R.n = 10; const pot = R.pot.xp, g = s.glints, o = G.roadPay(1); ok(o.xp === pot && s.glints === g + R.pot.gl && !s.road && s.roadBest === 10 && s.inv.gilded === 1 && s.inv.tonic === 1, 'going home pays the whole pot and the first-time gifts');
    s.road = G.roadNew(s.crea.slice(0, 3)); s.road.n = 10; s.road.pot = { xp: 1000, gl: 50 }; G.roadLeftOpen(); ok(!s.road && s.inv.gilded === 1 && s.crea.slice(0, 3).every(c => c.worn) && s.glints === g + R.pot.gl + 25, 'closing mid-fight counts as a fall: half the pot, no second gift');
    s.road = { ids: ['gone'], n: 3 }; ok(!G.roadSync() && !s.road, 'a damaged walk is dropped, not loaded'); }
  { const long = G.roadFoes(60, 100)[0].edge; ok(long > 2, 'no walk lasts for ever'); }
  console.log(fails.length ? `${fails.length} late game checks FAILED: ${fails.join('; ')}` : 'all late game checks passed'); process.exit(fails.length ? 1 : 0);
})();
