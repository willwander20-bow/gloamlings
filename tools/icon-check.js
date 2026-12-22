#!/usr/bin/env node
// Every food, item, charm, reaction, status, medal and Guide page has a drawn icon, every school an attack effect and sound, every region its air:
// node tools/icon-check.js. Exits 1 on anything missing. Runs the built script up to boot(), with just enough DOM to load.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const SRC = path.join(__dirname, '..', 'src');
const man = JSON.parse(fs.readFileSync(path.join(SRC, 'manifest.json'), 'utf8'));
const el = () => ({ style: {}, classList: { add() {}, remove() {} }, addEventListener() {}, setAttribute() {}, appendChild() {} });
const ctx = { console, setTimeout() {}, setInterval() {}, clearTimeout() {}, navigator: {}, location: {}, history: {}, localStorage: { getItem: () => null, setItem() {} },
  document: Object.assign(el(), { querySelector: () => null, querySelectorAll: () => [], getElementById: el, createElement: el, documentElement: el(), body: el() }) };
ctx.window = Object.assign(ctx, { addEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {} }) });
vm.createContext(ctx);
const G = vm.runInContext(man.script.filter(f => f !== 'js/boot.js').map(f => fs.readFileSync(path.join(SRC, f), 'utf8')).join('\n') +
  '\n;({FOOD,ITEMS,CHARMS,TASTE_FX,STATUS,SC,SCHOOL_FX,SFX_LAND,MEDALS,GUIDE_PAGES,SCHOOL_SND,REGIONS,AIR})', ctx);
const bad = [], has = (n, i) => { if (!/^<svg/.test(i || '')) bad.push(n); };
let n = 0;
for (const t of ['FOOD', 'ITEMS', 'CHARMS', 'STATUS']) for (const k in G[t]) { n++; has(`${t}.${k}`, G[t][k].i); }
for (const k in G.TASTE_FX) if (k !== 'neutral') { n++; has(`TASTE_FX.${k}`, G.TASTE_FX[k].i); }
for (const t of ['MEDALS', 'GUIDE_PAGES']) for (const x of G[t]) { n++; has(`${t}.${x.id}`, x.i); }
for (const k in G.SC) { n++; if (!G.SCHOOL_FX[k] || /NaN|undefined/.test(G.SCHOOL_FX[k]()) || !(G.SFX_LAND[k] > 0)) bad.push(`school effect ${k}`); }
for (const k in G.SC) { n++; if (!G.SCHOOL_SND[k]) bad.push(`school sound ${k}`); }
for (const r of G.REGIONS) if (r.sc) { n++; if (!G.AIR[r.id]) bad.push(`air for ${r.id}`); }
console.log(bad.length ? 'FAIL no drawing for: ' + bad.join(', ') : `PASS ${n} icons and effects, nothing missing`);
process.exit(bad.length ? 1 : 0);
