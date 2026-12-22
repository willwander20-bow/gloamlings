#!/usr/bin/env node
// Headless checks for the gate key and the two hounds: node tools/story-check.js. Exits 1 on any failure.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const SRC = path.join(__dirname, '..', 'src');
const man = JSON.parse(fs.readFileSync(path.join(SRC, 'manifest.json'), 'utf8'));
const want = ['js/util.js', 'js/schools.js', 'js/rules.js', 'js/spawn.js', 'js/screens/trials.js', 'js/art.js', 'js/intro.js', 'js/story.js', 'js/closing.js'];
const files = man.script.filter(f => f.startsWith('data/') || want.includes(f));
const ctx = vm.createContext({ console, window: { addEventListener() {} }, document: { querySelector: () => null, addEventListener() {} } });
const G = vm.runInContext("var S={};let DAY='mon';const todayKey=()=>DAY;let FOUGHT=null;const beginBattle=c=>{FOUGHT=c};const dayPhase=()=>'day',byId=id=>S.crea.find(c=>c.id===id);\n" + files.map(f => fs.readFileSync(path.join(SRC, f), 'utf8')).join('\n') +
  '\nwildSpec=()=>({sp:"sprig",lv:2});// ordinary spawns have their own check, and are slow to roll\n;({REGIONS,ZONES,SP,SC_ORDER,BOSSES,MEET_SCENE,KEY_SCENE,HOUND,HOUND_LINE,LEGEND_SILAS,keyCount,keyPieces,keyChart,houndCoax,houndWon,closingDue,CLOSING,legendChance,wander:i=>{startWildNow(i);return FOUGHT},setS:x=>{S=x},day:d=>{DAY=d}})', ctx);
const fails = [], ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails.push(m); };
const regs = G.REGIONS.filter(r => r.sc), zi = id => G.ZONES.findIndex(z => z.id === id);
const state = (n, hounds = {}, crea = []) => { const s = { cleared: Object.fromEntries(regs.slice(0, n).map(r => [r.id, 1])), crea, hounds, inv: {}, streak: { n: 1 } }; G.setS(s); return s; };
// what n wanders bring: legendary ids met by chance, and whether any fight was a story one
const many = (z, n) => { const out = { ids: new Set(), hits: 0, story: 0 }; for (let i = 0; i < n; i++) { const c = G.wander(zi(z)), id = c.foes[0].sp; if (c.hound) out.story++; else if (G.SP[id].legend) { out.ids.add(id); out.hits++; } } return out; };

const legends = Object.keys(G.SP).filter(k => G.SP[k].legend);
ok(legends.every(k => G.HOUND[k] && G.HOUND_LINE[k] && G.LEGEND_SILAS[k]), 'every legendary has a place in the story and its lines');
ok(G.keyPieces().length === 11 && regs.length === 11 && G.SC_ORDER.length === 11, 'eleven Wardens, eleven pieces');
state(0); ok(G.keyCount() === 0 && !/stroke="#ffe2a0"/.test(G.keyChart()), 'no pieces: nothing lit');
state(4); ok(G.keyCount() === 4 && (G.keyChart().match(/stroke="#ffe2a0"/g) || []).length === 4, 'four Wardens beaten: four pieces lit');

const wards = regs.map(r => G.BOSSES[r.id].boss), all = regs.flatMap(r => [G.BOSSES[r.id].boss, ...G.BOSSES[r.id].subs]);
const good = sc => Array.isArray(sc) && sc.length && sc.every(t => t.length && t.every(l => l.length === 2 && ['', 'W', 'Silas'].includes(l[0]) && l[1] && l[1].length < 170));
const miss = all.filter(c => !good(G.MEET_SCENE[c.n]) || !c.lore || !c.line).map(c => c.n);
ok(!miss.length && Object.keys(G.MEET_SCENE).length === all.length, `all ${all.length} Wardens and sub-bosses have a first-challenge scene, a line and a background. ${miss}`);
ok(regs.every(r => good(G.KEY_SCENE[r.id]) && G.KEY_SCENE[r.id].length > 1) && Object.keys(G.KEY_SCENE).length === wards.length, 'every Warden has a scene for giving up their piece');

state(10); ok(!G.closingDue(), 'ten pieces: no closing scene yet');
{ const s = state(11); ok(G.closingDue(), 'eleven pieces: the closing scene is due'); s.closing = 1; ok(!G.closingDue(), 'and it plays once'); }
{ const lines = seen => { const s = state(11, {}, [{ id: 1, name: 'A' }, { id: 2, name: 'B' }]); Object.assign(s, { party: [1, 2], stats: { wins: 3 }, seen, owned: {} }); return G.CLOSING.map(([t]) => t.map(([w, x]) => [w, typeof x === 'function' ? x() : x])); };
  const none = lines({}), all = lines(Object.fromEntries(Object.keys(G.SP).map(k => [k, 1])));
  ok([...none, ...all].every(t => good([t])) && !/undefined|NaN/.test(JSON.stringify([none, all])) && /A and B are/.test(JSON.stringify(none)) && /met every/.test(JSON.stringify(all)), 'closing scene: every screen has its words, for a new save and a full one'); }

for (const [id, h] of Object.entries(G.HOUND)) {
  const home = regs.findIndex(r => r.id === h.home), others = Object.fromEntries(Object.keys(G.HOUND).filter(k => k !== id).map(k => [k, { met: 1, open: 1 }]));
  state(home, { ...others }); let c = G.wander(zi(h.home));
  ok(c.hound === 'bolt' && c.foes[0].sp === id, `${id}: first wander in ${h.home} is ${id}, and it bolts`);
  if (home > 0) { state(home, { ...others }); ok(!many('reed', 6000).ids.has(id), `${id}: never turns up before that`); }
  state(h.piece - 1, { ...others, [id]: { met: 1 } });
  ok(!G.houndCoax(id) && many('reed', 200).story === 0, `${id}: ${h.piece - 1} pieces, no coaxing and no challenge`);
  ok(G.houndWon(id) === '', `${id}: beating it early opens nothing`);
  const s = state(h.piece, { ...others, [id]: { met: 1 } }); c = G.wander(zi('cinder'));
  ok(c.hound === 'duel' && c.foes[0].sp === id && G.houndCoax(id), `${id}: ${h.piece} pieces, the next wander anywhere is its challenge, and it can be coaxed`);
  ok(c.foes[0].lv === regs[h.piece - 1].lv[1] + 4, `${id}: its level comes from the last region cleared (${c.foes[0].lv})`);
  s.hounds[id].day = 'mon'; ok(many('reed', 200).story === 0, `${id}: no second challenge the same day`);
  G.day('tue'); ok(G.wander(0).hound === 'duel', `${id}: back the next day until beaten`); G.day('mon');
  ok(!!G.houndWon(id) && !!s.hounds[id].open, `${id}: beating it leaves coaxing open`);
  G.day('tue'); ok(many('reed', 200).story === 0 && G.houndCoax(id), `${id}: no more challenges after that`); G.day('mon');
  const n = 40000, rate = many('reed', n).hits / n * 100; ok(rate < G.legendChance() + .25, `odds after a win are the usual ones (${rate.toFixed(2)}% for ${G.legendChance()}%)`);
}
state(11, {}, legends.map((sp, i) => ({ id: i, sp }))); const m = many('ridge', 3000); ok(!m.story && !m.hits, 'both in the Den: neither turns up');
console.log(fails.length ? `${fails.length} failed` : 'all story checks passed'); process.exit(fails.length ? 1 : 0);
