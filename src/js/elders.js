/* ============ Elders: huge old wild ones, from region 7 on ============ */
/* Numbers and traits are in data/late.js. S.elder counts the wanders since the last one. */
const elderHere=z=>!!z&&z.ord>=ELDER.from;
const pickW=(o,rng=Math.random)=>{const ks=Object.keys(o);let u=rng()*ks.reduce((a,k)=>a+o[k],0);for(const k of ks)if((u-=o[k])<0)return k;return ks[0]};
/* The fight for a Wander in region z when an Elder is due, or null. Called once per ordinary wander. */
function elderWild(z){if(!elderHere(z))return null;S.elder=(S.elder||0)+1;if(Math.random()>=ELDER.chance&&S.elder<ELDER.pity)return null;S.elder=0;return elderSpec(z)}
function elderSpec(z,kind){let l=spawnOdds(z,{time:new Date(),cleared:S.cleared}).filter(x=>SP[x.id].s>1);if(!l.length)return null;
  const t=l.reduce((a,x)=>a+x.p,0),x=spDraw(l.map(y=>Object.assign({},y,{p:y.p/t}))),k=kind||pick(Object.keys(TRAITS));
  return {elder:k,xpm:ELDER.xp,foes:[{sp:x.id,lv:Math.min(MAX_LV,clamp(Math.max(1,...S.party.map(byId).filter(Boolean).map(c=>c.lv)),z.lv[0],z.lv[1])+ELDER.lv),edge:ELDER.edge,tr:TRAITS[k]}]}}
/* its rare find, after a win: a line for the result screen */
function elderWon(){S.stats.elders=(S.stats.elders||0)+1;const k=pickW(ELDER.loot);S.inv[k]=(S.inv[k]||0)+1;return `The old one left something behind for you: ${packThing(k).n}.`}
