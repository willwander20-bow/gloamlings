/* ============ traits: extra rules a fighter carries through one fight ============
   b.tr holds numbers and nothing else: an old one's trait (TRAITS), or everything picked up on the Night Road (roadTraits in js/road.js).
   A fighter without b.tr fights exactly as it always has. No DOM here apart from the fight's own say() and HUD, so the simulator runs it too. */
const lateOpen=()=>REGIONS.filter(r=>r.sc&&S.cleared&&S.cleared[r.id]).length>=LATE.pieces;
/* what a's and d's traits do to the damage of move mk (m) */
function traitMul(a,d,m,mk){const t=a.tr,u=d.tr;let v=1;
  if(t){v*=t.out||1;if(t.own&&m.sc&&m.sc===a.sc)v*=t.own;if(t.first&&!a.struck)v*=t.first;if(t.low&&a.hp<a.maxHp/3)v*=t.low}
  if(u){v*=u.in||1;if(u.memory&&d.memo===mk)v*=u.memory}
  return v}
/* after a hit has landed: remembers it, and heals the one who dealt it. Returns the HP healed. */
function traitHit(a,d,mk,dmg){a.struck=true;const rep=d.memo===mk;d.memo=mk;d.rep=rep;
  if(!(a.tr&&a.tr.drain)||a.hp<=0)return 0;const h=Math.min(a.maxHp-a.hp,Math.max(1,Math.round(dmg*a.tr.drain)));if(h>0)a.hp+=h;return h}
/* end of round, for the fighter that is out and still up */
async function traitRound(b){const t=b.tr;if(!t||b.hp<=0)return;b.rounds=(b.rounds||0)+1;const go=()=>say((t.go||'').replace('{n}',b.name),900);
  if(t.rage&&!b.raged&&b.hp<=b.maxHp/2){b.raged=true;b.st.atk=Math.min(3,b.st.atk+t.rage);SFX.buff();paintHud();await go()}
  if(t.hide&&b.rounds%t.hide===0){b.guard=true;SFX.buff();paintHud();await go()}
  if(t.mend&&b.rounds%t.mend[0]===0&&b.hp<b.maxHp){const h=Math.min(b.maxHp-b.hp,Math.round(b.maxHp*t.mend[1]));b.hp+=h;SFX.buff();floatDmg(b.isP?'me':'foe','+'+h);paintHud();await go()}}
/* the species that turn up at level lv: past its first form, no longer than it stays in this one. Used by the Night Road. */
function grownAt(lv){return ORDER.filter(id=>{const sp=SP[id];if(sp.legend||sp.special||lv<wildFloor(id))return false;if(sp.evo)return sp.s>1?lv<(sp.evoLv||MAX_LV):lv<Math.min(30,sp.evoLv||30);return sp.s>1||lv<EVO_WILD_MIN[2]})}
