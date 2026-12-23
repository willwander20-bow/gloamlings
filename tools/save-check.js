// Headless checks for save safety and import: node tools/save-check.js
// A save that cannot be read must stay in storage untouched, an old save gets a backup copy
// before migration, and a pasted code with bad creatures is refused. Exits 1 on any failure.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const SRC = path.join(__dirname, '..', 'src');
const man = JSON.parse(fs.readFileSync(path.join(SRC, 'manifest.json'), 'utf8'));
const want = ['js/util.js', 'js/rules.js', 'js/evolution.js', 'js/food.js', 'js/save.js', 'js/save-codes.js'];
const files = man.script.filter(f => f.startsWith('data/') || want.includes(f));

const store = {}, toasts = [];
const ctx = {
  console, window: { addEventListener() {} }, document: { addEventListener() {}, createElement: () => ({ style: {}, querySelector: () => ({}) }), body: { appendChild() {} } },
  localStorage: { getItem: k => (k in store ? store[k] : null), setItem(k, v) { if (ctx.FULL) throw new Error('quota'); store[k] = String(v) }, removeItem: k => { delete store[k] } },
  toast: m => toasts.push(m), ensureMoves() {}, btoa: s => Buffer.from(s, 'binary').toString('base64'), atob: s => Buffer.from(s, 'base64').toString('binary'),
};
vm.createContext(ctx);
const G = vm.runInContext(files.map(f => fs.readFileSync(path.join(SRC, f), 'utf8')).join('\n') +
  '\n;({SP,SAVE_V,KEY,BAK,TAB,claimSave,unlock:()=>{SAVE_LOCKED=false},fresh,loadLocal,put,parseSaveCode,saveCode,setS:x=>{S=x},isLocked:()=>SAVE_LOCKED})', ctx);

const fails = [], ok = (c, m) => { if (!c) fails.push(m); };
const sp = Object.keys(G.SP)[0];
const good = () => Object.assign(G.fresh(), { onboard: true, crea: [{ id: 'a', sp, lv: 5, xp: 0, bond: 5 }], seen: { [sp]: 1 }, owned: { [sp]: 1 } });
const code = s => { G.setS(s); return G.saveCode() };

// import: a good code passes, bad creatures and oversized dens do not
ok(G.parseSaveCode(code(good())).save, 'a good save code should import');
ok(/newer version/.test(G.parseSaveCode(code(Object.assign(good(), { v: G.SAVE_V + 1 }))).err), 'a save from a newer version should say so');
const unknown = good(); unknown.crea[0].sp = 'nosuchcreature';
ok(G.parseSaveCode(code(unknown)).err, 'a creature with an unknown species should be refused');
const noLv = good(); noLv.crea[0].lv = 'x';
ok(G.parseSaveCode(code(noLv)).err, 'a creature with a non-numeric level should be refused');
const crowded = good(); crowded.crea = Array.from({ length: 121 }, (_, i) => ({ id: 'c' + i, sp, lv: 1 }));
ok(G.parseSaveCode(code(crowded)).err, 'more than 120 creatures should be refused');

const script = good(); script.inv.berry = '<img src=x onerror=alert(1)>';
ok(G.parseSaveCode(code(script)).err, 'an item count that is not a number should be refused');
const script2 = good(); script2.crea[0].id = '"><img src=x>';
ok(G.parseSaveCode(code(script2)).err, 'HTML outside a name should be refused');
const named = good(); named.crea[0].name = '<3 "Bun"';
ok(G.parseSaveCode(code(named)).save, 'a name may hold any characters');

// two copies open: the one opened last owns the save, the older one stops writing
store[G.TAB] = 'newer-copy'; store[G.KEY] = 'newer save';
G.setS(good()); G.put();
ok(store[G.KEY] === 'newer save' && G.isLocked(), 'an older open copy must not write over the newer save');
G.unlock(); G.claimSave(); G.put();
ok(store[G.KEY] !== 'newer save', 'the copy that claims the save can write');

// load: a damaged save stays in storage and nothing overwrites it
store[G.KEY] = '{"v":5,"crea":[';
ok(G.loadLocal() === null && G.isLocked(), 'a damaged save should lock writes');
G.setS(G.fresh()); G.put();
ok(store[G.KEY] === '{"v":5,"crea":[', 'put() must not overwrite a save that could not be read');

// load: an older save is copied to the backup key before it migrates, once
ctx.localStorage.removeItem(G.BAK);
const old = JSON.stringify(Object.assign(good(), { v: 3 }));
store[G.KEY] = old;
const lockedBefore = G.isLocked();
ok(G.loadLocal() && G.loadLocal().v === G.SAVE_V, 'a v3 save should migrate to the current version');
ok(store[G.BAK] === old, 'the raw v3 save should be copied to the backup key');
ok(lockedBefore, 'the lock set by the damaged save should still hold until reload');

// write failure: one warning a minute, not one per save
G.setS(good()); ctx.FULL = true; toasts.length = 0;
// the lock from above blocks writes, so use a fresh context state for this check
const ctx2 = vm.createContext(Object.assign({}, ctx, { localStorage: ctx.localStorage }));
const H = vm.runInContext(files.map(f => fs.readFileSync(path.join(SRC, f), 'utf8')).join('\n') + '\n;({put,setS:x=>{S=x},fresh})', ctx2);
ctx.localStorage.removeItem(G.TAB); H.setS(H.fresh()); H.put(); H.put();
ok(toasts.length === 1, 'a failed write should warn once, got ' + toasts.length);

if (fails.length) { console.log(fails.map(f => '✗ ' + f).join('\n')); process.exit(1); }
console.log('save-check: import validation, locked saves, one copy saving at a time, backup copy and write warning all pass.');
