// Loads the real game code (data plus the battle engine) into one Node sandbox for the simulator.
// Nothing here copies battle code: takeTurn, doMove, pickFoeMove and the status engine are the game's own
// functions from src/js. The DOM, sound and timers are stubbed so the async battle code runs headless and
// instantly. Math.random is replaced by a seeded generator so runs are repeatable.
//   const G = require('./game')({seed: 1});  G.mkB(...), G.takeTurn(...), G.SP, G.MV ...
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const SRC = path.join(__dirname, '..', '..', 'src');

// Game files the battle needs, in manifest order. Screens, art, audio and boot are left out.
const ENGINE = ['js/util.js', 'js/schools.js', 'js/rules.js', 'js/creature.js', 'js/evolution.js', 'js/status.js', 'js/stakes.js', 'js/traits.js', 'js/battle.js', 'js/elders.js', 'js/trips.js', 'js/road.js'];

// Small fast seeded PRNG (mulberry32)
function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

function load(opts = {}) {
  const man = JSON.parse(fs.readFileSync(path.join(SRC, 'manifest.json'), 'utf8'));
  const files = man.script.filter(f => f.startsWith('data/') || ENGINE.includes(f));
  for (const f of ENGINE) if (!man.script.includes(f)) throw new Error('manifest lost ' + f + ': update tools/sim/game.js');
  const code = files.map(f => fs.readFileSync(path.join(SRC, f), 'utf8')).join('\n');
  const noop = () => {};
  const ctx = {
    console,
    document: { querySelector: () => null, querySelectorAll: () => [], createElement: () => ({ classList: { add: noop, remove: noop } }) },
    setTimeout: f => { f(); return 0; },
    clearTimeout: noop, schoolFx: () => 0,
    SFX: new Proxy({}, { get: () => noop }),
    toast: noop, save: noop, checkMedals: noop, draw: () => '',
    localStorage: { getItem: () => null, setItem: noop },
  };
  vm.createContext(ctx);
  // Expose lexical globals (let/const) and give the sim a way to set the battle state B.
  const tail = `
;var __dmg=null;{const __dc=dmgCalc;dmgCalc=function(){const r=__dc.apply(null,arguments);__dmg=r;return r}}
paintHud=()=>{};paintB=()=>{};mainMenu=()=>{};
var S={party:[],crea:[],seen:{},owned:{},cleared:{},inv:{},stats:{wins:0},medals:{}};
({
  SP,MV,STATUS,CARE,SC,SC_ORDER,SC_BEATS,SC_LEARN,STG,ARCH,ZONES,BOSSES: typeof BOSSES==='object'?BOSSES:null,MAX_LV,ORDER,EVO_WILD_MIN,wildFloor,
  stat,lvGrow,lvDmg,learnset,learnedBy,bestFour,mvName,moveEff,effSc,
  mkB,takeTurn,doMove,pickFoeMove,stTick,stMul,stFlag,stWeigh,stWould,stApply,stHas,careApply,
  traitRound,TRAITS,ELDER,LATE,TRIP,ROAD,BOONS,ZONES_ALL:REGIONS,pickW,foeXp,xpNeed,tripXp,roadNew,roadTraits,roadStep,roadTake,roadOffer,roadFoes,roadGuard,setS:x=>{S=x},wildSpec:typeof wildSpec==='function'?wildSpec:null,
  dmgCalc,stBenchTick,ITEMS,HEAL,winPay,itemPriceAt,silasPriceAt,
  setB:x=>{B=x}, lastDmg:()=>__dmg, clearDmg:()=>{__dmg=null}, getB:()=>B, cur, foe,
  setRandom:f=>{Math.random=f}, random:()=>Math.random(),
})`;
  const G = vm.runInContext(code + tail, ctx, { filename: 'gloamlings-engine.js' });
  G.seed = s => G.setRandom(rng(s));
  G.seed(opts.seed ?? 1);
  return G;
}

module.exports = load;
module.exports.rng = rng;
