// Runs one battle headless with the game's own engine (takeTurn, doMove, statuses, foe AI).
// The round loop mirrors round() and endRound() in src/js/battle.js minus the UI: move order by priority
// then speed, each fighter takes its turn, a faint ends the round early, otherwise guards drop and
// statuses tick (side A first). If battle.js changes its round order, change it here too.
'use strict';
const DMG = require('./dmg');

// How side A picks its move. 'ai' is the game's foe AI (so both sides play alike); 'greedy' picks the
// highest expected damage, a stand-in for a player who only attacks.
const POLICY = {
  ai: (G, a, d) => G.pickFoeMove(a, d),
  greedy: (G, a, d) => {
    let best = null, bv = -1;
    for (const k of a.moves) { const v = DMG.expected(G, k, a, d); if (v > bv) { bv = v; best = k; } }
    return bv > 0 ? best : G.pickFoeMove(a, d);
  },
};

// A fighter from a spec {sp, lv}. Uses mkB's foe path (best four moves, mood 1), then marks side A as the player.
function fighter(G, spec, isA) {
  const b = G.mkB({ sp: spec.sp, lv: spec.lv, bred: spec.bred, edge: isA ? undefined : spec.edge }, false);
  b.isP = isA;
  if (spec.tr) { b.tr = spec.tr; if (spec.tr.spd) b.spd = Math.round(b.spd * spec.tr.spd); if (spec.tr.slow) b.spd = Math.max(1, Math.round(b.spd * spec.tr.slow)); }
  if (spec.moves) b.moves = spec.moves.slice();
  // Battle stakes: a party member can start hurt (hpf = share of max HP carried from the last fight)
  if (isA && spec.hpf != null) b.hp = Math.max(1, Math.round(b.maxHp * spec.hpf));
  return b;
}

const alive = side => side.findIndex(b => !b.fainted && b.hp > 0);

// A and B are arrays of specs. Returns {win:'A'|'B'|'draw', rounds, hits:[{mv, alv, dlv, share, room, crit, byA, asp, dsp}]; room is the target's HP share before the hit}.
async function fight(G, A, B, { policy = 'ai', maxRounds = 80, item = null, itemCap = 3, saves = 0 } = {}) {
  let itemsLeft = item ? (G.ITEMS[item].st ? 1 : itemCap) : 0;
  const party = A.map(s => fighter(G, s, true)), foes = B.map(s => fighter(G, s, false));
  const st = { party, foes, pi: 0, fi: 0, busy: true, over: false, kind: 'sim', zone: { boss: { n: 'Sim' } }, xpGain: {}, seenFoes: {} };
  G.setB(st);
  const pickA = POLICY[policy] || POLICY.ai;
  const hits = [];
  let rounds = 0;
  // each party member's HP share at the end (0 = fainted), for carried-HP runs
  const hpLeft = () => party.map(b => b.fainted || b.hp <= 0 ? 0 : b.hp / b.maxHp);
  // A faint: clear statuses, bring in the next fighter. Returns the winner when a side runs out.
  const down = () => {
    for (const [side, key, winner] of [[party, 'pi', 'B'], [foes, 'fi', 'A']]) {
      const b = side[st[key]];
      if (b.hp > 0) continue;
      if (saves > 0 && side === party) { saves--; b.hp = Math.max(1, Math.round(b.maxHp * .25)); b.sts = []; continue; }
      b.fainted = true; b.sts = [];
      const nx = alive(side);
      if (nx < 0) return winner;
      st[key] = nx;
    }
    return null;
  };
  while (rounds < maxRounds) {
    rounds++;
    const p = G.cur(), f = G.foe();
    // Side A uses `item` when it would do something: a battle item at the first chance (one a fight, free), a healing item under half HP (costs the turn)
    const it = itemsLeft ? G.ITEMS[item] : null, tg = it && it.foe ? f : p;
    const use = it && (it.st ? G.stWould(tg, it.st) === 'ok' && !G.stHas(tg, it.st) : p.hp < p.maxHp * .5);
    if (use) { itemsLeft--; if (it.st) await G.stApply(tg, it.st); else p.hp = Math.min(p.maxHp, p.hp + Math.round(p.maxHp * (it.heal || 0))); }
    const pm = pickA(G, p, f), fm = G.pickFoeMove(f, p);
    const pPri = G.MV[pm].pri || 0, fPri = G.MV[fm].pri || 0;
    const ps = p.spd * p.mood * G.stMul(p, 'spd'), fs = f.spd * G.stMul(f, 'spd');
    const pFirst = pPri !== fPri ? pPri > fPri : (ps >= fs ? G.random() < .9 || ps > fs : false);
    const seq = pFirst ? [[p, f, pm], [f, p, fm]] : [[f, p, fm], [p, f, pm]];
    let ended = false;
    for (const [a, d, mk] of seq) {
      if (use && a === p && !it.st) continue;
      if (a.hp <= 0 || a.fainted) continue;
      if (a !== G.cur() && a !== G.foe()) continue;
      const before = d.hp;
      G.clearDmg();
      await G.takeTurn(a, d, mk);
      const ld = G.lastDmg();
      const dmg = before - d.hp;
      if (dmg > 0) hits.push({ mv: a.last, alv: a.lv, dlv: d.lv, share: dmg / d.maxHp, room: before / d.maxHp, crit: !!(ld && ld.crit), byA: a.isP, asp: a.sp, dsp: d.sp });
      if (G.foe().hp <= 0 || G.cur().hp <= 0) { const w = down(); if (w) return { win: w, rounds, hits, left: hpLeft(), saves }; ended = true; break; }
    }
    if (ended) continue;
    G.cur().guard = false; G.foe().guard = false;
    for (const b of party) if (b !== G.cur()) G.stBenchTick(b);
    await G.stTick(G.cur());
    if (G.cur().hp <= 0) { const w = down(); if (w) return { win: w, rounds, hits, left: hpLeft(), saves }; continue; }
    await G.stTick(G.foe());
    if (G.foe().hp <= 0) { const w = down(); if (w) return { win: w, rounds, hits, left: hpLeft(), saves }; continue; }
    await G.traitRound(G.foe());
  }
  return { win: 'draw', rounds, hits, left: hpLeft(), saves };
}

module.exports = { fight, fighter, POLICY };
