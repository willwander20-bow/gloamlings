#!/usr/bin/env node
// Every species has its own cry: node tools/cry-check.js. Exits 1 if a cry is broken, too long, silent, too quiet for a phone, or too close to another one.
// It sings every cry for real and compares what comes out: 24 bands of sound, from 150 Hz up, at 20 moments along the cry.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const SRC = path.join(__dirname, '..', 'src');
const man = JSON.parse(fs.readFileSync(path.join(SRC, 'manifest.json'), 'utf8'));
const ctx = vm.createContext({ console, document: { addEventListener() {} }, window: {} });
const G = vm.runInContext(man.script.filter(f => f.startsWith('data/species') || ['data/types.js', 'data/schools.js', 'js/cry-voice.js', 'js/cries.js'].includes(f))
  .map(f => fs.readFileSync(path.join(SRC, f), 'utf8')).join('\n') + '\n;({SP,SC,cryOf,cryTake,cryLevel,CRY_VOICE,CRY_AURA,CRY_THROAT,THROAT,CRY_EXTRA,CRY_HOW,CRY_RATE})', ctx);
const bad = [], ids = Object.keys(G.SP), R = G.CRY_RATE, LIM = { len: 3.2, legend: 4.2, alike: 5 }, BANDS = 24, MOMENTS = 20, N = 512;
for (const k in G.SC) if (!G.CRY_VOICE[k] || !G.CRY_AURA[k]) bad.push(`no voice or aura for ${k}`);
for (const k in G.CRY_THROAT) if (!G.SP[k]) bad.push(`CRY_THROAT names ${k}, which is no species`); else if (!G.THROAT[G.CRY_THROAT[k]]) bad.push(`${k}: no throat called ${G.CRY_THROAT[k]}`);
for (const k in G.THROAT) if (G.THROAT[k].x && !G.CRY_EXTRA[G.THROAT[k].x]) bad.push(`throat ${k}: no extra called ${G.THROAT[k].x}`);
const freqs = Array.from({ length: BANDS }, (_, b) => 150 * Math.pow(7000 / 150, b / (BANDS - 1)));
const wave = freqs.map(f => { const c = new Float64Array(N), s = new Float64Array(N); for (let i = 0; i < N; i++) { const w = .5 - .5 * Math.cos(2 * Math.PI * i / N); c[i] = Math.cos(2 * Math.PI * f * i / R) * w; s[i] = Math.sin(2 * Math.PI * f * i / R) * w; } return [c, s]; });
function picture(d) { // loudness in dB of each band at each moment of the sounding part, plus how long it is
  let pk = 0; for (const x of d) pk = Math.max(pk, Math.abs(x));
  let end = d.length - 1; while (end > N && Math.abs(d[end]) < pk * .05) end--;
  const out = []; for (let m = 0; m < MOMENTS; m++) for (const [c, s] of wave) { let p = 0; for (let j = 0; j < 3; j++) { const at = Math.floor((end - N) * (m + j / 3) / MOMENTS); let a = 0, b = 0; for (let i = 0; i < N; i++) { a += d[at + i] * c[i]; b += d[at + i] * s[i]; } p += a * a + b * b; } out.push(p); }
  const top = Math.max(...out); return { v: out.map(p => Math.max(-45, 10 * Math.log10(p / top + 1e-9))), len: end / R };
}
const pics = {};
for (const id of ids) for (const how of id === ids[0] || G.SP[id].legend ? Object.keys(G.CRY_HOW) : ['', 'faint']) {
  const w = G.cryTake(G.cryOf(id), how, R), d = w[0], g = G.cryLevel(d), nm = id + (how && ' ' + how);
  if (w.some(c => c.some(x => !Number.isFinite(x)))) { bad.push(`${nm}: broken`); continue; }
  if (!(g > .1 && g < 60)) bad.push(`${nm}: nearly silent, or far too loud (${g})`);
  const p = picture(d); if (!how) pics[id] = p;
  if (p.len > (G.SP[id].legend ? LIM.legend : LIM.len) * (how === 'faint' ? 1.6 : how === 'low' ? 1.25 : 1.1)) bad.push(`${nm}: ${p.len.toFixed(1)} s is too long`);
}
const close = [];
for (let i = 0; i < ids.length; i++) for (let j = 0; j < i; j++) {
  const a = pics[ids[i]], b = pics[ids[j]]; if (!a || !b) continue;
  let s = 0; for (let k = 0; k < a.v.length; k++) s += (a.v[k] - b.v[k]) ** 2;
  const d = Math.sqrt(s / a.v.length) + 12 * Math.abs(Math.log2(a.len / b.len)); close.push([d, ids[i], ids[j]]); // average difference in dB, plus the difference in length
  if (d < LIM.alike) bad.push(`${ids[i]} and ${ids[j]} sound alike (${d.toFixed(1)})`);
}
close.sort((x, y) => x[0] - y[0]);
if (process.argv.includes('--pairs')) console.log(close.slice(0, 15).map(([d, a, b]) => `${d.toFixed(1)} ${a} ${b}`).join('\n'));
console.log(bad.length ? 'FAIL ' + bad.join('\nFAIL ') : `PASS ${ids.length} cries, all different. Closest pair: ${close[0][1]} and ${close[0][2]} (${close[0][0].toFixed(1)}, must be ${LIM.alike} or more)`);
process.exit(bad.length ? 1 : 0);
