/* ============ creature logic ============ */
const byId=id=>S.crea.find(c=>c.id===id);
const act=()=>byId(S.active);
function newCreature(sp,lv=1,extra={}){const c=Object.assign({id:uid(),sp,name:SP[sp].n,lv,xp:0,belly:80,joy:70,energy:90,bond:5,sleeping:false,born:Date.now(),fav:pick(['berry','stew','bun','snEmber','snMoss','snTide','snSpark','snDusk']),favKnown:false},extra);S.owned[sp]=1;S.seen[sp]=1;return c}
function tick(c,dt,isActive){const rate=isActive?1:.5,fl=isActive?0:35;
  if(c.sleeping){c.energy=Math.min(100,c.energy+(S.bed?36:24)*dt);c.belly=Math.max(fl,c.belly-2.5*dt*rate);c.joy=Math.max(fl,c.joy-1*dt*rate);if(c.energy>=100)c.sleeping=false}
  else{c.belly=Math.max(fl,c.belly-6*dt*rate);c.joy=Math.max(fl,c.joy-4*dt*rate);c.energy=Math.max(fl,c.energy-3*dt*rate)}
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
const xpNeed=L=>20+L*14;
function giveXp(c,amt){const out=[];if(c.lv>=30)return out;c.xp+=amt;while(c.lv<30&&c.xp>=xpNeed(c.lv)){c.xp-=xpNeed(c.lv);c.lv++;out.push('lv');const ml=learnset(c.sp).filter(x=>x[0]===c.lv).map(x=>MV[x[1]].n);if(ml.length)out.push('learn:'+ml.join(', '))}if(c.lv>=30)c.xp=0;return out}
function canEvolve(c){const sp=SP[c.sp];return !!(sp.evo&&c.lv>=EVO_LV[sp.s]&&c.bond>=EVO_BOND[sp.s]&&moodOf(c).label!=='Sulking')}
function evoHint(c){const sp=SP[c.sp];if(!sp.evo)return null;const need=[];if(c.lv<EVO_LV[sp.s])need.push('level '+EVO_LV[sp.s]);if(c.bond<EVO_BOND[sp.s])need.push('bond '+EVO_BOND[sp.s]);return need.length?'Evolves at '+need.join(' and '):'Ready, but it needs to be in a good mood'}
function checkMedals(){let n=0;for(const m of MEDALS){if(!S.medals[m.id]&&m.f(S)){S.medals[m.id]=Date.now();toast(m.i+' Medal: '+m.n);n++}}if(n)save()}

