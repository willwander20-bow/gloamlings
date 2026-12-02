// Loads the game's data files in plain Node, so tools such as a battle simulator
// use the same numbers as the game. The data files are plain browser scripts
// (top-level const declarations), so they are evaluated together in one sandbox.
//   const D = require('./tools/load-data'); D.SP.smolt, D.MV.cinder, D.ZONES[0] ...
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const SRC = path.join(__dirname, '..', 'src');
const man = JSON.parse(fs.readFileSync(path.join(SRC, 'manifest.json'), 'utf8'));
const files = man.script.filter(f => f.startsWith('data/'));
const code = files.map(f => fs.readFileSync(path.join(SRC, f), 'utf8')).join('');
const names = [...code.matchAll(/^(?:const|let|var) ([A-Za-z_$][\w$]*)/gm)].map(m => m[1]);
module.exports = vm.runInNewContext(code + '\n;({' + names.join(',') + '})', {});
