/* ============ spawn engine (B3) ============ */
/* Who turns up in the wild, and at what level. Pure: everything comes in as arguments or from the data
   globals (SP, REGIONS, SPAWN_MIX, RARITY, SPAWN_TUNE, MAX_LV), nothing reads S or the clock.

   spawnOdds(region, {time, cleared}) -> [{id, sc, grp, p, lv:[lo,hi], gate}]   p sums to 1
   spawnWild(region, {time, cleared, rng}) -> {sp, lv}
   spawnEgg(region, {time, cleared, rng}) -> species id (first stage only)

   region: a region object or its id. time: a Date, an hour (0-23), or 'day' / 'night'.
   cleared: the save's cleared map ({regionId: 1}). rng: () => [0,1), defaults to Math.random.

   How the odds are built:
   1. Groups. The region's school gets SPAWN_MIX.dom (or the region's own mix), split over its creatures.
      Bordering regions' schools share .nb equally, every other school shares .far equally.
   2. Within a school, a creature's weight is RARITY[its rarity] x SPAWN_TUNE.stage[its stage].
   3. Evolution gate. An evolved form (stage 2 or 3) only spawns once the boss of the region whose band
      holds its evolution level is beaten, and then at that level or higher. Gating is wild only:
      owned creatures still evolve whenever they qualify.
   4. Time of day multiplies school weights (night: Shadow, Hollow, Dream; day: Light, Wild), and the
      region's own day/night list favours those creatures. Then everything is normalised.
   extra adds species to the region's own school group; ban removes species everywhere.
   Legendaries and specials never come from here: their roll stays in trials.js. */

/* Until the region model (B1) lands REGIONS, the approved continent page's numbers live here under
   another name. Once REGIONS exists this copy is ignored; delete it then. */
const SPAWN_LOCAL=[
 {id:'reed',sc:'wild',ord:1,lv:[2,10],nb:['cinder','gloam']},
 {id:'cinder',sc:'ancestral',ord:2,lv:[11,20],nb:['reed','gloam','ridge']},
 {id:'gloam',sc:'hollow',ord:3,lv:[21,32],nb:['reed','cinder','ridge','tallyholm','nullreach','candlecoast']},
 {id:'ridge',sc:'chaos',ord:4,lv:[33,45],nb:['cinder','gloam','tallyholm','inkfells','sealed'],mix:{dom:.45,nb:.35,far:.20}},
 {id:'tallyholm',sc:'order',ord:5,lv:[46,58],nb:['ridge','gloam','inkfells','lullmere']},
 {id:'inkfells',sc:'rune',ord:6,lv:[59,72],nb:['ridge','tallyholm'],mix:{dom:.45,nb:.35,far:.20}},
 {id:'lullmere',sc:'dream',ord:7,lv:[73,88],nb:['tallyholm','heartmoor','nullreach']},
 {id:'heartmoor',sc:'blood',ord:8,lv:[89,104],nb:['lullmere','nullreach']},
 {id:'nullreach',sc:'void',ord:9,lv:[105,120],nb:['lullmere','heartmoor','gloam','candlecoast','veilwood']},
 {id:'candlecoast',sc:'light',ord:10,lv:[121,135],nb:['gloam','nullreach','veilwood'],mix:{dom:.45,nb:.35,far:.20}},
 {id:'veilwood',sc:'shadow',ord:11,lv:[136,150],nb:['candlecoast','nullreach']},
 {id:'sealed',sc:null,ord:null,locked:true,lv:[151,155],nb:['ridge']}
];
const spRegions=()=>typeof REGIONS!=='undefined'?REGIONS:SPAWN_LOCAL;
/* A region with every field the engine reads. Fields on the object passed in win (so today's ZONES bands
   and day/night lists are used); missing ones come from the region model or the local copy. */
function spRegion(r){const id=typeof r==='string'?r:r.id,base=spRegions().find(x=>x.id===id)||{},o=typeof r==='string'?{}:r;
  const g=k=>o[k]!==undefined?o[k]:base[k];
  return {id,sc:g('sc')||null,lv:g('lv')||[1,1],nb:g('nb')||[],mix:g('mix')||null,extra:g('extra')||[],ban:g('ban')||[],day:g('day')||[],night:g('night')||[]}}
const spMix=r=>r.mix||(typeof SPAWN_MIX!=='undefined'?SPAWN_MIX:{dom:.55,nb:.30,far:.15});
const spRar=id=>{const R=typeof RARITY!=='undefined'?RARITY:{Common:60,Uncommon:28,Rare:10,'Very Rare':2};return R[SP[id].rar]||R[SPAWN_TUNE.rarDefault]||1};
function spNight(t){if(t==='night')return true;if(t==='day'||t==null)return false;const h=typeof t==='number'?t:t.getHours();return h>=17||h<5}
/* The level an evolved form needs before it can be wild: its earlier form's evoLv, or the stage minimum. */
function spEvoLv(id){const sp=SP[id];if(sp.s<2)return 0;for(const k in SP)if(SP[k].evo===id&&SP[k].evoLv)return SP[k].evoLv;return (typeof EVO_WILD_MIN!=='undefined'&&EVO_WILD_MIN[sp.s])||0}
/* The chain region whose band holds level L; its boss gates creatures that evolve at L. */
function spGateRegion(L){return L?spRegions().find(r=>r.ord&&!r.locked&&r.lv[0]<=L&&L<=r.lv[1])||null:null}
const spWildable=id=>SP[id]&&!SP[id].legend&&!SP[id].special;
function spawnOdds(region,o={}){const r=spRegion(region),cl=o.cleared||{},night=spNight(o.time),T=SPAWN_TUNE,mix=spMix(r),ban=new Set(r.ban);
  const schools=[...new Set(Object.keys(SP).filter(spWildable).map(id=>SP[id].sc))];
  const nbSc=[...new Set(r.nb.map(n=>(spRegions().find(x=>x.id===n)||{}).sc).filter(s=>s&&s!==r.sc))];
  const grpOf=s=>s===r.sc?'dom':nbSc.includes(s)?'nb':'far';
  const top=typeof MAX_LV!=='undefined'?MAX_LV:155,fav=new Set(night?r.night:r.day),tm=T.time[night?'night':'day']||{};
  /* eligible creatures, by school; extra joins the region's own school */
  const by={};
  const add=(id,sc,extra)=>{if(!spWildable(id)||ban.has(id))return;const e=spEvoLv(id),gr=spGateRegion(e);if(gr&&!cl[gr.id])return;
    const lo=Math.min(top,Math.max(r.lv[0],e)),hi=Math.min(top,Math.max(r.lv[1],e+T.gateSpread));
    (by[sc]=by[sc]||[]).push({id,sc:SP[id].sc,w:spRar(id)*(T.stage[SP[id].s]||1)*(fav.has(id)?T.favour:1),lv:[lo,hi],gate:gr?gr.id:null,extra})};
  for(const id of Object.keys(SP))add(id,SP[id].sc,false);
  for(const id of r.extra)if(SP[id]&&!(by[r.sc]||[]).some(x=>x.id===id)){add(id,r.sc||SP[id].sc,true)}
  /* group shares split evenly over the schools that have anyone eligible; an empty group's share drops out */
  const live=schools.concat(r.sc&&!schools.includes(r.sc)?[r.sc]:[]).filter(s=>by[s]&&by[s].length);
  const nIn=g=>live.filter(s=>grpOf(s)===g).length,out=[];
  for(const s of live){const g=grpOf(s),share=mix[g]/nIn(g)*(tm[s]||1),sum=by[s].reduce((a,x)=>a+x.w,0);
    for(const x of by[s])out.push({id:x.id,sc:x.sc,grp:x.extra?'extra':g,p:share*x.w/sum,lv:x.lv,gate:x.gate})}
  const tot=out.reduce((a,x)=>a+x.p,0)||1;out.forEach(x=>x.p/=tot);
  return out.sort((a,b)=>b.p-a.p)}
function spDraw(list,rng){let u=(rng||Math.random)(),last=null;for(const x of list){last=x;if((u-=x.p)<0)return x}return last}
const spRoll=(lo,hi,rng)=>lo+Math.floor((rng||Math.random)()*(hi-lo+1));
function spawnWild(region,o={}){const x=spDraw(spawnOdds(region,o),o.rng);if(!x)return null;return {sp:x.id,lv:spRoll(x.lv[0],x.lv[1],o.rng)}}
/* Eggs: first-stage creatures from the same odds, renormalised. Falls back to any first stage. */
function spawnEgg(region,o={}){let l=spawnOdds(region,o).filter(x=>SP[x.id].s===1);
  if(!l.length)l=Object.keys(SP).filter(id=>spWildable(id)&&SP[id].s===1).map(id=>({id,p:1}));
  const t=l.reduce((a,x)=>a+x.p,0);return spDraw(l.map(x=>({id:x.id,p:x.p/t})),o.rng).id}
