#!/usr/bin/env node
// Headless checks for the region shops: node tools/shop-check.js
// Over 200 days, at every point of the chain: the basics never run out, stock stays in range, nothing is sold that shouldn't be,
// buying counts down and resets the next day. Exits 1 on any failure.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const SRC = path.join(__dirname, '..', 'src');
const man = JSON.parse(fs.readFileSync(path.join(SRC, 'manifest.json'), 'utf8'));
const el = () => ({ style: {}, classList: { add() {}, remove() {} }, addEventListener() {}, setAttribute() {}, appendChild() {} });
const ctx = { console, setTimeout() {}, setInterval() {}, clearTimeout() {}, navigator: {}, location: {}, history: {}, localStorage: { getItem: () => null, setItem() {} },
  document: Object.assign(el(), { querySelector: () => null, querySelectorAll: () => [], getElementById: el, createElement: el, documentElement: el(), body: el() }) };
ctx.window = Object.assign(ctx, { addEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {} }) });
vm.createContext(ctx);
const G = vm.runInContext(man.script.filter(f => f !== 'js/boot.js').map(f => fs.readFileSync(path.join(SRC, f), 'utf8')).join('\n').replace('const shopDay=()=>todayKey();', 'let DAY="";const shopDay=()=>DAY;') +
  '\n;({FOOD,ITEMS,STATUS,SHOPS,STOCK,ZONES,shopStock,shopBuy,ROOM,roomBuy,roomCap,denFull,packFull,packFind,packCount,roomNext,denFullMsg,shopIds,goods,goodsPrice,localItem,setDay:d=>{DAY=d},setS:x=>{S=x},getS:()=>S})', ctx);
const fails = [], ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails.push(m); };
const ids = G.ZONES.map(z => z.id), day = i => new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10);
const save = open => ({ glints: 1e6, inv: {}, crea: [{ lv: 40 }], cleared: Object.fromEntries(ids.slice(0, open - 1).map(k => [k, 1])) });

for (const id of ids) { const k = G.localItem(id); ok(G.SHOPS[id] && G.SHOPS[id].say.length > 0 && k && G.STATUS[G.ITEMS[k].st], `${id}: has a shop, a keeper's line and a battle item with a real status`); }
const bad = new Set(), looks = {};
let rows = 0, missing = 0, shops = 0;
for (let open = 1; open <= ids.length; open++) {
  G.setS(save(open));
  for (let d = 0; d < 200; d++) {
    G.setDay(day(d));
    if (G.shopIds().length !== open) bad.add('open regions and open shops differ');
    for (const id of G.shopIds()) {
      const s = G.shopStock(id), own = [...s.market, ...s.staples, ...s.pharmacy], all = [...own, ...s.special]; shops++; missing += s.out.length;
      for (const x of all) { rows++; if (!G.goods(x.k) || !(x.price > 0)) bad.add('unknown good or no price: ' + x.k); if (x.left !== null && !(x.left >= 1)) bad.add('starts the day empty: ' + x.k); }
      for (const k of G.STOCK.always) if (!own.some(x => x.k === k && x.left === null)) bad.add(`${k} can run out at ${id}`);
      if (new Set(all.map(x => x.k)).size !== all.length) bad.add('the same thing on two shelves at ' + id);
      if (s.market.length + s.out.length !== 4 || s.out.length > 1) bad.add('market shelf is not the region\'s four goods at ' + id);
      if (s.special.length !== (open === 1 ? 2 : G.STOCK.specials)) bad.add(`wrong number of specials at ${id} with ${open} open: ${s.special.length}`);
      for (const x of s.special) { if (x.from === id) bad.add('special from its own region'); if (ids.indexOf(x.from) > open) bad.add('special from too far ahead'); if (x.price !== Math.ceil(G.goodsPrice(x.k) * (1 + G.STOCK.ship))) bad.add('shipping price'); }
      if (open === ids.length) (looks[id] = looks[id] || new Set()).add(JSON.stringify(all.map(x => [x.k, x.left])));
    }
  }
}
ok(!bad.size, `${shops} shop days, ${rows} rows: ${[...bad].join('; ') || 'basics always in, stock and prices right'}`);
ok(missing / shops > .35 && missing / shops < .65, `something is not in on ${Math.round(missing / shops * 100)}% of days`);
ok(Object.values(looks).every(s => s.size > 190), 'a shop almost never repeats a day');

G.setS(save(4)); G.setDay('2026-05-01');
let n = 0; const first = G.shopStock('reed').pharmacy.find(x => x.k === 'tonic').left;
while (G.shopBuy('reed', 'tonic')) n++;
ok(n === first && G.getS().inv.tonic === n, `bought all ${n} Hearth Tonics, then no more`);
ok(G.shopStock('cinder').pharmacy.find(x => x.k === 'tonic').left > 0, 'the next shop still has its own');
let salves = 0; for (let i = 0; i < 100; i++, G.getS().inv = { tonic: n }) salves += G.shopBuy('reed', 'salve');
ok(salves === 100, 'a hundred Fen Salves in one day');
ok(ids.every(id => { const s = G.shopStock(id); return ![...s.market, ...s.staples, ...s.pharmacy, ...s.special].some(x => x.k === 'gilded') && !G.shopBuy(id, 'gilded') && !G.shopBuy(id, 'gilded', true); }), 'no shop shows or sells the Gilded Charm');
const sp = G.shopStock('reed').special[0]; ok(G.shopBuy('reed', sp.k, true) && G.shopStock('reed').special.find(x => x.k === sp.k).left === sp.left - 1, 'a special counts down');
G.setS(JSON.parse(JSON.stringify(G.getS()))); ok(!G.shopBuy('reed', 'tonic'), 'still sold out after saving and loading');
G.setDay('2026-05-02'); ok(G.shopBuy('reed', 'tonic'), 'back the next day');
G.getS().glints = 14; ok(!G.shopBuy('reed', 'dab') && G.getS().glints === 14, 'no buying without the glints');
// room in the Den and the Pack
G.setS(save(1)); const R = G.getS();
ok(ids.length === G.ROOM.den.add.length && ['den', 'pack'].every(w => G.ROOM[w].price.length === ids.length && G.ROOM[w].price.every((p, i, a) => !i || p > a[i - 1])), 'one Den and one Pack expansion per region, each dearer than the last');
ok(G.roomCap('den') === 10 && G.roomCap('pack') === 40, 'the Den starts at 10 and the Pack at 40');
R.crea = Array(9).fill({ lv: 1 }); ok(!G.denFull(), 'nine fit'); R.crea = Array(24).fill({ lv: 1 }); ok(G.denFull(), 'ten is full, and so is an older save with more');
R.glints = 399; ok(!G.roomBuy('den', ids[0]) && R.glints === 399, 'no expansion without the glints'); R.glints = 1e6;
ok(!G.roomBuy('den', ids[1]), 'not from a shop that is still closed'); ok(G.roomBuy('den', ids[0]) && G.roomCap('den') === 20 && R.glints === 1e6 - 400 && !G.roomBuy('den', ids[0]), 'one from each shop, once');
ok(G.roomNext('den') === ids[1] && G.denFullMsg().includes('will sell'), 'a full Den says where the next one is');
R.inv = { berry: 39, gilded: 5 }; ok(!G.packFull(), 'Gilded Charms take no room'); G.packFind('salve', 'x'); ok(R.inv.salve === 1 && G.packFull(), 'the fortieth item fits');
G.packFind('salve', 'x'); const gl = R.glints; ok(R.inv.salve === 1 && !G.shopBuy(ids[0], 'berry') && R.glints === gl, 'a full Pack takes no more finds and buys nothing'); R.bed = false; ok(G.shopBuy(ids[0], 'bed'), 'but the bed is not kept in it');
G.setS(save(ids.length)); for (const id of ids) { G.roomBuy('den', id); G.roomBuy('pack', id); } ok(G.roomCap('den') === 120 && G.roomCap('pack') === 200, 'all eleven: 120 in the Den, 200 in the Pack');
console.log(fails.length ? `${fails.length} failed` : 'all shop checks passed'); process.exit(fails.length ? 1 : 0);
