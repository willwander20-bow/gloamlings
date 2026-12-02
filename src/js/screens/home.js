/* ============ HOME ============ */
let petKey='',petCool=0;
function renderHome(m){
  const c=act();
  m.innerHTML=`<div class="home">
   <div class="scene" id="scene"><div class="sun"></div><div class="stars"></div><div class="ground"></div>${REEDS}
     <span class="fly" style="left:20%;bottom:28%"></span><span class="fly" style="left:76%;bottom:36%;animation-delay:-3s"></span><span class="fly" style="left:60%;bottom:22%;animation-delay:-6s"></span>
     <button class="pet" id="pet" aria-label="Pet your Gloamling"></button><div class="hearts" id="hearts"></div>
     <div class="bubble"><div class="av">${draw('silas','ok')}</div><div class="txt" id="sil"><b>Silas</b><span></span></div></div>
   </div>
   <div class="panel">
     <div class="card pad pstrip" id="pstrip"></div>
     <div class="card pad"><div class="idrow row" style="justify-content:space-between;align-items:flex-start"><div class="grow"><h2 id="nm"></h2><div class="sub" id="sub"></div></div><button class="btn sm ghost" id="rename">Rename</button></div>
       <div class="row" style="margin-top:10px;gap:8px" id="tags"></div></div>
     <div class="card pad meters" id="meters"></div>
     <div id="evo"></div>
     <div id="daily"></div>
     <div class="acts"><button class="btn" data-a="feed">${ICON.feed}Feed</button><button class="btn" data-a="play">${ICON.play}Play</button><button class="btn" data-a="rest" id="restBtn">${ICON.rest}Rest</button></div>
   </div></div>`;
  petKey='';applySky($('#scene'));
  $('#pstrip').addEventListener('click',e=>{const b=e.target.closest('[data-sel]');if(b){if(b.dataset.sel!==S.active){SFX.tap();S.active=b.dataset.sel;save();petKey='';paintHome(true)}return}
    if(e.target.closest('[data-care]')){ac();careParty();return}if(e.target.closest('[data-edit]')){ac();partyEditor()}});
  paintHome(true);
}
/* ---- party strip: everyone in the party at a glance; tap one to care for it ---- */
function careState(c){if(c.sleeping)return {i:'💤',l:'Asleep',k:'rest'};if(canEvolve(c))return {i:'✨',l:'Can evolve',k:'good'};const md=moodOf(c);
  return md.k==='sad'?{i:'⚠',l:md.label,k:'bad'}:{i:'',l:md.label,k:md.k==='happy'?'good':''}}
function miniBar(v){return `<i class="${v<25?'low':v<50?'mid':''}"><b style="width:${Math.round(v)}%"></b></i>`}
function stripMembers(){const ids=S.party.slice();if(S.active&&!ids.includes(S.active))ids.push(S.active);return ids.map(byId).filter(Boolean)}
function paintStrip(){const el=$('#pstrip');if(!el)return;
  el.innerHTML=`<div class="row" style="justify-content:space-between;gap:8px"><b>Party</b><span class="row" style="gap:6px"><button class="btn sm" data-care>Care for party</button><button class="btn sm ghost" data-edit>Edit party</button></span></div>
   ${(ms=>`<div class="pst${ms.length>3?' four':''}">${ms.map(c=>{const w=careState(c),i=S.party.indexOf(c.id),slot=i<0?'Visiting':i===0?'Lead':'Slot '+(i+1);
     return `<button class="pm${c.id===S.active?' on':''}" data-sel="${c.id}" aria-pressed="${c.id===S.active}" aria-label="${esc(c.name)}, ${slot}, ${w.l}. Belly ${Math.round(c.belly)}, joy ${Math.round(c.joy)}, energy ${Math.round(c.energy)}">
       <span class="slot mono">${slot}</span><span class="ps">${draw(c.sp,c.sleeping?'sleep':moodOf(c).k)}</span><span class="pn">${esc(c.name)}</span>
       <span class="pw ${w.k}">${w.i?w.i+' ':''}${w.l}</span><span class="pb" aria-hidden="true">${miniBar(c.belly)}${miniBar(c.joy)}${miniBar(c.energy)}</span></button>`}).join('')}</div>`)(stripMembers())}`}
function bar(label,v,cls=''){const lv=v<25?'low':v<50?'mid':'';return `<div class="meter"><span>${label}</span><div class="bar ${cls||lv}"><i style="width:${Math.round(v)}%"></i></div><span class="mono muted">${Math.round(v)}</span></div>`}
function paintMeters(c){const el=$('#meters');if(!el)return;let en=c.energy,note='';
  if(c.sleeping){const rate=S.bed?36:24;en=Math.min(100,c.energy+rate*Math.max(0,Date.now()-S.last)/3.6e6);note=`<div class="muted" style="font-size:12.5px;padding-left:2px">💤 Resting${S.bed?' in the Cosy Bed':''}: fully rested in ${en>=99.5?'a moment':timeLeft((100-en)/rate*3.6e6)}</div>`}
  el.innerHTML=bar('Belly',c.belly)+bar('Joy',c.joy)+bar('Energy',en,c.sleeping?'rest':'')+note+`<div style="height:1px;background:var(--line)"></div>`+bar('Bond',c.bond,'bond')+bar('XP',c.lv>=MAX_LV?100:c.xp/xpNeed(c.lv)*100,'xp')}
let tmpMood=null,tmpUntil=0;
function vizMood(c){if(c.sleeping)return 'sleep';if(tmpMood&&Date.now()<tmpUntil)return tmpMood;const md=moodOf(c);if(md.label==='Sulking')return 'sulky';if(canEvolve(c))return 'excited';if(md.label==='Radiant'&&c.bond>=70)return 'smug';return md.k}
function setTemp(m,ms){tmpMood=m;tmpUntil=Date.now()+ms;petKey='';paintHome();setTimeout(()=>{if(Date.now()>=tmpUntil){petKey='';paintHome()}},ms+80)}
function paintHome(force){paintDaily();
  if(view!=='home'||!$('#pet'))return;const c=act();if(!c)return;paintStrip();const sp=SP[c.sp],md=moodOf(c);
  const vm=vizMood(c),key=c.sp+vm;const pet=$('#pet');
  if(key!==petKey||force){petKey=key;pet.innerHTML=draw(c.sp,vm);pet.classList.toggle('sleeping',vm==='sleep')}
  const stageTxt=['','Hatchling','Grown','Mature'][sp.s];
  $('#nm').textContent=c.name;
  const days=Math.max(1,Math.floor((Date.now()-c.born)/864e5)+1);
  $('#sub').textContent=`${sp.n} · ${stageTxt} · Day ${days} together${S.party.includes(c.id)?'':' · visiting from the Den'}`;
  $('#tags').innerHTML=`${scTag(sp.sc)}<span class="tag" style="background:${md.label==='Radiant'?'var(--good)':md.k==='sad'?'var(--bad)':'var(--muted)'}">${md.label}</span><span class="chip mono" style="padding:3px 9px;font-size:12px">Lv ${c.lv}</span>`;
  paintMeters(c);
  const ev=$('#evo');
  if(canEvolve(c))ev.innerHTML=`<div class="evo"><div><b>${esc(c.name)} is ready to evolve.</b><div class="muted" style="font-size:13px">Silas has already chosen a seat.</div></div><button class="btn pri" data-a="evolve">Evolve</button></div>`;
  else{const h=evoHint(c);ev.innerHTML=h?`<div class="muted" style="font-size:13px;padding:0 4px">${h}.</div>`:''}
  $('#restBtn').innerHTML=c.sleeping?`${ICON.rest}Wake`:`${ICON.rest}Rest`;
  const k=c.sleeping?'sleep':canEvolve(c)?'evo':md.label==='Hungry'||md.label==='Sulking'&&c.belly<c.joy?'hungry':md.label==='Bored'?'bored':md.label==='Drowsy'?'sleepy':md.k==='happy'?'happy':'ok';
  if(force||silasKey!==k){silasKey=k;setSilas(S.silasNote&&Math.random()<.5?S.silasNote:silasLine(k))}
  refreshHeader()}
let silasKey='';
function setSilas(t){const e=$('#sil span');if(e)e.textContent=t}
function hearts(n=3){const h=$('#hearts');if(!h)return;for(let i=0;i<n;i++){const s=document.createElement('span');s.className='heart';s.textContent=pick(['💗','✨','💛']);s.style.left=(42+Math.random()*16)+'%';s.style.top=(38+Math.random()*14)+'%';s.style.animationDelay=(i*.12)+'s';h.appendChild(s);setTimeout(()=>s.remove(),1500)}}
function hop(){const p=$('#pet');if(!p)return;p.classList.remove('hop');void p.offsetWidth;p.classList.add('hop')}
function petIt(){const c=act();petCool=Date.now();ac();if(c.sleeping){setSilas('Let it sleep. Tapping a sleeping creature is how you get a sulking one.');SFX.tap();return}SFX.pet();hearts(2);hop();petOne(c);save();paintHome();setTemp('excited',1300)}
const onHome=c=>view==='home'&&c===act()&&!!$('#pet');
function feedSheet(c=act(),after){if(c.sleeping){toast(c.name+' is asleep. Wake it first.');return}
  const items=Object.keys(FOOD).filter(k=>(S.inv[k]||0)>0);
  const el=openSheet(`<h3>Feed ${esc(c.name)}</h3>${items.length?`<div class="list">${items.map(k=>{const f=FOOD[k];return `<button class="item" data-food="${k}"><span class="ic">${f.i}</span><span><div class="nm">${f.n}</div><div class="ds">${f.d}${c.favKnown&&c.fav===k?' <b>Its favourite.</b>':''}</div></span><span class="ct">×${S.inv[k]}</span></button>`}).join('')}</div>`:`<p class="muted">The pantry is empty. The Shop sells food. Sorry.</p>`}<div style="height:12px"></div><button class="btn grow" style="width:100%" data-close>Close</button>`);
  el.addEventListener('click',e=>{const b=e.target.closest('[data-food]');if(b){feed(b.dataset.food,c);el.close();after&&after()}if(e.target.closest('[data-close]'))el.close()})}
/* feeds one creature from the pantry; returns its line, or null if it was not hungry */
function feedOne(c,k){const f=FOOD[k];if(c.belly>=96||!(S.inv[k]>0))return null;
  S.inv[k]--;evoCared(c);c.belly=Math.min(100,c.belly+f.belly);c.joy=Math.min(100,c.joy+f.joy);c.bond=Math.min(100,c.bond+.6);let msg='Nom.';
  if(f.t&&f.t===SP[c.sp].t){c.joy=Math.min(100,c.joy+10);c.bond=Math.min(100,c.bond+1);msg='Right at home with that one.'}
  if(c.fav===k){c.joy=Math.min(100,c.joy+14);c.bond=Math.min(100,c.bond+2);c.favKnown=true;msg='That is its favourite. It looks personally vindicated.'}
  S.stats.fed++;return msg}
function feed(k,c=act()){if(c.belly>=96){if(onHome(c))setSilas(c.name+' is full. Forcing food on it is how rumours start.');toast('Not hungry right now.');return}
  const msg=feedOne(c,k);SFX.eat();toast(msg);save();
  if(onHome(c)){hearts(3);hop();setSilas(msg);paintHome();setTemp('eating',2400)}else paintHome();checkMedals()}
function petOne(c){if(c.sleeping)return false;c.joy=Math.min(100,c.joy+2);c.bond=Math.min(100,c.bond+.25);return true}
function toggleRest(c=act()){if(c.sleeping){c.sleeping=false;c.wokeAt=Date.now();toast(c.name+' woke up, unimpressed.')}else{if(c.energy>=98){toast(c.name+' is wide awake.');if(onHome(c))setSilas('It is not tired. Trying to put it to bed anyway is brave of you.');return}c.sleeping=true;delete c.wokeAt;SFX.pet();toast(c.name+' curls up.')}save();petKey='';paintHome(true)}

/* ---- care for the whole party in one go ---- */
function careParty(){const ps=S.party.map(byId).filter(Boolean),awake=ps.filter(c=>!c.sleeping),hungry=awake.filter(c=>c.belly<96);
  const items=Object.keys(FOOD).filter(k=>(S.inv[k]||0)>0);
  const el=openSheet(`<h3>Care for the party</h3>
   <div class="list" style="margin-bottom:12px">${ps.map(c=>{const w=careState(c);return `<div class="item"><span class="ic pic">${draw(c.sp,c.sleeping?'sleep':moodOf(c).k)}</span><span class="grow"><div class="nm">${esc(c.name)} <span class="pw ${w.k}" style="font-size:12px">${w.i?w.i+' ':''}${w.l}</span></div><div class="ds mono">Belly ${Math.round(c.belly)} · Joy ${Math.round(c.joy)} · Energy ${Math.round(c.energy)}</div></span></div>`}).join('')}</div>
   <button class="btn pri" style="width:100%" data-petall ${awake.length?'':'disabled'}>${ICON.play}Pet everyone awake (${awake.length})</button>
   <h3 style="font-size:16px;margin:14px 0 8px">Feed everyone</h3>
   ${!hungry.length?`<p class="muted">Nobody awake is hungry.</p>`:items.length?`<p class="muted" style="margin:0 0 8px;font-size:13px">One each for the ${hungry.length} hungry, hungriest first.</p><div class="list">${items.map(k=>{const f=FOOD[k],n=Math.min(S.inv[k],hungry.length);return `<button class="item" data-feedall="${k}"><span class="ic">${f.i}</span><span><div class="nm">${f.n}</div><div class="ds">Feeds ${n} of ${hungry.length}</div></span><span class="ct">×${S.inv[k]}</span></button>`}).join('')}</div>`:`<p class="muted">The pantry is empty. The Shop sells food.</p>`}
   <div style="height:12px"></div><button class="btn" style="width:100%" data-close>Close</button>`);
  el.addEventListener('click',e=>{if(e.target.closest('[data-close]')){el.close();return}
    if(e.target.closest('[data-petall]')){const n=ps.filter(petOne).length;SFX.pet();if(view==='home'&&act()&&!act().sleeping){hearts(2);hop()}toast(n===1?'Petted.':`Petted all ${n}. Nobody was left out.`);save();el.close();paintHome();return}
    const b=e.target.closest('[data-feedall]');if(b){const k=b.dataset.feedall;let n=0;for(const c of hungry.slice().sort((a,b)=>a.belly-b.belly))if(feedOne(c,k))n++;
      SFX.eat();if(view==='home'&&hungry.includes(act())){hearts(3);hop()}toast(n?`Fed ${n} with ${FOOD[k].n}.${n<hungry.length?' Ran out before everyone ate.':''}`:'Nobody ate.');save();el.close();paintHome();checkMedals()}})}

/* ---- mini game ---- */
function playGame(c=act()){if(c.sleeping){toast(c.name+' is asleep.');return}if(c.energy<12){toast(c.name+' is too tired to play. Let it rest.');return}
  let score=0,time=12,ended=false;
  const el=document.createElement('div');el.className='ov';el.innerHTML=`<div class="in"><div class="row" style="justify-content:space-between"><h3>Wisp chase</h3><span class="chip mono" id="wt">12s</span><span class="chip mono">Caught <b id="ws">0</b></span></div><p class="muted" style="margin:0">Tap the wisps before they fade. Pale blue ones are worth three.</p><div class="wisparea" id="wa"></div></div>`;$('#layer').appendChild(el);
  const wa=$('#wa',el);
  function spawn(){if(ended)return;const gold=Math.random()<.14,w=document.createElement('button');w.className='wisp'+(gold?' gold':'');w.setAttribute('aria-label','Wisp');w.style.left=(10+Math.random()*80)+'%';w.style.top=(12+Math.random()*76)+'%';let hit=false;
    const down=e=>{e.preventDefault();if(hit)return;hit=true;score+=gold?3:1;$('#ws',el).textContent=score;gold?SFX.gold():SFX.wisp();w.classList.add('pop');setTimeout(()=>w.remove(),250)};w.addEventListener('pointerdown',down);wa.appendChild(w);setTimeout(()=>{if(!hit)w.remove()},900)}
  const sp=setInterval(spawn,520),tm=setInterval(()=>{time--;$('#wt',el).textContent=time+'s';if(time<=0){clearInterval(sp);clearInterval(tm);ended=true;finish()}},1000);spawn();
  function finish(){const joy=Math.min(45,6+score*3),xp=score*3,gl=score;c.joy=Math.min(100,c.joy+joy);c.energy=Math.max(0,c.energy-14);c.belly=Math.max(0,c.belly-5);c.bond=Math.min(100,c.bond+Math.min(3,score*.4));S.glints+=gl;S.stats.plays++;evoCared(c);const r=giveXp(c,xp);save();SFX.win();
    $('.in',el).innerHTML=`<div class="center"><h3>${score>=14?'Excellent chaos':score>=7?'Respectable chasing':'A start'}</h3><p>${score} caught. Joy +${joy}, XP +${xp}, ${gl} glints.</p>${r.includes('lv')?`<p><b>${esc(c.name)} reached level ${c.lv}.</b></p>`:''}<div class="big-sprite">${draw(c.sp,'dizzy')}</div><button class="btn pri" id="done" style="margin-top:10px">Back home</button></div>`;
    $('#done',el).onclick=()=>{el.remove();petKey='';paintHome(true);setTemp('dizzy',3200);checkMedals();if(r.includes('lv'))SFX.lvl()}}}

/* ---- evolution ---- */
async function evolve(){const c=act(),from=c.sp,to=SP[from].evo;ac();
  const el=document.createElement('div');el.className='ov';el.innerHTML=`<div class="in center"><h3 id="et">Something is happening.</h3><div class="big-sprite" id="es">${draw(from,'ok')}</div></div>`;$('#layer').appendChild(el);
  SFX.evo();await sleep(700);$('#es',el).classList.add('flash');await sleep(550);
  c.sp=to;ensureMoves(c);evoReset(c);S.owned[to]=1;S.seen[to]=1;c.name=(c.name===SP[from].n)?SP[to].n:c.name;S.stats.evolves++;c.joy=100;c.belly=Math.max(c.belly,70);c.energy=Math.max(c.energy,60);
  $('#es',el).innerHTML=draw(to,'happy');$('#et',el).textContent=`${esc(SP[from].n)} became ${SP[to].n}!`;
  $('.in',el).insertAdjacentHTML('beforeend',`<p>${SP[to].lore}</p><button class="btn pri" id="done">Marvellous</button>`);$('#done',el).onclick=()=>{el.remove();petKey='';paintHome(true);checkMedals()};
  setSilas('Evolved. I took notes. Several were about me.');save()}

