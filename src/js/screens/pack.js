/* ============ PACK: everything you own, in one sheet ============ */
/* Opens over any screen. Pockets fill themselves from ITEMS, FOOD and CHARMS, so a new item needs no change here.
   Tap an item to see what it does and who could use it; giving it goes through the same rules as Feed and Heal. */
const CHARMS={charm:{n:'Coax Charm',i:'🧿',d:'Used in a wild encounter. Works best on tired creatures.'},gilded:{n:'Gilded Charm',i:'✦',get d(){return GILDED_D}}};
const packHas=k=>(S.inv[k]||0)>0;
const packThing=k=>ITEMS[k]||CHARMS[k]||FOOD[k];
const POCKETS=[
 ['Healing',()=>Object.keys(ITEMS)],
 ['Charms',()=>Object.keys(CHARMS)],
 ['Healing dishes',()=>Object.keys(FOOD).filter(isDish)],
 ['Food',()=>Object.keys(FOOD).filter(k=>!isDish(k))]
];
/* what item k would do for c right now: {ok, t: the line under its name, warn} */
function packFit(k,c){const pc=v=>Math.round(v*100)+'%',h=hpNow(c);
  if(ITEMS[k]){const it=ITEMS[k];if(itemFitsOut(k,c)){let to=c.worn&&it.revive?Math.max(h,it.revive):h;to=Math.min(1,to+(it.heal||0));return {ok:1,t:`HP ${pc(h)} → ${pc(to)}${c.worn&&to<HEAL.ready?', still worn out':''}`}}
    return {ok:0,t:it.revive&&!it.heal?'Not worn out':'Already at full HP'}}
  if(c.sleeping)return {ok:0,t:'Asleep'};
  if(c.belly>=96)return {ok:0,t:'Full'};
  const no=isDish(k)&&dishBlock(c,k);
  return {ok:1,t:`Belly ${Math.round(c.belly)} · ${isDish(k)?'HP '+pc(h):'Joy '+Math.round(c.joy)}`,warn:no||''}}
const packBtn=k=>k==='wick'?'Use':ITEMS[k]?'Heal':'Feed';
function packSheet(){let at=null,said='';catchUp();const el=openSheet('<div id="pk"></div>',()=>{paintHome();if(view==='den')renderDen($('#view'));if(view==='shop')renderShop($('#view'))});el.classList.add('packs');
  function paint(){const box=$('#pk',el);
    if(at&&!packHas(at))at=null;
    if(!at){const ps=POCKETS.map(([h,f])=>[h,f().filter(packHas)]).filter(x=>x[1].length);
      box.innerHTML=`<div class="pkh"><h3>Pack</h3><button class="btn sm ghost" data-close aria-label="Close the pack">✕</button></div>${said?`<p class="pksaid" role="status">${esc(said)}</p>`:''}
       ${ps.length?ps.map(([h,ks])=>`<div class="fgh">${h}</div><div class="pkg">${ks.map(k=>{const t=packThing(k);return `<button class="pkt" data-k="${k}"><span class="pi" aria-hidden="true">${t.i}</span><span class="pc mono">×${S.inv[k]}</span><span class="pn">${t.n}</span></button>`}).join('')}</div>`).join(''):'<p class="muted">Empty. There is a button in the bottom, but it is not one of ours.</p>'}
       <button class="btn" style="width:100%;margin-top:16px" data-shop>${ICON.shop}Buy more in the Shop</button>`;return}
    const k=at,t=packThing(k),usable=!CHARMS[k]&&(FOOD[k]||ITEMS[k].out);
    const row=c=>{const f=packFit(k,c),chip=FOOD[k]&&!isDish(k)?tasteChip(knownTaste(c.sp,k)):'';return `<div class="item"><span class="ic pic">${draw(c.sp,c.sleeping?'sleep':moodOf(c).k)}</span><span class="grow"><div class="nm">${esc(c.name)} ${chip}</div><div class="ds">${f.t}</div>${f.warn?`<div class="ds taste-warn">${f.warn}</div>`:''}</span><button class="btn sm${f.ok&&!f.warn?' pri':''}" data-give="${c.id}" ${f.ok?'':'disabled'} aria-label="${packBtn(k)} ${esc(c.name)}">${packBtn(k)}</button></div>`};
    const party=S.party.map(byId).filter(Boolean),den=usable?S.crea.filter(c=>!S.party.includes(c.id)).filter(c=>{const f=packFit(k,c);return f.ok&&!f.warn}).sort((a,b)=>FOOD[k]?a.belly-b.belly:hpNow(a)-hpNow(b)):[];
    box.innerHTML=`<div class="pkh"><button class="btn sm ghost" data-back>‹ Pack</button><button class="btn sm ghost" data-close aria-label="Close the pack">✕</button></div>
     <div class="pkd"><span class="pi" aria-hidden="true">${t.i}</span><div class="grow"><h3>${t.n} <span class="mono muted">×${S.inv[k]}</span></h3><p>${t.d}</p>${isDish(k)?`<p><b>${dishRule(k)}</b> Belly ${DISH.room} or lower.</p>`:FOOD[k]?`<p><b>Belly +${t.belly}, Joy +${t.joy}.</b></p>`:''}</div></div>
     ${said?`<p class="pksaid" role="status">${esc(said)}</p>`:''}
     ${usable?`<div class="fgh">Party</div><div class="list">${party.map(row).join('')}</div>${den.length?`<div class="fgh">In the Den</div><div class="list">${den.map(row).join('')}</div>`:''}`
      :`<p class="muted" style="margin:14px 0 10px">${CHARMS[k]?'You use this from the Coax button in a wild fight.':'You use this from the Item button in a fight.'}</p><button class="btn pri" style="width:100%" data-trials>${ICON.trials}Go to Trials</button>`}`}
  el.addEventListener('click',e=>{const q=a=>e.target.closest('['+a+']');let b;
    if(q('data-close')){el.close();return}
    if(q('data-shop')){el.close();route('shop');return}if(q('data-trials')){el.close();route('trials');return}
    if(q('data-back')){at=null;said='';SFX.tap();paint();return}
    if(b=q('data-k')){ac();at=b.dataset.k;said='';SFX.tap();paint();$('.box',el).scrollTop=0;return}
    if((b=q('data-give'))&&!b.disabled){ac();catchUp();const c=byId(b.dataset.give),k=at;if(!c)return;
      const r=ITEMS[k]?useItemOut(k,c):feedOne(c,k);if(!r)return;(ITEMS[k]?SFX.buff:SFX.eat)();said=FOOD[k]&&!isDish(k)?`${c.name}: ${r}`:r;save();checkMedals();paint()}});
  paint();return el}
