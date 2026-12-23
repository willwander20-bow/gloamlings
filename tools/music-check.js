#!/usr/bin/env node
// Reads the scores in src/js/music.js and fails if a melody is the wrong length for its bars, or if a note that lands on a
// strong beat (or is held a full beat or longer) fights the chord under it. Usage: node tools/music-check.js [-v]
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const read = f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8');
const ctx = vm.createContext({ document: { addEventListener() {} }, window: {}, S: null });
vm.runInContext(read('js/audio.js') + read('js/music.js') + ';this.M={MUSIC,INST,melody,chordsOf,chordAt,scoreOf,SFX,SCHOOL_SND}', ctx);
const { MUSIC, INST, melody, chordsOf, chordAt, scoreOf } = ctx.M, names = 'C C# D D# E F F# G G# A A# B'.split(' ');
let bad = 0, notes = 0, passing = 0;
const fail = m => { bad++; console.log('FAIL ' + m); };
for (const [id, T] of Object.entries(MUSIC)) {
  const cs = chordsOf(T), bars = T.ch.split(' ').length;
  T.parts.forEach((p, i) => {
    if (!INST[p.i]) fail(`${id} part ${i}: no instrument ${p.i}`);
    if (!p.n) return;
    const [b0, b1] = p.bars || [0, bars], m = melody(p.n), len = m.reduce((s, x) => s + x.d, 0);
    if (Math.abs(len - (b1 - b0) * T.beats) > 1e-6) fail(`${id} part ${i} (${p.i}): ${len} beats written, ${(b1 - b0) * T.beats} to fill`);
    if (!p.long) { let L = 1, at = 0, b = 1; for (const w of p.n.split(/\s+/)) { if (w === '|') { if (Math.abs(at - T.beats) > 1e-6) fail(`${id} part ${i} (${p.i}): bar ${b} of its tune has ${at} beats`); at = 0; b++; continue; } const l = w.split(':')[1]; if (l) L = +l; at += L; } }
    for (const x of m) {
      if (x.k === null) continue; notes++;
      const at = b0 * T.beats + x.at, c = chordAt(cs, at).c, iv = ((x.k - c.r) % 12 + 12) % 12, tones = c.q.map(q => q % 12);
      if (tones.includes(iv) || x.k % 12 === c.b) continue;
      passing++;
      const strong = x.at % T.beats === 0, clash = tones.some(q => ((iv - q + 12) % 12) === 1); // a semitone above a chord tone grinds
      if ((strong && x.d >= 1 && clash) || x.d >= 2 && clash) fail(`${id} ${p.i} bar ${Math.floor(at / T.beats) + 1}: ${names[x.k % 12]} for ${x.d} over ${c.s}`);
      else if (process.argv[2] === '-v' && x.d >= 1) console.log(`  ${id} ${p.i} bar ${Math.floor(at / T.beats) + 1} beat ${x.at % T.beats + 1}: ${names[x.k % 12]} for ${x.d} over ${c.s}`);
    }
  });
  const s = scoreOf(T);
  if (s.notes.some(n => !(n.d > 0) || n.at >= s.len || Number.isNaN(n.k) || (n.k && (n.k < 26 || n.k > 100)))) fail(id + ': a note is out of range');
  console.log(`${id.padEnd(8)} ${(s.len * 60 / T.bpm).toFixed(1).padStart(5)} s, ${s.notes.length} notes`);
}
console.log(`${notes} melody notes, ${passing} of them passing`);
console.log(bad ? bad + ' problem(s)' : 'music ok'); process.exit(bad ? 1 : 0);
