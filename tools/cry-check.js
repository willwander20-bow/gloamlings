#!/usr/bin/env node
// Every species has its own cry: node tools/cry-check.js. Exits 1 if a cry is broken, out of range, too long, or too close to another one.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const SRC = path.join(__dirname, '..', 'src');
const man = JSON.parse(fs.readFileSync(path.join(SRC, 'manifest.json'), 'utf8'));
const ctx = vm.createContext({ console, document: { addEventListener() {} }, window: {} });
const G = vm.runInContext(man.script.filter(f => f.startsWith('data/species') || ['data/types.js', 'data/schools.js', 'js/cries.js'].includes(f))
  .map(f => fs.readFileSync(path.join(SRC, f), 'utf8')).join('\n') + '\n;({SP,SC,cryOf,cryRoot,CRY_VOICE})', ctx);
const bad = [], ids = Object.keys(G.SP), LIM = { lo: 60, hi: 2600, len: 3 };
for (const k in G.SC) if (!G.CRY_VOICE[k]) bad.push(`no voice for ${k}`);
// How a cry goes, as numbers: syllables, then each note's start, end pitch (semitones), length (in tenths of a second) and mouth shape
const sig = id => { const c = G.cryOf(id); return [0, 1, 2, 3].flatMap(i => { const n = c.notes[i]; return n ? [12 * Math.log2(n.f[0] / 100), 12 * Math.log2(n.f[2] / 100), n.d * 20, n.m[0] / 60, n.m[1] / 200, n.on ? 2 : 0] : [0, 0, 0, 0, 0, 0]; }); };
const sigs = {};
for (const id of ids) {
  const c = G.cryOf(id); sigs[id] = sig(id);
  if (!c.notes.length || !sigs[id].every(Number.isFinite)) bad.push(`${id}: broken`);
  if (c.notes.some(n => n.f.some(f => !(f >= LIM.lo && f <= LIM.hi)))) bad.push(`${id}: pitch out of range (${c.notes.map(n => n.f.map(Math.round)).join(' / ')})`);
  if (c.len > LIM.len) bad.push(`${id}: ${c.len.toFixed(1)} s is too long`);
}
let close = [Infinity];
for (let i = 0; i < ids.length; i++) for (let j = 0; j < i; j++) {
  if (G.SP[ids[i]].sc !== G.SP[ids[j]].sc) continue; // a different school is a different voice
  const d = Math.hypot(...sigs[ids[i]].map((x, k) => x - sigs[ids[j]][k])); if (d < close[0]) close = [d, ids[i], ids[j]];
  if (d < 3) bad.push(`${ids[i]} and ${ids[j]} sound alike (${d.toFixed(1)})`);
}
console.log(bad.length ? 'FAIL ' + bad.join('\nFAIL ') : `PASS ${ids.length} cries, all different. Closest pair in one school: ${close[1]} and ${close[2]} (${close[0].toFixed(1)})`);
process.exit(bad.length ? 1 : 0);
