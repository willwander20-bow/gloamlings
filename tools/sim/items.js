#!/usr/bin/env node
// What each region's battle item does to boss fights: node tools/sim/items.js [--n 400] [--from 0 --to 11]
// A random party of three at the boss's top level fights every boss with no items, with three Fen Salves, and with one of
// each battle item that can be had by then (its region is open). Prints the party's win rate.
'use strict';
const load = require('./game'), { fight } = require('./fight');
const opt = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : +process.argv[i + 1]; };
const N = opt('n', 400), G = load({ seed: 1 });
const SPECIES = G.ORDER.filter(id => !G.SP[id].legend && id !== 'backlink');
const validAt = (id, L) => {
  const sp = G.SP[id]; if (L < G.wildFloor(id)) return false;
  if (sp.evo) return L < (sp.evoLv || G.MAX_LV);
  if (G.ORDER.some(k => G.SP[k].evo === id)) return true;
  const next = G.EVO_WILD_MIN[sp.s + 1]; return !next || L < next;
};
(async () => {
  const items = Object.keys(G.ITEMS).filter(k => G.ITEMS[k].local), at = k => G.ZONES.findIndex(z => z.id === G.ITEMS[k].r);
  console.log(['region', 'none', 'salve', ...items].map(x => x.padEnd(8)).join(' '));
  for (let i = opt('from', 0); i < opt('to', G.ZONES.length); i++) {
    const z = G.ZONES[i], boss = G.BOSSES[z.id].boss, top = Math.max(...boss.team.map(t => t[1])), P = SPECIES.filter(id => validAt(id, top)), row = [];
    for (const item of [null, 'salve', ...items]) {
      if (item && item !== 'salve' && at(item) > i) { row.push('-'); continue; }
      G.seed(i + 1); const r = load.rng(77 + i); let w = 0;
      for (let n = 0; n < N; n++) {
        const party = [0, 1, 2].map(() => ({ sp: P[Math.floor(r() * P.length)], lv: top }));
        w += (await fight(G, party, boss.team.map(([sp, lv]) => ({ sp, lv, edge: boss.edge || 1 })), { item })).win === 'A';
      }
      row.push(Math.round(w / N * 100) + '%');
    }
    console.log([z.id.slice(0, 8), ...row].map(x => x.padEnd(8)).join(' '));
  }
})();
