/* ============ food: tastes, feeding, markets, drops (2.0) ============ */
/* Data: FOOD, TASTE_FX, OLD_SNACK (data/foods.js) and TASTE (data/tastes.js).
   The Field Guide keeps what you've learned per species in S.tastes[species][food] = reaction. */
const foodRegions=()=>typeof REGIONS!=='undefined'?REGIONS:ZONES;
const foodRegionN=id=>{const r=foodRegions().find(z=>z.id===id);return r?r.n:FOOD_REGION_N[id]||id};
/* region order for grouping: the chain, then any food region not in it yet */
const foodRegionOrder=()=>[...new Set(foodRegions().map(z=>z.id).concat(Object.keys(FOOD_REGION_N)))];
function tasteOf(sp){return TASTE[sp]||{love:'reedComb',dislike:[],poison:null}}
function homeRegionOf(sp){const s=SP[sp];const r=s&&foodRegions().find(z=>z.sc===s.sc);return r?r.id:null}
function reactionOf(sp,k){const t=tasteOf(sp);if(t.love===k)return 'love';if(t.poison===k)return 'poison';if(t.dislike.includes(k))return 'dislike';
  if(FOOD[k]&&FOOD[k].r&&FOOD[k].r===(homeRegionOf(sp)||FOOD_HOME[SP[sp]&&SP[sp].sc]))return 'like';return 'neutral'}
/* school -> region id, for when REGIONS isn't in data yet (the approved page's chain) */
const FOOD_HOME={wild:'reed',ancestral:'cinder',hollow:'gloam',chaos:'ridge',order:'tallyholm',rune:'inkfells',dream:'lullmere',blood:'heartmoor',void:'nullreach',light:'candlecoast',shadow:'veilwood'};
const tasteBook=()=>S.tastes||(S.tastes={});
const knownTaste=(sp,k)=>(tasteBook()[sp]||{})[k]||null;
function learnTaste(sp,k,r){const b=tasteBook();(b[sp]=b[sp]||{})[k]=r;
  if(r==='love')for(const c of S.crea)if(c.sp===sp)c.favKnown=true}
const tasteChip=r=>r?`<span class="chip taste ${r}">${TASTE_FX[r].i} ${TASTE_FX[r].lbl}</span>`:'';
/* feeds one creature from the pantry; returns its line, or null if it was not hungry */
function feedOne(c,k){const f=FOOD[k];if(!f||c.belly>=96||!(S.inv[k]>0))return null;
  S.inv[k]--;evoCared(c);c.fav=tasteOf(c.sp).love;const r=reactionOf(c.sp,k),x=TASTE_FX[r];
  const dn=(v,amt)=>Math.max(Math.min(x.floor,v),v+amt);/* a bad meal stops at the floor, never lifts a value under it */
  c.belly=Math.min(100,c.belly+(x.belly!=null?x.belly:f.belly));
  if(x.joy<0)c.joy=dn(c.joy,x.joy);else c.joy=Math.min(100,c.joy+f.joy+x.joy);/* disliked food gives none of its own joy */
  if(x.energy)c.energy=dn(c.energy,x.energy);
  c.bond=clamp(c.bond+x.bond,0,100);learnTaste(c.sp,k,r);S.stats.fed++;
  return pick(FEED_LINE[r])}
const FEED_LINE={
 love:['That is its favourite. It looks personally vindicated.','Its favourite. It ate the crumbs, then the plate, then looked at you.'],
 like:['A taste of home. It approves.','Right at home with that one.'],
 neutral:['Nom.','Eaten. No review given.'],
 dislike:['It ate it, but it wants you to know it ate it under protest.','A full belly and a long look. Not that one again.'],
 poison:['That did not agree with it. At all. It needs a lie down.','It went a funny colour. Noted: never that again.']
};
/* pantry foods grouped for a sheet: staples, then each region in chain order */
function foodGroups(keys){const g=[],st=keys.filter(k=>!FOOD[k].r);if(st.length)g.push(['Staples',st]);
  for(const id of foodRegionOrder()){const ks=keys.filter(k=>FOOD[k].r===id);if(ks.length)g.push([foodRegionN(id),ks])}return g}
const foodGroupHtml=(keys,row)=>foodGroups(keys).map(([h,ks])=>`<div class="fgh">${esc(h)}</div>${ks.map(row).join('')}`).join('');
/* a region's market: its REGIONS `market` list if filled in, else every food grown there */
function marketOf(id){const r=foodRegions().find(z=>z.id===id);return r&&Array.isArray(r.market)&&r.market.length?r.market.filter(k=>FOOD[k]):Object.keys(FOOD).filter(k=>FOOD[k].r===id)}
function regionOpenById(id){const R=foodRegions(),i=R.findIndex(z=>z.id===id);return i===0||(i>0&&!R[i].locked&&!!S.cleared[R[i-1].id])}
/* one of the region's foods after a won wild fight, hearty more often; returns a line for the victory card */
function foodDrop(z){if(!z||Math.random()>=FOOD_DROP)return '';const ks=marketOf(z.id);if(!ks.length)return '';
  const k=Math.random()<.65?(ks.find(x=>FOOD[x].k==='hearty')||ks[0]):pick(ks);S.inv[k]=(S.inv[k]||0)+1;return `Found some local produce: ${FOOD[k].i} ${FOOD[k].n}.`}
/* Field Guide: what you've learned about a species' tastes */
function tasteNote(sp){const b=tasteBook()[sp]||{},ks=Object.keys(b).filter(k=>FOOD[k]);
  if(!ks.length)return '<p class="center muted" style="font-size:13px">Tastes: nothing learned yet. Feed one and find out.</p>';
  const order=['love','like','neutral','dislike','poison'];ks.sort((a,c)=>order.indexOf(b[a])-order.indexOf(b[c]));
  return `<div class="center" style="font-size:13px;display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:6px 0">${ks.map(k=>`<span class="chip taste ${b[k]}">${FOOD[k].i} ${FOOD[k].n}: ${TASTE_FX[b[k]].lbl}</span>`).join('')}</div>`}
/* Old saves: snacks convert to the nearest school food, and every creature takes its species' favourite.
   No version bump: it only rewrites keys that are no longer foods, so it composes with any migrate step.
   A creature that had found its old favourite keeps favKnown (Light evolution progress), and the guide learns the new one. */
function foodMigrate(s){if(!s||typeof s!=='object')return s;const inv=s.inv||(s.inv={});
  for(const o in OLD_SNACK)if(inv[o]){inv[OLD_SNACK[o]]=(inv[OLD_SNACK[o]]||0)+inv[o];delete inv[o]}else if(o in inv)delete inv[o];
  const book=s.tastes||(s.tastes={});
  for(const c of s.crea||[]){if(!c||!SP[c.sp])continue;const love=tasteOf(c.sp).love;
    if(c.fav!==love){c.fav=love;if(c.favKnown)(book[c.sp]=book[c.sp]||{})[love]='love'}
    else if(c.favKnown&&!(book[c.sp]||{})[love])(book[c.sp]=book[c.sp]||{})[love]='love';
    if((book[c.sp]||{})[love]==='love')c.favKnown=true}
  return s}
