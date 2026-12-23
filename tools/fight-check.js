#!/usr/bin/env node
// Plays whole fights with the game's own code and a stand-in page: node tools/fight-check.js
// A win, a loss and a flee must each end cleanly, save what they should, and count the fight's time for the Den. Exits 1 on any failure.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const SRC = path.join(__dirname, '..', 'src');
const man = JSON.parse(fs.readFileSync(path.join(SRC, 'manifest.json'), 'utf8'));
// An element that accepts anything: every property is another such element unless it has been set.
const el = () => new Proxy(function () {}, {
  get: (t, k) => k in t && k !== 'length' && k !== 'name' ? t[k] : k === Symbol.toPrimitive ? () => 0 : k === Symbol.iterator ? [][Symbol.iterator].bind([]) : k === 'length' ? 0
    : k === 'querySelectorAll' ? () => [] : k === 'forEach' ? () => {} : (t[k] = el()),
  set: (t, k, v) => { Object.defineProperty(t, k, { value: v, writable: true, configurable: true }); return true; },
  apply: () => el(),
});
const store = {}, page = el();
const ctx = vm.createContext({
  console, document: page, window: { addEventListener() {}, scrollTo() {} }, navigator: {}, history: { pushState() {} }, location: {}, performance: { now: () => 0 },
  localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } },
  setTimeout: f => { setImmediate(f); return 0; }, clearTimeout() {}, setInterval: () => 0, clearInterval() {}, requestAnimationFrame: () => 0, cancelAnimationFrame() {},
  getComputedStyle: () => el(), matchMedia: () => ({ matches: true, addEventListener() {} }),
});
// Everything but boot. There is no sound here, and moving air and the key scene are skipped.
const code = man.script.filter(f => f !== 'js/boot.js').map(f => fs.readFileSync(path.join(SRC, f), 'utf8')).join('\n');
const G = vm.runInContext(code + `
;airOn=()=>{};keyScene=async()=>{};
let END=null;const rs=resultScreen;resultScreen=o=>{END=o.title;rs(o)};
({REGIONS,WIPE,winPay,fresh,newCreature,beginBattle,round,doFlee,endBattle,forced:()=>{B.pi=B.party.findIndex(b=>!b.fainted);B.busy=false},getB:()=>B,getS:()=>S,setS:x=>{S=x},end:()=>END,clear:()=>{END=null},luck:f=>{Math.random=f}})`, ctx);
const fails = [], ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails.push(m); };
const settle = async () => { for (let i = 0; i < 400; i++) await new Promise(r => setImmediate(r)); };

async function play(how, mine, foeLv, kind = 'wild') {
  const s = G.fresh(); G.setS(s); G.clear();
  const a = G.newCreature('smolt', mine), b = G.newCreature('sprig', mine), den = G.newCreature('drip', 30);
  Object.assign(den, { hpf: .2, sleeping: true, energy: 10 });
  Object.assign(s, { crea: [a, b, den], party: [a.id, b.id], active: a.id, onboard: true, silasDone: 1, glints: 100, sound: false, music: false });
  const zone = G.REGIONS[0];
  G.beginBattle({ kind, zone, who: null, foes: [{ sp: 'sprig', lv: foeLv }] }); await settle();
  const open = !!s.fight; s.last -= 30 * 6e4;// half an hour passes while the fight is on
  if (how === 'flee') { G.luck(() => .1); await G.doFlee(); G.luck(Math.random); await settle(); }// .1: it gets away
  else for (let i = 0; i < 200 && G.getB() && !G.getB().over; i++) { if (G.getB().party[G.getB().pi].fainted) G.forced(); await G.round({ type: 'move', mv: G.getB().party[G.getB().pi].moves[0] }); await settle(); }
  const saved = JSON.parse(store['gloamlings.v1']), title = G.end();
  if (G.getB()) G.endBattle();
  ok(open && !s.fight && !saved.fight, `${how} (${kind}): the fight is marked open, then closed in the save`);
  ok(G.getB() === null, `${how} (${kind}): nothing is left running`);
  ok(Math.abs(den.hpf - .325) < .005, `${how} (${kind}): a Den sleeper heals through a 30-minute fight (20% to ${(den.hpf * 100).toFixed(1)}%)`);
  return { s, a, b, title };
}
(async () => {
  let r = await play('win', 60, 2);
  ok(r.title === 'Victory' && r.s.stats.wins === 1 && r.s.glints === 100 + G.winPay(2), 'win: counted, and paid once');
  r = await play('win', 60, 2, 'boss');
  ok(r.title === 'Trial cleared' && !!r.s.cleared.reed && r.s.inv.gilded === 1, 'win: a boss clears its region and gives its Gilded Charm');
  r = await play('loss', 2, 60);
  ok(r.title === 'Not today' && r.s.stats.losses === 1 && r.s.glints === 100 - 100 * G.WIPE.share, 'loss: counted, and it costs half the glints');
  ok(r.a.worn && r.b.worn && r.a.hpf < .25, 'loss: the whole party is worn out');
  r = await play('flee', 5, 5);
  ok(r.title === null && r.s.glints === 100 && !r.s.stats.wins && !r.s.stats.losses && !r.a.worn, 'flee: no pay, no cost');
  console.log(fails.length ? `${fails.length} failed` : 'all fight checks passed'); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
