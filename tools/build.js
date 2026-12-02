#!/usr/bin/env node
// Builds the single-file index.html from src/.
// The game ships as one file because browsers block ES modules opened from file://,
// so the source is modular but the output is not. Usage:
//   node tools/build.js          write index.html
//   node tools/build.js --check  fail if index.html is out of date with src/
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), SRC = path.join(ROOT, 'src');
const read = f => fs.readFileSync(path.join(SRC, f), 'utf8');

function build() {
  const man = JSON.parse(read('manifest.json'));
  const tpl = read('index.template.html');
  for (const mark of ['/*@style*/\n', '/*@script*/\n']) {
    if (tpl.split(mark).length !== 2) throw new Error('template needs exactly one ' + mark.trim());
  }
  return tpl
    .replace('/*@style*/\n', () => read(man.style))
    .replace('/*@script*/\n', () => man.script.map(read).join(''));
}

const out = build(), target = path.join(ROOT, 'index.html');
if (process.argv.includes('--check')) {
  const cur = fs.existsSync(target) ? fs.readFileSync(target, 'utf8') : '';
  if (cur !== out) { console.error('index.html is out of date: run node tools/build.js'); process.exit(1); }
  console.log('index.html matches src/');
} else {
  fs.writeFileSync(target, out);
  console.log('wrote index.html (' + out.length + ' chars)');
}
