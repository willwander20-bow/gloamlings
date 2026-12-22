/* ============ expeditions: Den creatures away in a region you have cleared ============ */
/* c.trip={r: region id, k: length id, at, end}. While it is set the creature is out: it can't join the party, come home, be fed or fight.
   The reward is worked out when it is welcomed back, so a trip can't be reloaded for a better one before it ends. Numbers: TRIP (data/late.js). */
const tripOf=c=>c&&c.trip&&REGION[c.trip.r]&&TRIP.len[c.trip.k]?c.trip:null;
const tripsOut=()=>S.crea.filter(tripOf);
/* how many can be out at once: one for each region in TRIP.slots that has opened */
const tripSlots=()=>TRIP.slots.filter(n=>{const r=REGIONS.find(x=>x.ord===n);return r&&regionOpen(r,S.cleared||{})}).length;
const tripFull=()=>{const n=tripSlots();return tripsOut().length>=n?(n===1?'Your one expedition is already out.':`All ${n} expeditions are already out.`):''};
const tripBack=c=>{const t=tripOf(c);return !!t&&t.end<=Date.now()};
const tripRegions=()=>REGIONS.filter(r=>r.sc&&S.cleared[r.id]);
/* '' when c can set out now, else why not */
function tripBlock(c){if(tripOf(c))return 'Already out';if(S.party.includes(c.id))return 'In the party';if(c.id===S.active)return 'Visiting home';if(c.sleeping)return 'Asleep';if(c.worn)return 'Worn out';if(c.energy<TRIP.energy)return 'Too tired: needs '+TRIP.energy+' energy';return ''}
const tripOver=(c,r)=>c.lv>r.lv[1],tripShare=(c,r)=>tripOver(c,r)?TRIP.outgrown:1;
function tripXp(c,r,k){const L=TRIP.len[k],lv=Math.min(r.lv[1],c.lv+TRIP.above);return Math.round(foeXp(lv)*L.wins*(SP[c.sp].sc===r.sc?TRIP.home:1)*tripShare(c,r))}
function tripSend(c,rid,k,now=Date.now()){const r=REGION[rid];if(!r||!TRIP.len[k]||!S.cleared[rid]||tripBlock(c)||tripFull())return false;
  c.trip={r:rid,k,at:now,end:now+TRIP.len[k].h*3.6e6};save();return true}
/* it is back: pays out, and returns what to show */
function tripEnd(c){const t=tripOf(c),r=REGION[t.r],L=TRIP.len[t.k],xp=tripXp(c,r,t.k),was=c.lv,got={};
  delete c.trip;S.stats.trips=(S.stats.trips||0)+1;c.belly=Math.max(0,c.belly-TRIP.cost.belly);c.energy=Math.max(0,c.energy-TRIP.cost.energy);
  const ks=marketOf(t.r).filter(k=>!FOOD[k].dish);for(let i=0;i<L.food&&ks.length;i++){const k=pick(ks);got[k]=(got[k]||0)+1}
  let find=Math.random()<L.find?pickW(TRIP.loot):'';if(find==='local')find=localItem(t.r)||'salve';if(find)got[find]=(got[find]||0)+1;
  for(const k in got)S.inv[k]=(S.inv[k]||0)+got[k];
  const gl=Math.round(winPay(Math.min(r.lv[1],c.lv))*L.wins*TRIP.gl*tripShare(c,r));S.glints+=gl;
  const up=giveXp(c,xp);save();
  return {xp,gl,got,find,was,up,r,tale:pick(TRIP_TALE[t.r]).replace(/\{n\}/g,c.name)}}

/* ---- the Den ---- */
const tripNew=()=>S.crea.some(tripBack);
/* one pop-up per return, from the timer in boot.js */
function tripPing(){const n=tripSlots();if(n>(S.tripSeen||0)){S.tripSeen=n;toast(n===1?'Expeditions are open. Someone resting in the Den can go exploring.':'You can send another Gloamling on an expedition: '+n+' at once.',1)}
  for(const c of S.crea)if(tripBack(c)&&!c.trip.ping){c.trip.ping=true;toast(c.name+' is back from its expedition.',1)}}
/* the creature, out in the region it went to */
const tripScene=(c,rid)=>`${scenery(rid,{band:1})}<div class="tripwho">${draw(c.sp,'happy')}</div>`;
function tripsHtml(){const n=tripSlots(),out=tripsOut();if(!n&&!out.length)return '';const nx=REGIONS.find(r=>r.ord===TRIP.slots[n]);
  return `<h3 class="gsh">Expeditions <span>${out.length} of ${n}</span></h3><div class="grid sm">${out.map(c=>{const b=tripBack(c),t=c.trip;return `<button class="cc sm egc ${b?'ready':''}" data-trip="${c.id}"><div class="sp">${b?draw(c.sp,'happy'):`<div class="tripaway">${tripScene(c,t.r)}</div>`}</div><div class="nm">${esc(c.name)}</div><span class="mt">${b?'Back! Tap to hear':esc(REGION[t.r].n)+'<br>'+timeLeft(t.end-Date.now())+' left'}</span></button>`}).join('')}
   ${out.length<n?`<button class="cc sm tripadd" data-tripnew><span aria-hidden="true">+</span>Send one out</button>`:''}${nx?`<div class="cc sm tripadd lock">Another opens with ${esc(nx.n)}</div>`:''}</div>`}
function paintTrips(){const el=$('#trips');if(el&&view==='den')el.innerHTML=tripsHtml()}
function tripClick(e){const n=e.target.closest('[data-tripnew]'),b=e.target.closest('[data-trip]');if(!n&&!b)return;ac();SFX.tap();if(n)return tripSheet();
  const c=byId(b.dataset.trip);if(tripBack(c))tripHome(c);else tripAway(c)}
function tripAway(c){const t=c.trip,r=REGION[t.r],el=openSheet(`<div class="mband">${tripScene(c,r.id)}</div><h3 style="margin-top:10px">${esc(c.name)} is out</h3><p>${TRIP.len[t.k].n} in ${esc(r.n)}. Back in ${timeLeft(t.end-Date.now())}.</p><p class="muted">Call it back early and it comes home with nothing. It will be polite about it.</p><div class="foot"><button class="btn grow" data-call>Call it back</button></div>`);
  el.addEventListener('click',e=>{if(!e.target.closest('[data-call]'))return;if(!tripBack(c))delete c.trip;save();el.close();rerender()})}
function tripHome(c){catchUp();const o=tripEnd(c),lv=o.up.includes('lv');SFX.win();playCry(c.sp,'glad');
  const el=openSheet(`<div class="mband">${scenery(o.r.id,{band:1})}</div><div class="center" style="margin-top:-46px;position:relative"><div style="width:120px;margin:0 auto">${draw(c.sp,'happy')}</div><h3 style="margin:6px 0 4px">${esc(c.name)} is back</h3></div>
   <p class="center">${esc(o.tale)}${o.find?' '+TRIP_FIND.replace('{x}',packThing(o.find).n):''}</p>
   <div class="loot" style="margin:10px 0"><span><i class="glint"></i>+${o.gl}</span><span>+${o.xp} XP</span></div>
   ${lv?`<p class="center"><b>Level ${o.was} to ${c.lv}.</b></p>`:''}
   <div class="pkg">${Object.keys(o.got).map(k=>`<div class="pkt"><span class="pi" aria-hidden="true">${packThing(k).i}</span><span class="pc mono">+${o.got[k]}</span><span class="pn">${packThing(k).n}</span></div>`).join('')}</div>
   <div class="foot"><button class="btn pri grow" data-close>Welcome home</button></div>`,()=>{rerender();refreshHeader();buildTabs()});
  el.addEventListener('click',e=>{if(e.target.closest('[data-close]'))el.close()});checkMedals()}
/* who, where, how long */
function tripSheet(id){let who=id||null,k='day',rid=null;const el=openSheet('<div id="ts"></div>',rerender);
  const paint=()=>{const box=$('#ts',el),c=who&&byId(who);
    if(!c){const l=S.crea.filter(x=>!S.party.includes(x.id)&&!tripOf(x)).sort((a,b)=>b.lv-a.lv);
      box.innerHTML=`<h3>Who is going?</h3><p class="muted" style="margin:-4px 0 10px;font-size:13px">Anyone resting in the Den. They come back with XP, local food and something to say.</p>${l.length?`<div class="list">${l.map(x=>{const no=tripBlock(x);return `<button class="item" data-who="${x.id}" ${no?'disabled':''}><span class="ic pic">${draw(x.sp,x.sleeping?'sleep':'ok')}</span><span class="grow"><div class="nm">${esc(x.name)}</div><div class="ds">Lv ${x.lv}${no?' · '+no:''}</div></span>${scTag(SP[x.sp].sc)}</button>`}).join('')}</div>`:'<p class="muted">Nobody is resting in the Den. Your party can’t go: you would miss them.</p>'}`;return}
    const rs=tripRegions(),home=rs.find(r=>r.sc===SP[c.sp].sc);if(!rid)rid=rs.slice().sort((a,b)=>tripXp(c,b,k)-tripXp(c,a,k)||b.ord-a.ord)[0].id;const r=REGION[rid];
    box.innerHTML=`<div class="mband">${tripScene(c,rid)}</div><h3 style="margin-top:10px">Where to, ${esc(c.name)}?</h3>
     <div class="fgh">How long</div><div class="seg3">${Object.entries(TRIP.len).map(([x,L])=>`<button class="btn ${x===k?'pri':''}" data-len="${x}" aria-pressed="${x===k}"><span>${L.n}</span><small>${L.h} hours</small></button>`).join('')}</div>
     <div class="fgh">Region</div><div class="chipsw">${rs.map(x=>`<button class="chip btn ${x.id===rid?'on':''}" data-r="${x.id}" aria-pressed="${x.id===rid}">${scBadge(x.sc)}${esc(x.n)}</button>`).join('')}</div>
     <p style="margin:12px 0 2px"><b>About ${tripXp(c,r,k)} XP</b>, ${TRIP.len[k].food} local food${TRIP.len[k].food>1?'s':''}, and a chance of something useful.</p>
     <p class="muted" style="margin:0;font-size:13px">${r.sc===SP[c.sp].sc&&!tripOver(c,r)?'This is its home ground: a quarter more XP.':tripOver(c,r)?'It is over the top level here, so it earns a quarter of the XP and glints.':home?`It learns a quarter more in ${esc(home.n)}, its home ground.`:'It can’t fight beside you until it is back.'}</p>
     <div class="foot">${id?'':'<button class="btn grow" data-back>Someone else</button>'}<button class="btn pri grow" data-go>Send it out</button></div>`};
  el.addEventListener('click',e=>{const q=a=>e.target.closest('['+a+']');let b;
    if(b=q('data-who')){if(!b.disabled){who=b.dataset.who;SFX.tap();paint();$('.box',el).scrollTop=0}return}
    if(b=q('data-len')){k=b.dataset.len;SFX.tap();paint();return}if(b=q('data-r')){rid=b.dataset.r;SFX.tap();paint();return}
    if(q('data-back')){who=null;rid=null;paint();return}
    if(q('data-go')){catchUp();const c=byId(who),no=tripFull()||tripBlock(c);if(no||!tripSend(c,rid,k)){toast(no||'It can’t go right now.',1);return}
      SFX.win();el.close();toast(`${c.name} sets off for ${REGION[rid].n}.`)}});
  paint()}
