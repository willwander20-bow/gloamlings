function learnset(id){const sp=SP[id];if(id==='backlink')return [[1,'wikilink'],[1,'dry'],[8,'headbutt'],[10,'xref'],[16,'shade'],[22,'graph']];const p=POOL[sp.t];return [[1,'nuzzle'],[1,p[0]],[4,p[1]],[7,'headbutt'],[9,p[2]],[14,p[3]],[20,p[4]]]}
function moveset(id,L){const l=learnset(id).filter(x=>x[0]<=L).map(x=>x[1]);return l.slice(-4)}
/* ---- levels: cap, stat growth, XP curve. Starting values; the simulator pass tunes them. ----
   Stats grow by the same factor every level (GROW10 per 10 levels), and battle damage also
   scales with the attacker's growth (lvDmg), so an equal-level fight takes about the same number
   of hits at Lv 5 or Lv 150. A 10-level edge then multiplies attack, defence, HP and damage by
   GROW10 each: about GROW10^4 (2x with 1.19) in power at any level. */
const MAX_LV=155,GROW10=1.19,DMG_K=.35;
const lvGrow=L=>Math.pow(GROW10,(L-1)/10);
const lvDmg=L=>DMG_K*lvGrow(L);
function stat(id,L,k){const sp=SP[id];let v=STG[sp.s][k]*ARCH[sp.arch][k]*lvGrow(L)*(sp.boost||1);return Math.floor(k==='hp'?v+8:v)}
/* XP: a level takes winsPerLv(L) wins over a same-level foe.
   Bands: Lv 1-10 about 3 wins, 11-30 about 4.5, 31-60 about 7, 61-100 about 10.5, 101-155 about 15.
   Lv 1 to 25 is about 90 wins (was about 50); Lv 1 to 155 is about 1,580. */
const foeXp=L=>7*L+8;
const winsPerLv=L=>2.5+.1*L;
const xpNeed=L=>Math.round(winsPerLv(L)*foeXp(L));
