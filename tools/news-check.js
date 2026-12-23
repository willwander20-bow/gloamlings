#!/usr/bin/env node
// Headless checks for the update notice (src/data/news.js, src/js/news.js): node tools/news-check.js. Exits 1 on any failure.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const VERSION = /^const VERSION='([^']+)'/m.exec(read('src/js/screens/guide.js'))[1];
const G = vm.runInNewContext(`let S={};const VERSION='${VERSION}';` + read('src/data/news.js') + read('src/js/news.js') +
  ';({NEWS,NEWS_BASE,verCmp,setS:x=>{S=x},newsDue,newsSeen})', {});
const fails = [], ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails.push(m); };
const { NEWS, verCmp } = G, log = [...read('CHANGELOG.md').matchAll(/^## (\S+)/gm)].map(m => m[1]);

ok(log[0] === VERSION, `the newest version in CHANGELOG.md is the one players see (${VERSION})`);
ok(NEWS.every((n, i) => !i || verCmp(NEWS[i - 1].v, n.v) > 0), 'news is newest first');
ok(NEWS.every(n => log.includes(n.v) && verCmp(n.v, G.NEWS_BASE) > 0 && verCmp(n.v, VERSION) <= 0), 'every scroll belongs to a released version in CHANGELOG.md');
const line = x => typeof x === 'string' && x.trim().length > 0;
ok(NEWS.every(n => line(n.hi) && n.hi.length < 170), 'Silas opens with something short');
ok(NEWS.every(n => n.list.length && n.list.every(x => line(x) || Array.isArray(x) && x.length === 2 && x.every(line))), 'every scroll has something on it');

const due = s => { G.setS(s); return G.newsDue().length; };
ok(due({}) === NEWS.length, 'a save from 2.0, which has no record, is shown the news');
const s = {}; G.setS(s); G.newsSeen();
ok(s.news === VERSION && due(s) === 0, 'once shown, or in a game started on this version, it is not shown again');
ok(due({ news: '99.0' }) === 0, 'a save from a newer version is not shown old news');
G.setS(Object.assign(s, { news: '99.0' })); G.newsSeen(); ok(s.news === '99.0', 'and its record never goes backwards');
ok(verCmp('2.0.10', '2.0.9') > 0 && verCmp('2.1', '2.0.9') > 0 && verCmp('2.0', '2.0.0') === 0, 'versions compare as numbers');
if (NEWS[0].v !== VERSION) console.log(`NOTE ${VERSION} has no news, so returning players will not be told about it`);
if (fails.length) { console.error(fails.length + ' failed'); process.exit(1); }
