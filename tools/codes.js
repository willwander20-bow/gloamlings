#!/usr/bin/env node
// Makes promo codes. They go in codes.json, which the live game reads when someone enters a code (src/js/promo.js), so a new
// code works once codes.json is on main: no build, no new version. The repo is public and the file hides both the code and the
// gift, so never write a code in a commit message or pull request. Nothing here can list the codes again: keep your own list.
//   node tools/codes.js add "SNOW DAY" --glints 200 --item berry=5 --item charm=2 --until 2027-01-31 --note "Happy new year."
//   node tools/codes.js show "SNOW DAY"     what it gives
//   node tools/codes.js remove "SNOW DAY"   stops it working for anyone who has not used it
//   node tools/codes.js --check             tests the whole path (CI runs this)
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..'), FILE = path.join(ROOT, 'codes.json');
const D = require('./load-data');
const NOTE_MAX = 200;

// The game's own code, so a code made here is read exactly the way a player's phone will read it.
const CHARM = { n: 'charm' }, goods = k => Object.hasOwn(D.FOOD, k) && D.FOOD[k] || Object.hasOwn(D.ITEMS, k) && D.ITEMS[k] || (['charm', 'gilded'].includes(k) ? CHARM : undefined);
const ctx = vm.createContext({ crypto: globalThis.crypto, TextEncoder, TextDecoder, atob, goods, save() {}, fetch: async () => ({ ok: true, json: async () => ctx.LIST }) });
const P = vm.runInContext(fs.readFileSync(path.join(ROOT, 'src/js/promo.js'), 'utf8') + '\n;({promoNorm,promoKey,promoOpen,promoLook,promoGive,setS:s=>{globalThis.S=s}})', ctx);

const load = () => JSON.parse(fs.readFileSync(FILE, 'utf8'));
const store = l => fs.writeFileSync(FILE, JSON.stringify(l, null, 1) + '\n');
async function seal(code, gift) {
  const { id, key } = await P.promoKey(code), iv = crypto.getRandomValues(new Uint8Array(12));
  const box = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(JSON.stringify(gift)));
  return [id, Buffer.concat([iv, Buffer.from(box)]).toString('base64')];
}
// What is wrong with a gift, or ''.
function bad(code, r) {
  const whole = n => Number.isInteger(n) && n > 0;
  if (P.promoNorm(code).length < 6) return 'a code needs at least 6 letters or digits, or it is easy to guess';
  if (P.promoNorm(code).length > 32) return 'a code can have 32 letters and digits at most';
  if (!r.g && !Object.keys(r.inv).length) return 'the code gives nothing: add --glints or --item';
  if (r.g !== undefined && !whole(r.g)) return '--glints needs a whole number';
  for (const k in r.inv) { if (!goods(k)) return 'no such item: ' + k + '. Items: ' + ['charm', 'gilded', ...Object.keys(D.ITEMS), ...Object.keys(D.FOOD)].join(' '); if (!whole(r.inv[k])) return k + ' needs a whole number'; }
  if (r.until && !(/^\d{4}-\d\d-\d\d$/.test(r.until) && !isNaN(new Date(r.until)) && new Date(r.until).toISOString().startsWith(r.until))) return '--until needs a real date, as YYYY-MM-DD';
  if (r.note && r.note.length > NOTE_MAX) return 'the note can be ' + NOTE_MAX + ' characters at most';
  return '';
}
function parse(args) {
  const r = { inv: {} };
  for (let i = 0; i < args.length; i += 2) {
    const [k, v] = [args[i], args[i + 1]];
    if (v === undefined) throw new Error(k + ' needs a value');
    if (k === '--glints') r.g = Number(v);
    else if (k === '--item') { const [n, c = '1'] = v.split('='); r.inv[n] = Number(c); }
    else if (k === '--until') r.until = v;
    else if (k === '--note') r.note = v;
    else throw new Error('unknown option ' + k);
  }
  return r;
}

async function check() {
  const fails = [], ok = (c, m) => { if (!c) fails.push(m); };
  const live = load();
  ok(live.codes && typeof live.codes === 'object', 'codes.json needs a codes object');
  for (const [id, e] of Object.entries(live.codes || {})) ok(/^[0-9a-f]{32}$/.test(id) && typeof e === 'string' && Buffer.from(e, 'base64').length > 28, 'codes.json has an entry that is not from tools/codes.js: ' + id);
  const gift = { g: 200, inv: { berry: 5, charm: 2 }, note: 'Hello.' }, S = () => ({ glints: 50, inv: { berry: 1 } });
  const day = n => { const d = new Date(Date.now() + n * 864e5); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  ctx.LIST = { codes: Object.fromEntries([await seal('Snow Day 7', gift), await seal('OLDCODE', { g: 1, until: day(-1) }), await seal('LASTDAY', { g: 1, until: day(0) }), await seal('FUTURE', { inv: { notyet: 1 } }), await seal('FUTURE2', { g: 1, hat: 1 })]) };
  ok(!/snow|berry|Hello/i.test(JSON.stringify(ctx.LIST)), 'codes.json must not show a code or a gift');
  const s = S(); P.setS(s);
  const p = await P.promoLook(' snow-day 7 ');
  ok(p.r && p.r.g === 200, 'a code should work in any case, with spaces or dashes: ' + p.err);
  ok(p.r && P.promoGive(p.id, p.r) && s.glints === 250 && s.inv.berry === 6 && s.inv.charm === 2, 'the whole gift should arrive');
  ok(!P.promoGive(p.id, p.r) && s.glints === 250, 'a code should pay once');
  ok(/already used/.test((await P.promoLook('SNOWDAY7')).err), 'a used code should say so');
  ok(/did not work/.test((await P.promoLook('WRONG1')).err), 'an unknown code should say so');
  ok(/run out/.test((await P.promoLook('OLDCODE')).err), 'a code should stop after its last day');
  ok((await P.promoLook('LASTDAY')).r, 'a code should still work on its last day');
  ok(/newer version/.test((await P.promoLook('FUTURE')).err), 'a gift this version does not know should ask for an update');
  ok(/newer version/.test((await P.promoLook('FUTURE2')).err), 'a new kind of gift should ask for an update too');
  ok(/Type a code/.test((await P.promoLook(' - ')).err), 'an empty code should ask for one');
  const list = ctx.LIST; ctx.LIST = null;
  ok(/internet/.test((await P.promoLook('SNOWDAY7')).err), 'no list should ask for a connection');
  ctx.LIST = list;
  ok(bad('ABCDE', gift) && bad('ABCDEF', { inv: {} }) && bad('ABCDEF', { inv: { nope: 1 } }) && bad('ABCDEF', { inv: {}, g: 1, until: '2027-02-31' }) && bad('ABCDEF', { inv: {}, g: -5 }), 'bad gifts should be refused');
  ok(!bad('ABCDEF', { ...gift, until: '2027-02-28' }), 'a good gift should be accepted');
  if (fails.length) { console.log(fails.map(f => '✗ ' + f).join('\n')); process.exit(1); }
  console.log('codes: ' + Object.keys(live.codes).length + ' live, and finding, paying once, running out and bad gifts all pass.');
}

async function main([cmd, code, ...rest]) {
  if (cmd === '--check') return check();
  if (!['add', 'show', 'remove'].includes(cmd) || !code) throw new Error('usage: node tools/codes.js add|show|remove "CODE" [--glints n] [--item name=n] [--until YYYY-MM-DD] [--note text]');
  const list = load(), { id, key } = await P.promoKey(code), had = Object.hasOwn(list.codes, id);
  if (cmd === 'add') {
    const r = parse(rest), no = bad(code, r);
    if (no) throw new Error(no);
    if (had) throw new Error('that code already exists. Remove it first; players who used it still can not use it again.');
    list.codes[id] = (await seal(code, r))[1]; store(list); console.log('added:', JSON.stringify(r));
  } else if (!had) throw new Error('no such code');
  else if (cmd === 'show') console.log(JSON.stringify(await P.promoOpen(key, list.codes[id])));
  else { delete list.codes[id]; store(list); console.log('removed'); }
}
main(process.argv.slice(2)).catch(e => { console.error(e.message); process.exit(1); });
