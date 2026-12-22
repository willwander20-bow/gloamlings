// Loads the game's data files plus the pure battle math in plain Node, for the simulator and engine checks.
// Same idea as load-data.js, with js/util.js, js/schools.js, js/rules.js, js/status.js, js/traits.js, js/battle.js and js/school-fx.js added.
// Only the DOM-free parts are safe to call: dmgCalc, selfHit, hitRoll, mvPow, vsMul, stWould, stEvade,
// stTurns, stWeigh, stValue, stMul, stHas, stBenchTick, stSwapOut, moveEff, lvDmg, stat, bestFour.
//   const E = require('./tools/load-engine'); E.dmgCalc(E.MV.ch_spark, a, d, rng)
// Fighters are plain objects shaped like mkB's: {lv,t,sc,atk,def,spd,hp,maxHp,st:{atk,def},guard,mood,sts:[]}.
// E.fighter(spId, lv) builds one from species data without the DOM. E.ctx is the sandbox (see below).
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const SRC = path.join(__dirname, '..', 'src');
const man = JSON.parse(fs.readFileSync(path.join(SRC, 'manifest.json'), 'utf8'));
const ENGINE = ['js/util.js', 'js/schools.js', 'js/rules.js', 'js/status.js', 'js/traits.js', 'js/battle.js', 'js/school-fx.js'];
const files = man.script.filter(f => f.startsWith('data/') || ENGINE.includes(f));
const code = files.map(f => fs.readFileSync(path.join(SRC, f), 'utf8')).join('\n');
const names = [...new Set([...code.matchAll(/^(?:const|let|var|function|async function) ([A-Za-z_$][\w$]*)/gm)].map(m => m[1]))];
const fighter = `function fighter(sp,lv,over){const hp=stat(sp,lv,'hp');return Object.assign({sp,name:SP[sp].n,lv,t:SP[sp].t,sc:SP[sp].sc,maxHp:hp,hp,atk:stat(sp,lv,'atk'),def:stat(sp,lv,'def'),spd:stat(sp,lv,'spd'),st:{atk:0,def:0},guard:false,mood:1,sts:[],moves:bestFour(sp,lv),isP:false},over||{})}`;
// Minimal browser stand-ins so the async battle flow (doMove, stBefore, stApply) can also run headless.
// Function declarations (say, paintHud, fx, floatDmg, hitRoll...) can be replaced on E.ctx to stub or force them.
const ctx = vm.createContext({ console, setTimeout: (f) => f(), clearTimeout: () => {}, document: { querySelector: () => null },
  SFX: new Proxy({}, { get: () => () => {} }) });
module.exports = vm.runInContext(code + '\n' + fighter + '\n;({fighter,' + names.join(',') + '})', ctx);
module.exports.ctx = ctx;
