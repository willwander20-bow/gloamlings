/* ============ regions (2.0 continent) ============
   Source of truth: the approved region design page (A2, approved 2026-12-02, sealed region above Stormcrown).
   Array order = chain order. Ids reed, cinder, gloam and ridge are the 1.x zone ids, so old `cleared` flags,
   the Stormcrown medal and the Backlink gift carry over with no mapping.
   Fields: id, n name, sc school (null = none), ord chain position (null = off-chain), locked, nb borders (symmetric),
   lv wild band (boss leads at lv[1]), subLv sub-boss lead levels (length = sub-boss count), legend {add,min},
   mix spawn-odds override (null = SPAWN_MIX), extra/ban hand tweaks for the spawn engine, day/night extras,
   d lore line, bg colours, market food ids (food rework fills), map (map ticket fills), kingdoms/landmarks (empty).
   Boss and sub-boss characters live in src/data/bosses/<id>.js (boss system ticket). Until that lands, the four
   1.x regions keep a transitional `boss` and `sp` pool so today's Trials screen and wild call site still work. */
const LV_CAP=155;
const SPAWN_MIX={dom:.55,nb:.30,far:.15};
const THIN_MIX={dom:.45,nb:.35,far:.20};             // schools with few creatures today: Chaos, Rune, Light
/* Spawn weights by rarity label. Legendaries carry rar:'Legendary', are not in this table and never roll as normal spawns. */
const RARITY={Common:60,Uncommon:28,Rare:10,'Very Rare':2};

const REGIONS=[
 {id:'reed',n:'Reedbank',sc:'wild',ord:1,locked:false,nb:['cinder','gloam'],lv:[2,10],subLv:[6],legend:{add:4,min:22},mix:null,extra:[],ban:[],
  day:['zipwing','sprig'],night:['gloamlet','hushling'],d:'Shallow water, cattails, mild opinions.',bg:['#7cc0b0','#2f6b58'],market:[],map:null,kingdoms:[],landmarks:[],
  sp:['sprig','drip','zipwing','smolt','gloamlet','hushling','noodlefin','pipsprout','zapbean','shellby'],
  boss:{n:'Old Mudge',team:[['sprig',10],['capling',9],['pipsprout',8]],glints:70}},
 {id:'cinder',n:'Cinder Flats',sc:'ancestral',ord:2,locked:false,nb:['reed','gloam','ridge'],lv:[11,20],subLv:[16],legend:{add:4,min:22},mix:null,extra:[],ban:[],
  day:['smolt','cinderfox'],night:['gloamlet','voltmoth'],d:'Warm ground. Do not lie down.',bg:['#e9a470','#8a4a35'],market:[],map:null,kingdoms:[],landmarks:[],
  sp:['smolt','cinderfox','gloamlet','zipwing','voltmoth','sprig','hushling','cindergourd','cinderbun','zapbean'],
  boss:{n:'Warden Kessel',team:[['smolt',20],['whittlin',19],['hoblet',18]],glints:140,gift:'backlink'}},
 {id:'gloam',n:'Gloam Marsh',sc:'hollow',ord:3,locked:false,nb:['reed','cinder','ridge','tallyholm','nullreach','candlecoast'],lv:[21,32],subLv:[25,28],legend:{add:4,min:22},mix:null,extra:[],ban:[],
  day:['mossback','brinefin'],night:['vesperling','murkowl'],d:'Mist, lanterns, one very old frog.',bg:['#6c60a8','#2a2655'],market:[],map:null,kingdoms:[],landmarks:[],
  sp:['gloamlet','vesperling','mossback','brinefin','voltmoth','cinderfox','murkowl','gloamgem','wickle','moonmoth'],
  boss:{n:'The Lantern Widow',team:[['gutterglim',32],['drip',31],['shivlet',30]],glints:240}},
 {id:'ridge',n:'Stormcrown Ridge',sc:'chaos',ord:4,locked:false,nb:['cinder','gloam','tallyholm','inkfells','sealed'],lv:[33,45],subLv:[37,41],legend:{add:4,min:22},mix:THIN_MIX,extra:[],ban:[],
  day:['zipwing','zapbean'],night:['voltmoth','cinderbun'],d:'Thin air, thick weather.',bg:['#8aa0c8','#3a4a6e'],market:[],map:null,kingdoms:[],landmarks:[],
  sp:['voltmoth','vesperling','cinderfox','mossback','brinefin','kilnhound','tidehollow','thunderveil','umbralisk','elderbramble','murkowl','duskwarden','sailfang','skybeak','geodrake'],
  boss:{n:'Thane Orrin',team:[['skybeak',45],['voltmoth',44],['cinderbun',43]],glints:500}},
 {id:'tallyholm',n:'Tallyholm',sc:'order',ord:5,locked:false,play:true,nb:['ridge','gloam','inkfells','lullmere'],lv:[46,58],subLv:[50,54],legend:{add:4,min:22},mix:null,extra:[],ban:[],
  day:['hushling','tocklet'],night:['murkowl','shellby'],d:'Hedges cut to the inch. Even the crows queue.',bg:['#8aa6d6','#34598d'],market:[],map:null,kingdoms:[],landmarks:[]},
 {id:'inkfells',n:'The Inkfells',sc:'rune',ord:6,locked:false,play:true,nb:['ridge','tallyholm'],lv:[59,72],subLv:[62,66,69],legend:{add:4,min:22},mix:THIN_MIX,extra:[],ban:[],
  day:['scrivlet','marginalia'],night:['signet','geodrake'],d:'Every stone is written on. Some of it is rude.',bg:['#9a8ad0','#4b348d'],market:[],map:null,kingdoms:[],landmarks:[]},
 {id:'lullmere',n:'Lullmere',sc:'dream',ord:7,locked:false,play:true,nb:['tallyholm','heartmoor','nullreach'],lv:[73,88],subLv:[77,81,84],legend:{add:4,min:22},mix:null,extra:[],ban:[],
  day:['lullamb','noodlefin'],night:['fibbit','gloamgem'],d:'A lake that is never quite where you left it.',bg:['#c29ad6','#77348d'],market:[],map:null,kingdoms:[],landmarks:[]},
 {id:'heartmoor',n:'Heartmoor',sc:'blood',ord:8,locked:false,play:true,nb:['lullmere','nullreach'],lv:[89,104],subLv:[93,97,100],legend:{add:4,min:22},mix:null,extra:[],ban:[],
  day:['lubdub','thrummox'],night:['swornet','tithewing'],d:'The ground has a pulse. Try not to count along.',bg:['#d68a80','#8d3c34'],market:[],map:null,kingdoms:[],landmarks:[]},
 {id:'nullreach',n:'The Nullreach',sc:'void',ord:9,locked:false,play:true,nb:['lullmere','heartmoor','gloam','candlecoast','veilwood'],lv:[105,120],subLv:[108,111,114,117],legend:{add:4,min:22},mix:null,extra:[],ban:[],
  day:['nought','lacuna'],night:['mawkin','blank'],d:'Nothing for miles, and it is listening.',bg:['#9a9ab4','#55556d'],market:[],map:null,kingdoms:[],landmarks:[]},
 {id:'candlecoast',n:'Candlecoast',sc:'light',ord:10,locked:false,play:true,nb:['gloam','nullreach','veilwood'],lv:[121,135],subLv:[124,127,129,132],legend:{add:4,min:22},mix:THIN_MIX,extra:[],ban:[],
  day:['prismit','candorel'],night:['wickle','moonmoth'],d:'The sun sets late here and will not apologise.',bg:['#e6d27a','#aa8d18'],market:[],map:null,kingdoms:[],landmarks:[]},
 {id:'veilwood',n:'Veilwood',sc:'shadow',ord:11,locked:false,play:true,nb:['candlecoast','nullreach'],lv:[136,150],subLv:[139,142,144,147],legend:{add:4,min:22},mix:null,extra:[],ban:[],
  day:['penumbit','mimmock'],night:['gloamlet','furtivore'],d:'You were followed in. You will be followed out.',bg:['#9298b8','#4f5572'],market:[],map:null,kingdoms:[],landmarks:[]},
 {id:'sealed',n:'The Sealed Reach',sc:null,ord:null,locked:true,nb:['ridge'],lv:[151,155],subLv:[],legend:{add:4,min:22},mix:null,extra:[],ban:[],
  day:[],night:[],d:'A cloud plateau above Stormcrown where the legendaries roost. Nobody has a map of it. That is the point.',bg:['#c8d0e0','#5a6478'],market:[],map:null,kingdoms:[],landmarks:[]}
];
const REGION=Object.fromEntries(REGIONS.map(r=>[r.id,r]));
/* The playable regions. The four 1.x regions (they carry sp and boss) plus any region whose boss batch has landed
   and set play:true on it above. Spawn, bosses and the map all work without sp or boss, so a boss batch
   (C9 to C12) opens its regions by adding play:true to their lines here and nothing else in this file.
   It becomes `ZONES=REGIONS.filter(r=>!r.locked)` once all eleven are open. */
const ZONES=REGIONS.filter(r=>!r.locked&&(r.play||(r.boss&&r.sp)));

/* A region opens when it isn't locked and the region before it in the chain is cleared (the first is always open). */
const regionOpen=(r,cleared)=>{if(!r||r.locked)return false;if(r.ord===1)return true;const prev=REGIONS.find(x=>x.ord===r.ord-1);return !!(prev&&cleared&&cleared[prev.id])};
/* Legendary encounter level: band top + add, never below min, never above the cap. */
const legendLv=r=>{const g=r.legend||{add:4,min:22};return Math.min(LV_CAP,Math.max(r.lv[1]+g.add,g.min))};
/* Spawn odds for a region: its own override, else the default. */
const regionMix=r=>r.mix||SPAWN_MIX;
