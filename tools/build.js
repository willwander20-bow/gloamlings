#!/usr/bin/env node
// Builds the single-file index.html from src/, and stamps sw.js with a cache name derived from it.
// The game ships as one file because browsers block ES modules opened from file://,
// so the source is modular but the output is not. Usage:
//   node tools/build.js          write index.html and sw.js
//   node tools/build.js --check  fail if either is out of date with src/
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto'), vm = require('vm');
const ROOT = path.join(__dirname, '..'), SRC = path.join(ROOT, 'src');
// Normalise CRLF so a Windows checkout builds the same bytes as a Linux one.
const read = (f, dir = SRC) => fs.readFileSync(path.join(dir, f), 'utf8').replace(/\r\n/g, '\n');

// Fonts ship inside the page too, so the game looks the same offline: url(fonts/x.woff2) becomes a data URI.
const style = f => read(f).replace(/url\((fonts\/[\w-]+\.woff2)\)/g, (_, p) => 'url(data:font/woff2;base64,' + fs.readFileSync(path.join(SRC, p)).toString('base64') + ')');

function build() {
  const man = JSON.parse(read('manifest.json'));
  const tpl = read('index.template.html');
  for (const mark of ['/*@style*/\n', '/*@script*/\n']) {
    if (tpl.split(mark).length !== 2) throw new Error('template needs exactly one ' + mark.trim());
  }
  // All scripts share one scope, so a second top-level function with the same name silently replaces the first.
  const seen = {};
  for (const f of man.script) for (const [, n] of read(f).matchAll(/^(?:(?:async )?function\*?|const|let|var|class) ([\w$]+)/gm)) {
    if (seen[n]) throw new Error(n + ' is declared in both ' + seen[n] + ' and ' + f);
    seen[n] = f;
  }
  return tpl
    .replace('/*@style*/\n', () => style(man.style))
    .replace('/*@script*/\n', () => man.script.map(f => read(f)).join(''));
}

// The cache name changes whenever index.html does, so nobody has to bump it by hand.
function stampSw(html) {
  const id = 'gloamlings-' + crypto.createHash('sha1').update(html).digest('hex').slice(0, 8);
  const sw = read('sw.js', ROOT);
  if (!/var CACHE = '[^']*';/.test(sw)) throw new Error("sw.js needs a line: var CACHE = '...';");
  // A bad merge once left conflict markers in here, which stops the game working offline without any error on screen.
  try { new vm.Script(sw, { filename: 'sw.js' }); } catch (e) { throw new Error('sw.js does not parse (' + e.message + '). Fix it, then build again.'); }
  return sw.replace(/var CACHE = '[^']*';/, "var CACHE = '" + id + "';");
}

const out = build(), sw = stampSw(out);
const target = path.join(ROOT, 'index.html'), swTarget = path.join(ROOT, 'sw.js');
if (process.argv.includes('--check')) {
  const cur = f => fs.existsSync(f) ? fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n') : '';
  if (cur(target) !== out || cur(swTarget) !== sw) { console.error('index.html or sw.js is out of date: run node tools/build.js'); process.exit(1); }
  console.log('index.html and sw.js match src/');
} else {
  fs.writeFileSync(target, out);
  fs.writeFileSync(swTarget, sw);
  console.log('wrote index.html (' + out.length + ' chars) and sw.js');
}
