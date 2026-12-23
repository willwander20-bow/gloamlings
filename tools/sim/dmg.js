// Damage for one hit with the random parts pinned, for the analytic tables (move audit, greedy policy, the
// "Lv 2 beat my Lv 7" check). Live fights don't use this: they run the game's own doMove.
// It calls the game's pure dmgCalc (src/js/battle.js) with an rng that returns fixed values, in the order
// dmgCalc draws them: swing position (swingy moves only), damage roll, crit check.
'use strict';
const ROLL = { lo: .88, mid: 1, hi: 1.12 };

// One hit. roll: a number in .88 to 1.12, or 'lo' | 'mid' | 'hi'. sw: the swing multiplier for a swingy move
// (defaults to the middle of its range); ignored for other moves.
function hit(G, mk, a, d, { roll = 'mid', crit = false, sw } = {}) {
  const m = G.MV[mk];
  if (!m || !m.p) return 0;
  const r = typeof roll === 'number' ? roll : ROLL[roll];
  const seq = [];
  if (m.sw) { const v = sw ?? (m.sw[0] + m.sw[1]) / 2; seq.push(Math.min(.999999, Math.max(0, (v - m.sw[0]) / (m.sw[1] - m.sw[0])))); }
  seq.push(Math.min(.999999, (r - .88) / .24), crit ? 0 : .999999);
  let i = 0;
  return G.dmgCalc(m, a, d, () => seq[Math.min(i++, seq.length - 1)]).dmg;
}

// Expected damage of a move this turn: accuracy times the mean roll, crit chance included, swingy at its mean.
function expected(G, mk, a, d) {
  const m = G.MV[mk];
  if (!m || !m.p) return 0;
  const acc = Math.min(1, m.a / 100 * G.stMul(a, 'acc'));
  return acc * (hit(G, mk, a, d) * .94 + hit(G, mk, a, d, { crit: true }) * .06);
}

module.exports = { hit, expected, ROLL };
