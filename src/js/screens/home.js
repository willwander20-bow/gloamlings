/* ============ HOME ============ */
let petKey='';
function renderHome(m){
  const c=act();
  m.innerHTML=`<div class="home">
   <div class="scene ${dayPhase()}" id="scene">${homeScene()}
     <button class="pet" id="pet" aria-label="Pet your Gloamling"></button><div class="hearts" id="hearts"></div>
     <div class="bubble"><button class="av" id="silasBtn" aria-label="Silas">${draw('silas','ok')}</button><div class="txt" id="sil"><b>Silas</b><span></span></div></div>
   </div>
   <div class="panel">
     <div class="card pad hero">
       <div class="idrow"><button id="rename" aria-label="Rename"><h2 id="nm"></h2>${ICON.edit}</button><div class="tags" id="tags"></div></div>
       <div class="sub" id="sub"></div>
       <div id="evo"></div>
       <div id="needs"></div>
       <div class="acts"><button class="btn" data-a="feed">${ICON.feed}Feed</button><button class="btn" data-a="play">${ICON.play}Play</button><button class="btn" data-a="rest" id="restBtn">${ICON.rest}Rest</button></div>
     </div>
     <div class="card pad pstrip" id="pstrip"></div>
     <div id="daily"></div>
     <div class="card pad meters" id="meters"></div>
   </div></div>`;
  petKey='';airOn($('#scene'),dayPhase());
  $('#pstrip').addEventListener('click',e=>{const b=e.target.closest('[data-sel]');if(b){if(b.dataset.sel!==S.active){SFX.tap();S.active=b.dataset.sel;save();petKey='';paintHome(true)}return}
    if(e.target.closest('[data-care]')){ac();careParty();return}if(e.target.closest('[data-edit]')){ac();partyEditor()}});
  $('#silasBtn').onclick=()=>{ac();if(!partyHurt().length)SFX.tap();silasHeal()};
  paintHome(true);
}
/* ---- party strip: everyone in the party at a glance; tap one to care for it ---- */
function careState(c){if(c.worn&&!c.sleeping)return {i:ico('bandage'),l:'Worn out',k:'bad'};if(c.sleeping)return {i:ico('sleep'),l:c.worn?'Asleep, worn out':'Asleep',k:'rest'};if(canEvolve(c))return {i:ico('evo'),l:'Can evolve',k:'good'};const md=moodOf(c);
  return md.k==='sad'?{i:ico('warn'),l:md.label,k:'bad'}:{i:'',l:md.label,k:md.k==='happy'?'good':''}}
function miniBar(v){return `<i class="${v<25?'low':v<50?'mid':''}"><b style="width:${Math.round(v)}%"></b></i>`}
const miniNeeds=c=>`<div class="mneeds">${[['HP',hpNow(c)*100],['Belly',c.belly],['Joy',c.joy],['Energy',c.energy]].map(([l,v])=>`<span>${l}${miniBar(v)}</span>`).join('')}</div>`;
function stripMembers(){const ids=S.party.slice();if(S.active&&!ids.includes(S.active))ids.push(S.active);return ids.map(byId).filter(Boolean)}
function paintStrip(){const el=$('#pstrip');if(!el)return;
  el.innerHTML=`<div class="row" style="justify-content:space-between;gap:8px"><h3>Party${guideQ('care','care and meters')}</h3><span class="row" style="gap:6px"><button class="btn sm" data-care>Care for all</button><button class="btn sm" data-edit>Edit</button></span></div>
   ${(ms=>`<div class="pst${ms.length>3?' four':''}">${ms.map(c=>{const w=careState(c),i=S.party.indexOf(c.id),slot=i<0?'Visiting':i===0?'Lead':'Slot '+(i+1);
     return `<button class="pm${c.id===S.active?' on':''}" data-sel="${c.id}" aria-pressed="${c.id===S.active}" aria-label="${esc(c.name)}, ${slot}, ${w.l}. HP ${Math.round(hpNow(c)*100)} percent${c.worn?', worn out':''}. Belly ${Math.round(c.belly)}, joy ${Math.round(c.joy)}, energy ${Math.round(c.energy)}">
       <span class="slot mono">${slot}</span><span class="ps">${draw(c.sp,c.sleeping?'sleep':moodOf(c).k)}</span><span class="pn">${esc(c.name)}</span>
       <span class="pw ${w.k}">${w.i?w.i+' ':''}${w.l}</span><span class="php mono${c.worn?' worn':''}" aria-hidden="true"><span>HP</span>${miniBar(hpNow(c)*100)}<span>${c.worn?ico('bandage'):Math.round(hpNow(c)*100)+'%'}</span></span><span class="pb" aria-hidden="true">${miniBar(c.belly)}${miniBar(c.joy)}${miniBar(c.energy)}</span></button>`}).join('')}</div>`)(stripMembers())}`}
function bar(label,v,cls=''){const lv=v<25?'low':v<50?'mid':'';return `<div class="meter"><span>${label}</span><div class="bar ${cls||lv}"><i style="width:${Math.round(v)}%"></i></div><span class="mono muted">${Math.round(v)}</span></div>`}
/* The four needs side by side, for Home and the Den sheet: one glance, no scrolling. */
const NEEDS=[['hp','HP','heal'],['belly','Belly','feed'],['joy','Joy','joy'],['energy','Energy','zap']];
function needsHtml(c,en=c.energy){const v={hp:hpNow(c)*100,belly:c.belly,joy:c.joy,energy:en};
  return `<div class="needs">${NEEDS.map(([k,l,ic])=>{const n=Math.round(v[k]),lv=k==='energy'&&c.sleeping?'rest':k==='hp'&&c.worn||n<25?'low':n<50?'mid':'';return `<div class="need ${lv}" role="img" aria-label="${l} ${n} of 100"><span>${ICON[ic]}${l}</span><b>${n}</b><div class="bar ${lv}"><i style="width:${n}%"></i></div></div>`}).join('')}</div>`}
function paintMeters(c){const el=$('#needs');if(!el)return;let en=c.energy;const notes=[];
  if(c.sleeping){const rate=S.bed?36:24;en=Math.min(100,c.energy+rate*sinceTick());notes.push(`${ico('sleep')} Resting${S.bed?' in the Cosy Bed':''}: fully rested in ${en>=99.5?'a moment':timeLeft(warmMs((100-en)/rate))}`)}
  const hn=hpNote(c);if(hn)notes.push(hn);
  if(kettleMs())notes.push(`${ico('kettle')} Kettle on: HP and rest ${KETTLE.x} times as fast for ${timeLeft(kettleMs())}`);
  el.innerHTML=needsHtml(c,en)+(notes.length?`<div class="note">${notes.join('<br>')}</div>`:'');
  $('#meters').innerHTML=`<h3>Growing up${guideQ('evolution','evolution')}</h3>`+bar('XP',c.lv>=MAX_LV?100:c.xp/xpNeed(c.lv)*100,'xp')+bar('Bond'+guideQ('bond','bond'),c.bond,'bond')+(canEvolve(c)?'':(h=>h?`<div class="note">${h}.</div>`:'')(evoHint(c)))}
let tmpMood=null,tmpUntil=0;
function vizMood(c){if(c.sleeping)return 'sleep';if(tmpMood&&Date.now()<tmpUntil)return tmpMood;const md=moodOf(c);if(md.label==='Sulking')return 'sulky';if(canEvolve(c))return 'excited';if(md.label==='Radiant'&&c.bond>=70)return 'smug';return md.k}
function setTemp(m,ms){tmpMood=m;tmpUntil=Date.now()+ms;petKey='';paintHome();setTimeout(()=>{if(Date.now()>=tmpUntil){petKey='';paintHome()}},ms+80)}
function paintHome(force){paintDaily();
  if(view!=='home'||!$('#pet'))return;const c=act();if(!c)return;paintStrip();const sp=SP[c.sp],md=moodOf(c);
  const vm=vizMood(c),key=c.sp+vm;const pet=$('#pet');
  if(key!==petKey||force){petKey=key;pet.innerHTML=draw(c.sp,vm);pet.classList.toggle('sleeping',vm==='sleep')}
  const stageTxt=['','Hatchling','Grown','Mature'][sp.s];
  $('#nm').innerHTML=`${esc(c.name)} <small>Lv ${c.lv}</small>`;
  const days=Math.max(1,Math.floor((Date.now()-c.born)/864e5)+1);
  $('#sub').textContent=`${sp.n}, ${stageTxt.toLowerCase()}. Day ${days} together${S.party.includes(c.id)?'':', visiting from the Den'}.`;
  $('#tags').innerHTML=`${scTag(sp.sc)}<span class="tag" style="background:${md.label==='Radiant'?'var(--good)':md.k==='sad'?'var(--bad)':'var(--mute-bg)'}">${md.label}</span>`;
  paintMeters(c);
  const ev=$('#evo');
  if(canEvolve(c))ev.innerHTML=`<div class="evo"><div><b>${esc(c.name)} is ready to evolve.</b><div class="muted" style="font-size:13px">Silas has already chosen a seat.</div></div><button class="btn pri" data-a="evolve">Evolve</button></div>`;
  else ev.innerHTML='';
  /* the button that would help most right now stands out */
  const want=c.sleeping?'':md.label==='Hungry'||md.label==='Sulking'&&c.belly<=c.joy?'feed':md.label==='Bored'||md.label==='Sulking'?'play':md.label==='Drowsy'?'rest':'';
  document.querySelectorAll('.hero .acts .btn').forEach(b=>b.classList.toggle('pri',b.dataset.a===want));
  $('#restBtn').innerHTML=c.sleeping?`${ICON.rest}Wake`:`${ICON.rest}Rest`;
  const k=c.sleeping?'sleep':canEvolve(c)?'evo':md.label==='Hungry'||md.label==='Sulking'&&c.belly<c.joy?'hungry':md.label==='Bored'?'bored':md.label==='Drowsy'?'sleepy':md.k==='happy'?'happy':'ok';
  const hurt=partyHurt().length&&(silasLeft()>0||silasOn()&&partyAllWorn());$('#silasBtn').classList.toggle('heal',!!hurt);
  if(hurt&&(force||silasKey!=='heal')){silasKey='heal';setSilas(silasOn()&&!silasLeft()?'Everyone is down. Tap me and I will get one of them back on its feet.':silasOn()?`Someone looks battered. Tap me and I will patch the party up${silasLeft()<SILAS_HEAL.perDay?` (${silasLeft()} left today)`:''}. Free, until you have a proper team.`:`Someone looks battered. I can patch the party up for ${silasPrice()} glints. Or rest them, which is free and slow.`)}
  else if(!hurt&&(force||silasKey!==k)){silasKey=k;setSilas(S.silasNote&&Math.random()<.5?S.silasNote:silasLine(k))}
  refreshHeader()}
let silasKey='';
function setSilas(t){const e=$('#sil span');if(e)e.textContent=t}
function hearts(n=3){const h=$('#hearts');if(!h)return;for(let i=0;i<n;i++){const s=document.createElement('span');s.className='heart';s.innerHTML=ico(pick(['love','evo','love']));s.style.left=(42+Math.random()*16)+'%';s.style.top=(38+Math.random()*14)+'%';s.style.animationDelay=(i*.12)+'s';h.appendChild(s);setTimeout(()=>s.remove(),1500)}}
function hop(){const p=$('#pet');if(!p)return;p.classList.remove('hop');void p.offsetWidth;p.classList.add('hop')}
function petIt(){const c=act();ac();if(c.sleeping){setSilas('Let it sleep. Tapping a sleeping creature is how you get a sulking one.');SFX.tap();return}hop();if(petOne(c)){hearts(2);save()}paintHome();setTemp('excited',1300);petCry(c,$('#pet'))}
const onHome=c=>view==='home'&&c===act()&&!!$('#pet');
function feedSheet(c=act(),after){if(c.sleeping){toast(c.name+' is asleep. Wake it first.');return}
  catchUp();
  const items=Object.keys(FOOD).filter(k=>(S.inv[k]||0)>0);
  const el=openSheet(`<h3>Feed ${esc(c.name)}${guideQ('food','food and tastes')}</h3>${items.length?`<div class="list">${foodGroupHtml(items,k=>{const f=FOOD[k];return `<button class="item" data-food="${k}"><span class="ic">${f.i}</span><span class="grow"><div class="nm">${f.n} ${tasteChip(knownTaste(c.sp,k))}</div>${f.dish?dishNote(c,k):`<div class="ds">${f.d}</div>`}</span><span class="ct">×${S.inv[k]}</span></button>`})}</div>`:`<p class="muted">No food in your Pack. Any shop sells some. Sorry.</p>`}`);
  el.addEventListener('click',e=>{const b=e.target.closest('[data-food]');if(b){feed(b.dataset.food,c);el.close();after&&after()}if(e.target.closest('[data-close]'))el.close()})}
/* feedOne (one creature, one food, its taste reaction) lives in js/food.js */
function feed(k,c=act()){if(isDish(k))catchUp();if(c.belly>=96){if(onHome(c))setSilas(c.name+' is full. Forcing food on it is how rumours start.');toast('Not hungry right now.');return}
  const msg=feedOne(c,k);SFX.eat();toast(msg,TASTE_KEEP.includes(reactionOf(c.sp,k)));save();
  if(onHome(c)){hearts(3);hop();setSilas(msg);paintHome();setTemp('eating',2400)}else paintHome();checkMedals()}
/* A pet counts once per creature every PET_WAIT; in between it still reacts, but gains nothing. */
const PET_WAIT=10*6e4,petReady=c=>!c.sleeping&&!(Math.abs(Date.now()-c.petAt)<PET_WAIT);
function petOne(c){if(!petReady(c))return false;c.petAt=Date.now();c.joy=Math.min(100,c.joy+2);c.bond=Math.min(100,c.bond+.25);return true}
function toggleRest(c=act()){if(c.sleeping){c.sleeping=false;c.wokeAt=Date.now();toast(c.name+' woke up, unimpressed.')}else{if(c.energy>=98&&hpOf(c)>=1){toast(c.name+' is wide awake.');if(onHome(c))setSilas('It is not tired. Trying to put it to bed anyway is brave of you.');return}c.sleeping=true;delete c.wokeAt;SFX.pet();toast(c.name+' curls up.')}save();petKey='';paintHome(true)}

/* ---- care for the whole party in one go ---- */
function careParty(){const ps=S.party.map(byId).filter(Boolean),awake=ps.filter(c=>!c.sleeping),hungry=awake.filter(c=>c.belly<96),restable=awake.filter(c=>c.energy<98||hpOf(c)<1);
  const items=Object.keys(FOOD).filter(k=>(S.inv[k]||0)>0);
  const el=openSheet(`<h3>Care for the party</h3>
   <div class="list" style="margin-bottom:12px">${ps.map(c=>{const w=careState(c);return `<div class="item"><span class="ic pic">${draw(c.sp,c.sleeping?'sleep':moodOf(c).k)}</span><span class="grow"><div class="nm">${esc(c.name)} <span class="pw ${w.k}" style="font-size:12px">${w.i?w.i+' ':''}${w.l}</span></div>${miniNeeds(c)}</span>${hpNow(c)<1?`<button class="btn sm" data-heal="${c.id}">Heal</button>`:''}</div>`}).join('')}</div>
   <button class="btn pri" style="width:100%" data-petall ${awake.length?'':'disabled'}>${ICON.play}Pet everyone awake (${awake.length})</button>
   <button class="btn" style="width:100%;margin-top:8px" data-restall ${restable.length?'':'disabled'}>${ICON.rest}Rest the party (${restable.length} hurt or tired)</button>
   <h3 style="font-size:16px;margin:14px 0 8px">Feed everyone</h3>
   ${!hungry.length?`<p class="muted">Nobody awake is hungry.</p>`:items.length?`<p class="muted" style="margin:0 0 8px;font-size:13px">One each for the ${hungry.length} hungry, hungriest first.</p><div class="list">${foodGroupHtml(items,k=>{const f=FOOD[k],n=Math.min(S.inv[k],hungry.length),bad=hungry.filter(c=>['dislike','poison'].includes(knownTaste(c.sp,k))).length,dry=f.dish?hungry.slice().sort((a,b)=>a.belly-b.belly).slice(0,n).filter(c=>dishBlock(c,k)).length:0;return `<button class="item" data-feedall="${k}"><span class="ic">${f.i}</span><span class="grow"><div class="nm">${f.n}</div><div class="ds">Feeds ${n} of ${hungry.length}${bad?` · <span class="taste-warn">${bad} won’t like it</span>`:''}${f.dish?` · ${dishRule(k)}`:''}${dry?` <span class="taste-warn">No help to ${dry} right now.</span>`:''}</div></span><span class="ct">×${S.inv[k]}</span></button>`})}</div>`:`<p class="muted">No food in your Pack. Any shop sells some.</p>`}`);
  el.addEventListener('click',e=>{if(e.target.closest('[data-close]')){el.close();return}
    const hb=e.target.closest('[data-heal]');if(hb){const c=byId(hb.dataset.heal);el.close();if(c)healSheet(c,()=>{paintHome();careParty()});return}
    if(e.target.closest('[data-restall]')){restable.forEach(c=>{c.sleeping=true;delete c.wokeAt});SFX.pet();toast(restable.length===1?restable[0].name+' curls up.':`All ${restable.length} curl up.`);save();el.close();petKey='';paintHome(true);return}
    if(e.target.closest('[data-petall]')){const n=ps.filter(petOne).length;SFX.pet();if(view==='home'&&act()&&!act().sleeping){hearts(2);hop()}toast(!n?'They have all been petted lately. Give it ten minutes.':n===1?'Petted.':n<awake.length?`Petted ${n}. The rest had theirs lately.`:`Petted all ${n}. Nobody was left out.`);save();el.close();paintHome();return}
    const b=e.target.closest('[data-feedall]');if(b){const k=b.dataset.feedall;const fed=[];if(isDish(k))catchUp();for(const c of hungry.slice().sort((a,b)=>a.belly-b.belly))if(feedOne(c,k))fed.push(c);const n=fed.length,call=tasteCall(fed,k);
      SFX.eat();if(view==='home'&&hungry.includes(act())){hearts(3);hop()}toast(n?`Fed ${n} with ${FOOD[k].n}.${n<hungry.length?' Ran out before everyone ate.':''}${call}`:'Nobody ate.',!!call);save();el.close();paintHome();checkMedals()}})}

/* ---- mini games: see js/play/registry.js (playGame) ---- */

/* ---- evolution ---- */
async function evolve(){const c=act(),from=c.sp,to=SP[from].evo;ac();
  const el=document.createElement('div');el.className='ov rays';el.innerHTML=`<div class="in center"><h2 id="et">Something is happening.</h2><div class="big-sprite" id="es">${draw(from,'ok')}</div></div>`;$('#layer').appendChild(el);
  SFX.evo();crySoon(to+':glad');await sleep(700);$('#es',el).classList.add('flash');await sleep(550);
  c.sp=to;ensureMoves(c);evoReset(c);S.owned[to]=1;S.seen[to]=1;c.name=(c.name===SP[from].n)?SP[to].n:c.name;S.stats.evolves++;c.hpf=1;delete c.worn;c.joy=100;c.belly=Math.max(c.belly,70);c.energy=Math.max(c.energy,60);
  $('#es',el).innerHTML=draw(to,'happy');playCry(to,'glad',$('#es',el));$('#et',el).textContent=`${SP[from].n} became ${SP[to].n}!`;
  $('.in',el).insertAdjacentHTML('beforeend',`<p>${SP[to].lore}</p><button class="btn pri" id="done">Marvellous</button>`);$('#done',el).onclick=()=>{el.remove();petKey='';paintHome(true);checkMedals()};
  setSilas('Evolved. I took notes. Several were about me.');save()}

