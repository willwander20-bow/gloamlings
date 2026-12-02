/* ============ creature logic ============ */
const byId=id=>S.crea.find(c=>c.id===id);
const act=()=>byId(S.active);
function newCreature(sp,lv=1,extra={}){const c=Object.assign({id:uid(),sp,name:SP[sp].n,lv,xp:0,belly:80,joy:70,energy:90,bond:5,sleeping:false,born:Date.now(),fav:pick(['berry','stew','bun','snEmber','snMoss','snTide','snSpark','snDusk']),favKnown:false},extra);ensureMoves(c);S.owned[sp]=1;S.seen[sp]=1;return c}
/* learned: every move it knows; moves: the (up to) four it takes into battle. A save without them gets
   the moves its level would have taught, with its old automatic four equipped. */
function ensureMoves(c){const all=learnedBy(c.sp,c.lv);if(!Array.isArray(c.learned))c.learned=[];c.learned=c.learned.filter(k=>MV[k]);for(const k of all)if(!c.learned.includes(k))c.learned.push(k);
  if(!Array.isArray(c.moves))c.moves=bestFour(c.sp,c.lv);c.moves=[...new Set(c.moves)].filter(k=>c.learned.includes(k)).slice(0,4);if(!c.moves.length)c.moves=c.learned.slice(-4);return c}
/* a newly learned move: equipped at once if a slot is free, otherwise waits for the player (c.newMv) */
function learnMove(c,k){if(!MV[k]||c.learned.includes(k))return false;c.learned.push(k);if(c.moves.length<4)c.moves.push(k);else c.newMv=[...new Set((c.newMv||[]).concat(k))];return true}
/* Drain: party members (and a den creature visiting home) drain lighter than the old companion and stop at 20,
   so a workday leaves them hungry but never sulking; den creatures keep their slow rate and floor of 35. */
const DRAIN={party:{rate:.8,floor:20},den:{rate:.5,floor:35}};
function tick(c,dt){const d=S.party.includes(c.id)||c.id===S.active?DRAIN.party:DRAIN.den,rate=d.rate,fl=d.floor;
  const dn=(v,amt)=>Math.max(Math.min(fl,v),v-amt*dt*rate);/* drains toward the floor, never lifts a value already below it */
  if(c.sleeping){c.energy=Math.min(100,c.energy+(S.bed?36:24)*dt);c.belly=dn(c.belly,2.5);c.joy=dn(c.joy,1);if(c.energy>=100)c.sleeping=false}
  else{c.belly=dn(c.belly,6);c.joy=dn(c.joy,4);c.energy=dn(c.energy,3)}
  if(Math.min(c.belly,c.joy)<12)c.bond=Math.max(0,c.bond-.4*dt)}
function catchUp(){const now=Date.now();const dt=clamp((now-S.last)/3.6e6,0,72);if(dt>0.001){for(const c of S.crea){const was=c.sleeping;tick(c,dt,c.id===S.active)}}S.last=now}
function moodOf(c){const m=Math.min(c.belly,c.joy,c.energy);
  if(c.sleeping)return {k:'sleep',label:'Asleep',mult:1};
  if(m<15)return {k:'sad',label:'Sulking',mult:.8};
  if(c.belly<30)return {k:'sad',label:'Hungry',mult:.9};
  if(c.joy<30)return {k:'sad',label:'Bored',mult:.9};
  if(c.energy<25)return {k:'sad',label:'Drowsy',mult:.9};
  if(m>=70)return {k:'happy',label:'Radiant',mult:1.1};
  return {k:'ok',label:'Content',mult:1}}
function giveXp(c,amt){const out=[];ensureMoves(c);if(c.lv>=MAX_LV)return out;c.xp+=amt;while(c.lv<MAX_LV&&c.xp>=xpNeed(c.lv)){c.xp-=xpNeed(c.lv);c.lv++;out.push('lv');const ml=learnset(c.sp).filter(x=>x[0]===c.lv&&learnMove(c,x[1])).map(x=>mvName(x[1],c.sp));if(ml.length)out.push('learn:'+ml.join(', '))}if(c.lv>=MAX_LV)c.xp=0;return out}
function canEvolve(c){const sp=SP[c.sp];return !!(sp.evo&&c.lv>=EVO_LV[sp.s]&&c.bond>=EVO_BOND[sp.s]&&moodOf(c).label!=='Sulking')}
function evoHint(c){const sp=SP[c.sp];if(!sp.evo)return null;const need=[];if(c.lv<EVO_LV[sp.s])need.push('level '+EVO_LV[sp.s]);if(c.bond<EVO_BOND[sp.s])need.push('bond '+EVO_BOND[sp.s]);return need.length?'Evolves at '+need.join(' and '):'Ready, but it needs to be in a good mood'}
function checkMedals(){let n=0;for(const m of MEDALS){if(!S.medals[m.id]&&m.f(S)){S.medals[m.id]=Date.now();toast(m.i+' Medal: '+m.n);n++}}if(n)save()}

