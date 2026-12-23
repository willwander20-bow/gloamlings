/* ============ DEN ============ */
const EGG_H={wild:6,boss:8};
function maybeEgg(kind,z){S.eggs=S.eggs||[];if(S.eggs.length>=3||Math.random()>(kind==='boss'?.6:.12))return null;const e={id:uid(),sp:spawnEgg(z,{time:new Date(),cleared:S.cleared}),at:Date.now()+EGG_H[kind]*3.6e6,ping:false};S.eggs.push(e);return e}
function timeLeft(ms){const tm=Math.max(1,Math.ceil(ms/6e4)),h=Math.floor(tm/60),mi=tm%60;return h>0?h+'h '+mi+'m':mi+'m'}
function paintEggs(){const el=$('#eggs');if(!el||view!=='den')return;const es=S.eggs||[];if(!es.length){el.innerHTML='';return}const now=Date.now();
  el.innerHTML=`<h3 class="gsh">Eggs <span>${es.length} of 3</span></h3><div class="grid sm">${es.map(e=>{const left=e.at-now,ready=left<=0;return `<button class="cc sm egc ${ready?'ready':''}" data-egg2="${e.id}" ${ready?'':'disabled'} ><div class="sp">${eggArt(SP[e.sp].t,ready)}</div><div class="nm">${ready?'Ready':'Egg'}</div><span class="mt">${ready?'Tap to hatch':timeLeft(left)+' left'}</span></button>`}).join('')}</div>`}
function hatchEgg(id){const e=(S.eggs||[]).find(x=>x.id===id);if(!e||e.at>Date.now())return;if(denFull()){toast(denFullMsg(),1);return}
  hatchFlow(e.sp,'',nm=>{S.eggs=S.eggs.filter(x=>x.id!==id);return newCreature(e.sp,1,{name:nm,bond:10})})}
/* Tap it open, meet it, name it. make(name) uses the egg up and returns the creature. note: a line about where it came from;
   then(c): what happens once it is in the Den; col: the egg's colour. */
function hatchFlow(sp,note,make,then,col){const t=SP[sp].t,el=document.createElement('div');el.className='ov rays';el.id='hz';$('#layer').appendChild(el);let taps=0;
  el.innerHTML=`<div class="in center"><h3>Something is moving</h3><p class="muted" style="margin:0">Tap the egg. Gently. It can tell.</p><button class="egg" id="eg" style="width:190px;margin:0 auto" aria-label="Tap the egg">${eggArt(t,false,col)}</button><div class="mono muted" id="ec">0 / 6</div></div>`;
  const eg=$('#eg',el);eg.onclick=async()=>{taps++;$('#ec',el).textContent=taps+' / 6';fx(eg,'wob');SFX.tap();tone(300+taps*60,.12,'triangle',.06);
    if(taps>=6){eg.onclick=null;eg.innerHTML=eggArt(t,true,col);await sleep(500);SFX.hatch();crySoon(sp+':glad');eg.classList.add('flash');await sleep(700);
      el.innerHTML=`<div class="in center"><div class="big-sprite">${draw(sp,'happy')}</div><h3>It's a ${SP[sp].n}.</h3>${note?`<p style="margin:0">${note}</p>`:''}<p class="muted" style="margin:0">${SP[sp].lore}</p><input class="txt" id="nin" maxlength="14" value="${SP[sp].n}" aria-label="Give it a name"><button class="btn pri" id="go">Welcome it</button></div>`;playCry(sp,'glad',$('.big-sprite',el));
      $('#nin',el).select();let met=false;const go=()=>{if(met)return;met=true;const c=make($('#nin',el).value.trim().slice(0,14)||SP[sp].n);S.crea.push(c);S.stats.hatched=(S.stats.hatched||0)+1;save();el.remove();checkMedals();route('den');if(then)then(c)};$('#go',el).onclick=go;$('#nin',el).onkeydown=ev=>{if(ev.key==='Enter')go()}}}}
/* one small card per creature: who, how strong, how hurt. Used by the Den. */
function denCard(c){const md=moodOf(c),sp=SP[c.sp],pi=S.party.indexOf(c.id),st=c.worn?'Worn out':canEvolve(c)?'Can evolve':md.label,k=c.worn||md.k==='sad'?'bad':canEvolve(c)||md.k==='happy'?'good':'';
  return `<div class="cc sm ${c.id===S.active?'active':''}" data-open="${c.id}" role="button" tabindex="0">${pi===0?'<span class="pbadge">Lead</span>':c.id===S.active?'<span class="pbadge">Home</span>':''}<div class="sp">${draw(c.sp,c.worn?'dizzy':md.k==='sleep'?'sleep':'ok')}</div><div class="nm">${esc(c.name)}</div><div class="lv">${scBadge(sp.sc,true)}Lv ${c.lv}</div>${miniBar(hpNow(c)*100)}<div class="mt pw ${k}">${st}</div></div>`}
function renderDen(m){const party=S.party.map(byId).filter(Boolean),rest=S.crea.filter(c=>!S.party.includes(c.id)&&!isAway(c)).sort((a,b)=>b.lv-a.lv);
  m.innerHTML=`<div class="sectionh"><h2>Den${guideQ('befriend','befriending and the Den')}</h2><button class="btn sm" id="editParty">Edit party</button></div><div id="eggs"></div><div id="nest"></div><div id="trips"></div><div id="dg">
   <h3 class="gsh">Party <span>${party.length} of 3</span></h3><div class="grid sm">${party.map(denCard).join('')}</div>
   <h3 class="gsh">Resting here <span>${S.crea.length} of ${roomCap('den')} in the Den</span></h3>${denFull()?`<p class="muted" style="margin:-4px 0 10px;font-size:13px">${esc(denFullMsg())}</p>`:''}${rest.length?`<div class="grid sm">${rest.map(denCard).join('')}</div>`:'<p class="muted">Nobody yet. Coax a wild Gloamling to join you and it moves in here.</p>'}</div>`;paintEggs();paintNest();paintTrips();$('#nest').onclick=nestClick;$('#trips').onclick=tripClick;$('#eggs').onclick=e=>{const b=e.target.closest('[data-egg2]');if(b&&!b.disabled)hatchEgg(b.dataset.egg2)};
  $('#editParty').onclick=()=>{ac();partyEditor()};
  const g=$('#dg');
  g.onclick=e=>{const o=e.target.closest('[data-open]');if(o)denDetail(o.dataset.open)};
  g.onkeydown=e=>{if(e.key==='Enter'){const o=e.target.closest('[data-open]');if(o&&e.target===o)denDetail(o.dataset.open)}}}
/* ---- party rules (1 to 3, slot order sets the lead) ---- */
function partyAdd(id){if(S.party.includes(id))return true;if(isAway(byId(id))){toast(nestAway(byId(id))?'It is away with its mate.':'It is out on an expedition.');return false}if(S.party.length>=3){toast('Party is full. Remove one first.');return false}S.party.push(id);return true}
function partyRemove(id){const i=S.party.indexOf(id);if(i<0)return true;if(S.party.length<=1){toast('You need at least one in the party.');return false}S.party.splice(i,1);if(S.active===id)S.active=S.party[0];return true}
function partyMove(id,d){const i=S.party.indexOf(id),j=i+d;if(i<0||j<0||j>=S.party.length)return;[S.party[i],S.party[j]]=[S.party[j],S.party[i]]}
function rerender(){if(view==='home')renderHome($('#view'));else if(view==='den')renderDen($('#view'));else if(view==='trials')renderTrials($('#view'))}
/* ---- party editor: three slots, add, remove, reorder, compare ---- */
function partyEditor(){let picking=false;const el=openSheet('<div id="pe"></div>',rerender);
  const KS=[['hp','HP'],['atk','Atk'],['def','Def'],['spd','Spd']];
  function paint(){const box=$('#pe',el),ps=S.party.map(byId).filter(Boolean);
    if(picking){const pool=S.crea.filter(c=>!S.party.includes(c.id)&&!isAway(c)).sort((a,b)=>b.lv-a.lv);
      box.innerHTML=`<h3>Add to party</h3>${pool.length?`<div class="list">${pool.map(c=>{const sp=SP[c.sp];return `<button class="item" data-add="${c.id}"><span class="ic pic">${draw(c.sp,c.sleeping?'sleep':'ok')}</span><span class="grow"><div class="nm">${esc(c.name)} ${scTag(sp.sc)}</div><div class="ds mono">${c.sleeping?'Asleep · ':''}${c.worn?'Worn out · ':''}Lv ${c.lv} · ${KS.map(([k,l])=>l+' '+stat(c.sp,c.lv,k,c.bred)).join(' · ')}</div></span></button>`}).join('')}</div>`:'<p class="muted">Everyone you have is already in the party.</p>'}<div style="height:12px"></div><button class="btn" style="width:100%" data-back>Back</button>`;return}
    const best={};for(const[k]of KS)best[k]=Math.max(...ps.map(c=>stat(c.sp,c.lv,k,c.bred)));
    box.innerHTML=`<h3>Party</h3><p class="muted" style="margin:-4px 0 10px;font-size:13px">Up to three. Slot 1 leads every fight; the rest follow in order. Highest stat in each column is marked. Sleeping creatures sit fights out; one woken for a fight starts groggy.</p>
     <div class="pslots">${[0,1,2].map(i=>{const c=ps[i];if(!c)return `<div class="pslot empty"><span class="slot mono">Slot ${i+1}</span><button class="btn sm" data-pick ${S.crea.length>ps.length?'':'disabled'}>+ Add</button></div>`;
       const sp=SP[c.sp],md=moodOf(c);return `<div class="pslot"><div class="row" style="gap:10px;align-items:center;flex-wrap:nowrap"><span class="ic pic">${draw(c.sp,c.sleeping?'sleep':md.k)}</span><span class="grow" style="min-width:0"><span class="slot mono">${i===0?'Lead':'Slot '+(i+1)}</span><div class="nm">${esc(c.name)}</div><div class="row" style="gap:6px">${scTag(sp.sc)}<span class="mt mono">Lv ${c.lv}</span><span class="mt">${c.sleeping?'Asleep · sits out fights':c.worn?'Worn out · sits out fights':md.label}</span>${c.sleeping?`<button class="btn sm" data-wake="${c.id}" aria-label="Wake ${esc(c.name)}">Wake</button>`:''}</div></span>
         <span class="pctl"><button class="btn sm ghost" data-up="${c.id}" aria-label="Move ${esc(c.name)} up" ${i===0?'disabled':''}>↑</button><button class="btn sm ghost" data-dn="${c.id}" aria-label="Move ${esc(c.name)} down" ${i===ps.length-1?'disabled':''}>↓</button><button class="btn sm ghost" data-rm="${c.id}" aria-label="Remove ${esc(c.name)}" ${ps.length<=1?'disabled':''}>✕</button></span></div>
         <div class="stat4 sm">${KS.map(([k,l])=>{const v=stat(c.sp,c.lv,k,c.bred);return `<div class="${ps.length>1&&v===best[k]?'top':''}"><b>${v}</b><span>${l}</span></div>`}).join('')}</div>
         <div class="row" style="gap:5px">${ensureMoves(c).moves.map(k=>mvTag(k,c)).join('')}</div></div>`}).join('')}</div>
     <div class="foot"><button class="btn pri grow" data-close>Done</button></div>`}
  el.addEventListener('click',e=>{const t=a=>e.target.closest('['+a+']');let b;
    if(t('data-close')){el.close();return}if(t('data-pick')){picking=true;paint();return}if(t('data-back')){picking=false;paint();return}
    if(b=t('data-wake')){const c=byId(b.dataset.wake);if(c&&c.sleeping){toggleRest(c);SFX.tap()}paint();return}
    if(b=t('data-add')){if(partyAdd(b.dataset.add)){SFX.tap();save()}picking=false;paint();return}
    if(b=t('data-rm')){if(partyRemove(b.dataset.rm)){SFX.tap();save()}paint();return}
    if(b=t('data-up')){partyMove(b.dataset.up,-1);SFX.tap();save();paint();return}
    if(b=t('data-dn')){partyMove(b.dataset.dn,1);SFX.tap();save();paint()}});
  paint()}
function denDetail(id){const c=byId(id);if(!c)return;if(tripOf(c))return tripBack(c)?tripHome(c):tripAway(c);if(nestAway(c))return;const sp=SP[c.sp],md=moodOf(c);const ms=ensureMoves(c).moves,inP=S.party.includes(c.id);
  const el=openSheet(`<div class="big-sprite" style="width:min(48%,190px)">${draw(c.sp,md.k)}</div><h3 class="center" style="margin-top:6px">${esc(c.name)}${cryBtn(c.sp)}</h3><div class="center muted" style="margin-bottom:10px">${scTag(sp.sc)} ${esc(sp.n)}, level ${c.lv}. ${c.worn?"Worn out":md.label}${inP?', '+(S.party[0]===c.id?'party lead':'in the party'):''}.</div>
   <div class="stat4"><div><b>${stat(c.sp,c.lv,'hp',c.bred)}</b><span>HP</span></div><div><b>${stat(c.sp,c.lv,'atk',c.bred)}</b><span>Atk</span></div><div><b>${stat(c.sp,c.lv,'def',c.bred)}</b><span>Def</span></div><div><b>${stat(c.sp,c.lv,'spd',c.bred)}</b><span>Spd</span></div></div>
   ${bredNote(c)}
   <div style="margin:12px 0">${needsHtml(c)}${hpNote(c)?`<div class="note">${hpNote(c)}</div>`:''}<div class="meters" style="margin-top:10px">${bar('XP',c.lv>=MAX_LV?100:c.xp/xpNeed(c.lv)*100,'xp')}${bar('Bond',c.bond,'bond')}</div></div>
   <div class="acts" style="margin-bottom:12px"><button class="btn" data-cf>${ICON.feed}Feed</button><button class="btn" data-cp>${ICON.play}Pet</button><button class="btn" data-cr>${ICON.rest}${c.sleeping?'Wake':'Rest'}</button><button class="btn" data-ch ${hpNow(c)<1?'':'disabled'}>${ICON.heal}Heal</button></div>
   <div class="row" style="gap:6px;margin-bottom:10px;align-items:center">${ms.map(k=>mvTag(k,c)).join('')}<button class="btn sm" data-mvs style="flex:1 1 100%">Choose moves${c.newMv&&c.newMv.length?' (new)':''}</button></div>
   ${evoBlock(c)}
   <p class="muted" style="font-size:13px;margin:0 0 6px">${sp.lore}</p><p class="muted" style="font-size:13px;margin:0 0 12px">${c.favKnown?'Favourite food: '+FOOD[c.fav].n+'.':'Favourite food: still a mystery. Try a few.'}</p>
   <div class="row"><button class="btn pri grow" data-pt>${inP?'Remove from party':'Add to party'}</button><button class="btn grow" data-v ${c.id===S.active?'disabled':''}>${c.id===S.active?'At home':'Bring home'}</button><button class="btn" data-rn="${c.id}">Rename</button></div>
   ${tripSlots()&&!inP&&c.id!==S.active?`<button class="btn" style="width:100%;margin-top:8px" data-tr>Send on an expedition</button>`:''}
   <div class="row" style="margin-top:8px"><button class="btn ghost sm" data-rel="${c.id}" id="rel">Release</button></div>`);
  const again=()=>{el.remove();if(view==='den')renderDen($('#view'));denDetail(id)};
  el.addEventListener('click',e=>{if(e.target.closest('[data-close]'))el.close();
    if(e.target.closest('[data-cf]')){ac();feedSheet(c,again);return}
    if(e.target.closest('[data-cp]')){ac();if(c.sleeping){toast('Let it sleep.');return}if(!petOne(c))toast('It had one lately. Pets count every ten minutes.');save();again();petCry(c,[...document.querySelectorAll('.sheet .big-sprite')].pop());return}
    if(e.target.closest('[data-bp]')){ac();el.remove();bredPick(c,()=>{rerender();denDetail(id)});return}
    if(e.target.closest('[data-mvs]')){ac();el.remove();movePicker(c,()=>denDetail(id));return}
    if(e.target.closest('[data-cr]')){ac();toggleRest(c);again();return}
    if(e.target.closest('[data-ch]')){ac();el.remove();healSheet(c,()=>{if(view==='den')renderDen($('#view'));denDetail(id)});return}
    if(e.target.closest('[data-pt]')){if(inP?partyRemove(id):partyAdd(id)){SFX.tap();save();again()}return}
    if(e.target.closest('[data-tr]')){const no=tripFull()||tripBlock(c);if(no){toast(no);return}el.remove();tripSheet(id);return}
    if(e.target.closest('[data-v]')){S.active=id;save();el.close();toast(c.name+(inP?' is home.':' is visiting home.'));route('home');return}
    const r=e.target.closest('[data-rn]');if(r){el.close();renameDlg(r.dataset.rn)}
    const rl=e.target.closest('[data-rel]');if(rl){if(S.crea.filter(x=>!isAway(x)).length<=1){toast('You can’t release your only Gloamling.');return}if(rl.dataset.sure){const i=S.crea.findIndex(x=>x.id===id);S.crea.splice(i,1);S.party=S.party.filter(x=>x!==id);if(!S.party.length)S.party=[S.crea.find(x=>!isAway(x)).id];if(S.active===id)S.active=S.party[0];save();el.close();toast('Released. It looked back once.');renderDen($('#view'))}else{rl.dataset.sure=1;rl.textContent='Tap again to release for good';rl.classList.remove('ghost')}}})}
function renameDlg(id){const c=byId(id);const el=openSheet(`<h3>Rename</h3><input class="txt" id="rnin" maxlength="14" value="${esc(c.name)}" aria-label="Name"><div class="row" style="margin-top:12px"><button class="btn pri grow" id="rok">Save</button><button class="btn" data-close>Cancel</button></div>`);const i=$('#rnin',el);i.focus();i.select();
  const ok=()=>{const v=i.value.trim().slice(0,14);if(v){c.name=v;save();el.close();if(view==='home')paintHome(true);else if(view==='den')renderDen($('#view'))}};$('#rok',el).onclick=ok;i.onkeydown=e=>{if(e.key==='Enter')ok()};el.addEventListener('click',e=>{if(e.target.closest('[data-close]'))el.close()})}

/* ---- moves: four equipped out of everything learned ---- */
const mvScOf=(k,c)=>moveSc(MV[k],{sc:SP[c.sp].sc,inh:c.bred&&c.bred.sc});/* the school a move of c's shows and hits as */
function mvTag(k,c){const m=MV[k];return `<span class="tag" style="background:${m.t==='neutral'?'var(--mute-bg)':SC[mvScOf(k,c)].c}">${esc(mvName(k,c.sp))}</span>`}
function mvLine(m){return m.p?`Power ${m.p} · Acc ${m.a}`:esc(m.d||'Utility')}
function movePicker(c,onClose){ensureMoves(c);const fresh=new Set(c.newMv||[]);delete c.newMv;save();
  const el=openSheet('<div id="mp"></div>',onClose);
  const paint=()=>{const eq=c.moves;
    $('#mp',el).innerHTML=`<h3>${esc(c.name)}'s moves</h3><p class="muted" style="margin:-4px 0 10px;font-size:13px">Four go into battle. Tap to equip or unequip. ${eq.length}/4 equipped.</p>
    <div class="list">${c.learned.map(k=>{const m=MV[k],sc=mvScOf(k,c),on=eq.includes(k),full=!on&&eq.length>=4;
      return `<button class="item" data-mk="${k}" ${full?'aria-disabled="true"':''} style="${on?'outline:2px solid var(--accent);':''}${full?'opacity:.55':''}"><span class="ic" style="background:${m.t==='neutral'?'var(--mute-bg)':SC[sc].c};color:#fff;font-weight:700">${on?eq.indexOf(k)+1:''}</span><span class="grow"><div class="nm">${esc(mvName(k,c.sp))}${fresh.has(k)?' <span class="tag" style="background:var(--good)">New</span>':''}</div><div class="ds">${m.t==='neutral'?'Neutral':SC[sc].n} · ${mvLine(m)}</div></span></button>`}).join('')}</div>
    <p class="muted" id="mpn" style="font-size:12.5px;min-height:1em;margin:8px 0 0"></p>
    <div class="foot"><button class="btn pri grow" data-close>Done</button></div>`};
  el.addEventListener('click',e=>{if(e.target.closest('[data-close]')){el.close();return}const b=e.target.closest('[data-mk]');if(!b)return;const k=b.dataset.mk,i=c.moves.indexOf(k);
    if(i>=0){if(c.moves.length<=1){$('#mpn',el).textContent='Keep at least one move.';return}c.moves.splice(i,1)}
    else{if(c.moves.length>=4){$('#mpn',el).textContent='Four already. Unequip one first.';return}c.moves.push(k)}
    SFX.tap();save();paint()});
  paint();return el}
