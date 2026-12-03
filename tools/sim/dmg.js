// Damage for one hit with the random parts pinned, for the analytic tables (move audit, greedy policy, the
// "Lv 2 beat my Lv 7" check). Live fights never use this: they run the game's own doMove.
//
// TEMPORARY: until the engine follow-up (A1) merges, the game has no pure damage function, so this is a
// local copy of the damage line in src/js/battle.js doMove. Once A1 exports one, `hit` calls it instead and
// LOCAL_COPY can be deleted. Keep the multipliers in step with battle.js until then:
//   p * atk/def * .55 * lvDmg(a.lv) * stab(1.25) * moveEff * mood * roll(.88-1.12) * crit(1.5) * guard(.4)
'use strict';
const ROLL = { lo: .88, mid: 1, hi: 1.12 };

function LOCAL_COPY(G, m, a, d, roll, crit) {
  const e = G.moveEff(m, a, d), stab = m.t === a.t ? 1.25 : 1;
  const am = Math.pow(1.22, a.st.atk) * G.stMul(a, 'atk'), dm = Math.pow(1.22, d.st.def) * G.stMul(d, 'def');
  let dmg = m.p * (a.atk * am) / (d.def * dm) * .55 * G.lvDmg(a.lv) * stab * e * a.mood * roll;
  if (crit) dmg *= 1.5;
  if (d.guard) dmg *= .4;
  return Math.max(1, Math.round(dmg));
}

// One hit. roll: a number, or 'lo' | 'mid' | 'hi'. Swingy power (sw) is applied as a power multiplier if given.
function hit(G, mk, a, d, { roll = 'mid', crit = false, sw = 1 } = {}) {
  const m0 = G.MV[mk];
  if (!m0 || !m0.p) return 0;
  const m = sw === 1 ? m0 : Object.assign({}, m0, { p: m0.p * sw });
  const r = typeof roll === 'number' ? roll : ROLL[roll];
  return LOCAL_COPY(G, m, a, d, r, crit);
}

// Expected damage of a move this turn: accuracy times the mean roll, crit chance included, swingy at its mean.
function expected(G, mk, a, d) {
  const m = G.MV[mk];
  if (!m || !m.p) return 0;
  const sw = m.sw ? (m.sw[0] + m.sw[1]) / 2 : 1;
  const acc = Math.min(1, m.a / 100 * G.stMul(a, 'acc'));
  return acc * (hit(G, mk, a, d, { sw }) * .94 + hit(G, mk, a, d, { sw, crit: true }) * .06);
}

module.exports = { hit, expected, ROLL };
