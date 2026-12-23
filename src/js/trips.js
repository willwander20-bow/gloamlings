/* ============ expeditions: Den creatures away in a region you have cleared ============ */
/* c.trip={r: region id, k: length id, at, end, cost: {hp, belly, energy}, why: '' or what will run out, p: the odds it left with}. While it is
   set the creature is out: it can't join the party, come home, be fed or fight, and time doesn't touch its meters (tick in js/creature.js).
   Whether it makes it is settled as it leaves, so reloading changes nothing. Numbers: TRIP (data/late.js). */
const tripOf=c=>c&&c.trip&&REGION[c.trip.r]&&TRIP.len[c.trip.k]?c.trip:null;
const tripsOut=()=>S.crea.filter(tripOf);
/* how many can be out at once: one for each region in TRIP.slots that has opened */
const tripSlots=()=>TRIP.slots.filter(n=>{const r=REGIONS.find(x=>x.ord===n);return r&&regionOpen(r,S.cleared||{})}).length;
const tripFull=()=>{const n=tripSlots();return tripsOut().length>=n?(n===1?'Your one expedition is already out.':`All ${n} expeditions are already out.`):''};
const tripBack=c=>{const t=tripOf(c);return !!t&&t.end<=Date.now()};
const tripRegions=()=>REGIONS.filter(r=>r.sc&&S.cleared[r.id]);
/* '' when c can set out now, else why not */
function tripBlock(c){if(tripOf(c))return 'Already out';if(nestAway(c))return 'At the Broody House';if(S.party.includes(c.id))return 'In the party';if(c.id===S.active)return 'Visiting home';if(c.sleeping)return 'Asleep';if(c.worn)return 'Worn out';return ''}
/* how hard region r is on c: 1 at the region's top level, climbing fast below it */
function tripHard(c,r){const T=r.lv[1],s=SP[c.sp].sc;return Math.max(TRIP.easy,Math.pow(T/c.lv,1.2)*Math.pow(2,(T-c.lv)/25))*(s===r.sc?TRIP.homeHp:effSc(r.sc,s)>1?TRIP.strong:effSc(s,r.sc)>1?TRIP.weak:1)}
/* the estimate: what a trip costs, what c has, what is tightest, and the chance it makes it. v: will, might or wont */
function tripPlan(c,r,k){const L=TRIP.len[k],cost={hp:L.hp*tripHard(c,r),belly:L.belly,energy:L.energy},have={hp:hpNow(c),belly:c.belly,energy:c.energy};
  let q=0,why='hp';for(const x in cost){const v=cost[x]/Math.max(.001,have[x]);if(v>q){q=v;why=x}}
  const p=clamp((1/q-(1-TRIP.swing))/(2*TRIP.swing),0,1);return {cost,have,why,p,v:p>=1?'will':p<=0?'wont':'might'}}
const TRIP_V={will:'Will make it',might:'Might make it',wont:'Won’t make it'};
const tripOdds=P=>P.v==='might'?`${TRIP_V.might}: about ${clamp(Math.round(P.p*20)*5,5,95)}%`:TRIP_V[P.v];
const tripOver=(c,r)=>c.lv>r.lv[1],tripShare=(c,r)=>tripOver(c,r)?TRIP.outgrown:1;
function tripXp(c,r,k){const L=TRIP.len[k],lv=Math.min(r.lv[1],c.lv+TRIP.above);return Math.round(foeXp(lv)*L.wins*(SP[c.sp].sc===r.sc?TRIP.home:1)*tripShare(c,r))}
function tripSend(c,rid,k,now=Date.now()){const r=REGION[rid];if(!r||!TRIP.len[k]||!S.cleared[rid]||tripBlock(c)||tripFull())return false;
  const P=tripPlan(c,r,k),f=1-TRIP.swing+Math.random()*2*TRIP.swing,cost={hp:P.cost.hp*f,belly:P.cost.belly*f,energy:P.cost.energy*f};
  c.trip={r:rid,k,at:now,end:now+TRIP.len[k].h*3.6e6,cost,p:P.p,why:cost[P.why]>=P.have[P.why]?P.why:''};save();return true}
/* takes `share` of the trip's cost off c. Only a trip that failed for HP leaves it Worn out. */
function tripPay(c,t,share=1){const o=t.cost||{hp:0,belly:0,energy:0},from={hp:hpOf(c),belly:c.belly,energy:c.energy};
  c.belly=Math.max(0,c.belly-o.belly*share);c.energy=Math.max(0,c.energy-o.energy*share);
  if(t.why==='hp'&&share>=1){c.hpf=0;c.worn=true}else c.hpf=Math.max(.01,hpOf(c)-o.hp*share);
  return {from,to:{hp:c.hpf,belly:c.belly,energy:c.energy}}}
/* it is back: takes what it cost, pays out if it made it, and returns what to show */
function tripEnd(c){const t=tripOf(c),r=REGION[t.r],L=TRIP.len[t.k],xp=tripXp(c,r,t.k),was=c.lv,got={};
  delete c.trip;const used=tripPay(c,t);
  if(t.why){c.joy=Math.max(0,c.joy-TRIP.fail.joy);c.bond=Math.max(0,c.bond-TRIP.fail.bond);save();return {why:t.why,used,r,tale:pick(TRIP_FAIL[t.why]).replace(/\{n\}/g,c.name)}}
  S.stats.trips=(S.stats.trips||0)+1;
  const ks=marketOf(t.r).filter(k=>!FOOD[k].dish);for(let i=0;i<L.food&&ks.length;i++){const k=pick(ks);got[k]=(got[k]||0)+1}
  let find=Math.random()<L.find?pickW(TRIP.loot):'';if(find==='local')find=localItem(t.r)||'salve';if(find)got[find]=(got[find]||0)+1;
  for(const k in got)S.inv[k]=(S.inv[k]||0)+got[k];
  const gl=Math.round(winPay(Math.min(r.lv[1],c.lv))*L.wins*TRIP.gl*tripShare(c,r));S.glints+=gl;
  const up=giveXp(c,xp);save();
  return {xp,gl,got,find,was,up,r,used,tale:pick(TRIP_TALE[t.r]).replace(/\{n\}/g,c.name)}}

/* ---- the Den ---- */
const tripNew=()=>S.crea.some(tripBack);
/* one pop-up per return, from the timer in boot.js */
function tripPing(){const n=tripSlots();if(n>(S.tripSeen||0)){S.tripSeen=n;toast(n===1?'Expeditions are open. Someone resting in the Den can go exploring.':'You can send another Gloamling on an expedition: '+n+' at once.',1)}
  for(const c of S.crea)if(tripBack(c)&&!c.trip.ping){c.trip.ping=true;toast(c.name+' is back from its expedition.',1)}}
/* the creature, out in the region it went to */
const tripScene=(c,rid)=>`${scenery(rid,{band:1})}<div class="tripwho">${draw(c.sp,'happy')}</div>`;
function tripsHtml(){const n=tripSlots(),out=tripsOut();if(!n&&!out.length)return '';const nx=REGIONS.find(r=>r.ord===TRIP.slots[n]);
  return `<h3 class="gsh"><b style="font-weight:inherit">Expeditions${guideQ('trips','sending one on an expedition')}</b> <span>${out.length} of ${n}</span></h3><div class="grid sm">${out.map(c=>{const b=tripBack(c),t=c.trip;return `<button class="cc sm egc ${b?'ready':''}" data-trip="${c.id}"><div class="sp">${b?draw(c.sp,'happy'):`<div class="tripaway">${tripScene(c,t.r)}</div>`}</div><div class="nm">${esc(c.name)}</div><span class="mt">${b?'Back! Tap to hear':esc(REGION[t.r].n)+'<br>'+timeLeft(t.end-Date.now())+' left'}</span></button>`}).join('')}
   ${out.length<n?`<button class="cc sm tripadd" data-tripnew><span aria-hidden="true">+</span>Send one out</button>`:''}${nx?`<div class="cc sm tripadd lock">Another opens with ${esc(nx.n)}</div>`:''}</div>`}
function paintTrips(){const el=$('#trips');if(el&&view==='den')el.innerHTML=tripsHtml()}
function tripClick(e){const n=e.target.closest('[data-tripnew]'),b=e.target.closest('[data-trip]');if(!n&&!b)return;ac();SFX.tap();if(n)return tripSheet();
  const c=byId(b.dataset.trip);if(tripBack(c))tripHome(c);else tripAway(c)}
function tripAway(c){const t=c.trip,r=REGION[t.r],el=openSheet(`<div class="mband">${tripScene(c,r.id)}</div><h3 style="margin-top:10px">${esc(c.name)} is out</h3><p>${TRIP.len[t.k].n} in ${esc(r.n)}. Back in ${timeLeft(t.end-Date.now())}.</p><p><b>${t.p>=1?'It will make it.':t.p>0?`It left with about a ${clamp(Math.round(t.p*20)*5,5,95)}% chance of making it.`:'It was never going to make it. It went anyway.'}</b></p><p class="muted">Call it back early and it comes home with nothing but the wear so far. It will be polite about it.</p><div class="foot"><button class="btn grow" data-call>Call it back</button></div>`);
  el.addEventListener('click',e=>{if(!e.target.closest('[data-call]'))return;if(!tripBack(c)){const share=clamp((Date.now()-t.at)/(t.end-t.at),0,.99);delete c.trip;tripPay(c,t,share)}save();el.close();rerender()})}
/* HP, belly and energy: before and after, as three bars. have and to: {hp: 0 to 1, belly, energy} */
const tripBars=(have,to,about)=>`<div class="tripb">${[['hp','HP',100],['belly','Belly',1],['energy','Energy',1]].map(([k,n,m])=>{const a=Math.round(have[k]*m),b=Math.max(0,Math.round(to[k]*m));return `<div><span>${n}</span><i><u style="width:${a}%"></u><b class="${b<=0?'none':b<25?'low':''}" style="width:${b}%"></b></i><span class="mono">${a} → ${about&&b>0?'~':''}${b}</span></div>`}).join('')}</div>`;
/* it ran out of something on the way: no prizes, and it is not happy about it */
function tripSad(c,o){SFX.faint();
  const el=openSheet(`<div class="mband">${scenery(o.r.id,{band:1})}</div><div class="center" style="margin-top:-46px;position:relative"><div style="width:120px;margin:0 auto">${draw(c.sp,'dizzy')}</div><h3 style="margin:6px 0 4px">${esc(c.name)} had to turn back</h3></div>
   <p class="center">${esc(o.tale)}</p><p class="center"><b>It ran out of ${o.why==='hp'?'HP':o.why}.</b> No prizes this time. Joy -${TRIP.fail.joy}, bond -${TRIP.fail.bond}.${c.worn?' It is worn out and needs to rest or heal.':''}</p>${tripBars(o.used.from,o.used.to)}
   <div class="foot"><button class="btn pri grow" data-close>Come here, you</button></div>`,()=>{rerender();buildTabs()});
  el.addEventListener('click',e=>{if(e.target.closest('[data-close]'))el.close()})}
function tripHome(c){catchUp();const o=tripEnd(c);if(o.why)return tripSad(c,o);const lv=o.up.includes('lv');SFX.win();playCry(c.sp,'glad');
  const el=openSheet(`<div class="mband">${scenery(o.r.id,{band:1})}</div><div class="center" style="margin-top:-46px;position:relative"><div style="width:120px;margin:0 auto">${draw(c.sp,'happy')}</div><h3 style="margin:6px 0 4px">${esc(c.name)} is back</h3></div>
   <p class="center">${esc(o.tale)}${o.find?' '+TRIP_FIND.replace('{x}',packThing(o.find).n):''}</p>
   <div class="loot" style="margin:10px 0"><span><i class="glint"></i>+${o.gl}</span><span>+${o.xp} XP</span></div>
   ${lv?`<p class="center"><b>Level ${o.was} to ${c.lv}.</b></p>`:''}
   <div class="pkg">${Object.keys(o.got).map(k=>`<div class="pkt"><span class="pi" aria-hidden="true">${packThing(k).i}</span><span class="pc mono">+${o.got[k]}</span><span class="pn">${packThing(k).n}</span></div>`).join('')}</div>
   ${tripBars(o.used.from,o.used.to)}
   <div class="foot"><button class="btn pri grow" data-close>Welcome home</button></div>`,()=>{rerender();refreshHeader();buildTabs()});
  el.addEventListener('click',e=>{if(e.target.closest('[data-close]'))el.close()});checkMedals()}
/* who, where, how long */
function tripSheet(id){let who=id||null,k='day',rid=null,set=false;const dot=v=>`<i class="tripd ${v}" aria-label="${TRIP_V[v]}"></i>`;const el=openSheet('<div id="ts"></div>',rerender);
  const paint=()=>{const box=$('#ts',el),c=who&&byId(who);
    if(!c){const l=S.crea.filter(x=>!S.party.includes(x.id)&&!isAway(x)).sort((a,b)=>b.lv-a.lv);
      box.innerHTML=`<h3>Who is going?</h3><p class="muted" style="margin:-4px 0 10px;font-size:13px">Anyone resting in the Den. The marks are for ${TRIP.len[k].n.toLowerCase()} in ${esc(REGION[rid||tripRegions().slice(-1)[0].id].n)}. You can change both next.</p>${l.length?`<div class="list">${l.map(x=>{const no=tripBlock(x);return `<button class="item" data-who="${x.id}" ${no?'disabled':''}><span class="ic pic">${draw(x.sp,x.sleeping?'sleep':'ok')}</span><span class="grow"><div class="nm">${esc(x.name)}</div><div class="ds">Lv ${x.lv}${no?' · '+no:''}</div>${no?'':(v=>`<div class="ds tripv ${v.v}">${dot(v.v)}${tripOdds(v)}</div>`)(tripPlan(x,REGION[rid||tripRegions().slice(-1)[0].id],k))}</span>${scTag(SP[x.sp].sc)}</button>`}).join('')}</div>`:'<p class="muted">Nobody is resting in the Den. Your party can’t go: you would miss them.</p>'}`;return}
    const rs=tripRegions(),home=rs.find(r=>r.sc===SP[c.sp].sc);/* until the player picks one: the best paid region it is sure to come back from */
    if(!set){const safe=rs.filter(x=>tripPlan(c,x,k).v==='will');rid=(safe.length?safe:rs.slice(0,1)).slice().sort((a,b)=>tripXp(c,b,k)-tripXp(c,a,k)||b.ord-a.ord)[0].id}const r=REGION[rid],P=tripPlan(c,r,k),to={};for(const x in P.cost)to[x]=P.have[x]-P.cost[x];
    box.innerHTML=`<div class="mband">${tripScene(c,rid)}</div><h3 style="margin-top:10px">Where to, ${esc(c.name)}?</h3>
     <div class="fgh">How long</div><div class="seg3">${Object.entries(TRIP.len).map(([x,L])=>`<button class="btn ${x===k?'pri':''}" data-len="${x}" aria-pressed="${x===k}"><span>${L.n}</span><small>${dot(tripPlan(c,r,x).v)}${L.h} hours</small></button>`).join('')}</div>
     <div class="fgh">Region</div><div class="chipsw">${rs.map(x=>`<button class="chip btn ${x.id===rid?'on':''}" data-r="${x.id}" aria-pressed="${x.id===rid}">${scBadge(x.sc)}${esc(x.n)}${dot(tripPlan(c,x,k).v)}</button>`).join('')}</div>
     <div class="tripr ${P.v}"><b>${tripOdds(P)}</b><span>${P.v==='will'?'It will be tired and hungry after.':`${{hp:'HP',belly:'Belly',energy:'Energy'}[P.why]} is what it would run out of. ${{hp:P.have.hp<.9?'Heal it first, or pick somewhere easier.':'Pick somewhere easier, or a shorter trip.',belly:'Feed it first.',energy:'Let it rest first.'}[P.why]} If it has to turn back, it brings nothing and loses joy and bond.`}</span>${tripBars(P.have,to,1)}</div>
     <p style="margin:12px 0 2px"><b>About ${tripXp(c,r,k)} XP</b>, ${TRIP.len[k].food} local food${TRIP.len[k].food>1?'s':''}, and a chance of something useful.</p>
     <p class="muted" style="margin:0;font-size:13px">${r.sc===SP[c.sp].sc&&!tripOver(c,r)?'This is its home ground: a quarter more XP.':tripOver(c,r)?'It is over the top level here, so it earns a quarter of the XP and glints.':home?`It learns a quarter more in ${esc(home.n)}, its home ground.`:'It can’t fight beside you until it is back.'}</p>
     <div class="foot">${id?'':'<button class="btn grow" data-back>Someone else</button>'}<button class="btn ${P.v==='wont'?'':'pri '}grow" data-go>${P.v==='will'?'Send it out':P.v==='might'?'Risk it':'Send it anyway'}</button></div>`};
  el.addEventListener('click',e=>{const q=a=>e.target.closest('['+a+']');let b;
    if(b=q('data-who')){if(!b.disabled){who=b.dataset.who;SFX.tap();paint();$('.box',el).scrollTop=0}return}
    if(b=q('data-len')){k=b.dataset.len;SFX.tap();paint();return}if(b=q('data-r')){rid=b.dataset.r;set=true;SFX.tap();paint();return}
    if(q('data-back')){who=null;paint();return}
    if(q('data-go')){catchUp();const c=byId(who),no=tripFull()||tripBlock(c);if(no||!tripSend(c,rid,k)){toast(no||'It can’t go right now.',1);return}
      SFX.win();el.close();toast(`${c.name} sets off for ${REGION[rid].n}.`)}});
  paint()}
