/* ============ the Night Road ============ */
/* S.road is the walk in progress, and is gone when it ends:
   {ids, hp:{id: share}, n: steps cleared, pot:{xp,gl}, b:{boost: copies}, save: Second Winds left, used: items used, top: level it is scaled to,
    next: the foes waiting, offer: boosts to choose from (null once chosen), dare: true when the next step pays more}.
   The walk keeps its own HP, so closing the game between fights is safe and rests nobody. A walk left mid-fight counts as a fall, as a boss does.
   S.roadBest is the longest walk; S.roadGift[n] marks a first-time gift as given. Numbers and boosts: data/late.js. */
const roadXp=(lv,n,mul=1)=>Math.round(foeXp(lv)*(ROAD.xp[0]+ROAD.xp[1]*n)*mul);
const roadGuard=n=>n%ROAD.guard.every===0;
/* the foes of step n (1 is the first) for a party whose strongest is level top. dare: a level bump. */
function roadFoes(n,top,dare=0){const lv=clamp(Math.floor(top+ROAD.lv+ROAD.per*(n-1))+dare,2,MAX_LV),over=Math.max(0,top+ROAD.lv+ROAD.per*(n-1)+dare-MAX_LV),edge=1+ROAD.edge*(n-1)+over*.03+Math.max(0,n-ROAD.steep[0])*ROAD.steep[1],ks=grownAt(lv);
  const one=(e,l)=>({sp:pick(ks),lv:l,edge:+(edge*e).toFixed(3)});
  if(!roadGuard(n))return [one(1,lv)];
  const k=pick(Object.keys(TRAITS));return [one(.92,Math.max(2,lv-2)),Object.assign(one(ROAD.guard.edge,lv),{k})]}
/* what the boosts add up to, in the shape the fight reads (js/traits.js) */
function roadTraits(b){const o={},add=(k,m)=>{let v=0;for(const x in b)if(BOONS[x]&&BOONS[x][k])v+=BOONS[x][k]*b[x];if(v)o[k]=m(v)};
  for(const k of ['out','own','first','low'])add(k,v=>1+v);add('in',v=>Math.max(.4,1-v));add('drain',v=>v);add('spd',v=>1+v);return o}
/* three different boosts worth offering right now */
function roadOffer(R){const up=R.ids.filter(i=>R.hp[i]>0),down=R.ids.length-up.length,hurt=up.some(i=>R.hp[i]<.9),w={};
  for(const k in BOONS){const x=BOONS[k];if(x.max&&(R.b[k]||0)>=x.max)continue;if(x.revive&&!down)continue;if(x.heal&&!hurt)continue;if((x.purse||x.coin)&&!R.pot.xp)continue;w[k]=x.w}
  const out=[];while(out.length<3&&Object.keys(w).length){const k=pickW(w);out.push(k);delete w[k]}return out}
/* takes boost k; returns a line about what happened */
function roadTake(R,k){const x=BOONS[k],up=()=>R.ids.filter(i=>R.hp[i]>0);R.offer=null;
  if(!x.one){R.b[k]=(R.b[k]||0)+1;if(x.save)R.save=(R.save||0)+x.save;return ''}
  const pot=v=>{R.pot.xp=Math.round(R.pot.xp*(1+v));R.pot.gl=Math.round(R.pot.gl*(1+v))};
  if(x.heal){up().forEach(i=>{R.hp[i]=Math.min(1,R.hp[i]+x.heal)});return 'Warm all the way down.'}
  if(x.revive){const i=R.ids.find(j=>!(R.hp[j]>0));if(i)R.hp[i]=x.revive;return i&&byId(i)?`${byId(i).name} is back on its feet.`:''}
  if(x.purse){pot(x.purse);return 'Nobody around to give it back to.'}
  if(x.dare){R.dare=true;R.next=roadFoes(R.n+1,R.top,x.dare[0]);return 'Something up ahead heard that.'}
  if(x.coin){if(Math.random()<.5){pot(x.coin[0]);return 'Heads.'}up().forEach(i=>{R.hp[i]=Math.max(.02,R.hp[i]*(1-x.coin[1]))});return 'Tails.'}
  return ''}
/* step cleared: hp is {id: share} after the fight. Fills the pot, moves on, and rolls the next foes and boosts. */
function roadStep(R,foes,hp){const n=R.n+1,mul=(roadGuard(n)?ROAD.guard.pot:1)*(R.dare?BOONS.dare.dare[1]:1),lv=foes[foes.length-1].lv;
  R.n=n;R.pot.xp+=roadXp(lv,n,mul);R.pot.gl+=Math.round(winPay(lv)*ROAD.gl*mul);R.dare=false;Object.assign(R.hp,hp);
  const rest=BOONS.fire.rest*(R.b.fire||0);if(rest)for(const i of R.ids)if(R.hp[i]>0)R.hp[i]=Math.min(1,R.hp[i]+rest);
  R.next=roadFoes(n+1,R.top);R.offer=roadOffer(R)}
function roadNew(cs){const top=Math.max(...cs.map(c=>c.lv)),R={ids:cs.map(c=>c.id),hp:{},n:0,pot:{xp:0,gl:0},b:{},save:0,used:0,top,dare:false};
  for(const c of cs)R.hp[c.id]=hpOf(c);R.next=roadFoes(1,top);R.offer=roadOffer(R);return R}
/* gifts for getting this far for the first time: returns {item: count} */
function roadGifts(n){const g={};S.roadGift=S.roadGift||{};for(const k in ROAD.gifts)if(+k<=n&&!S.roadGift[k]){S.roadGift[k]=Date.now();for(const i in ROAD.gifts[k])g[i]=(g[i]||0)+ROAD.gifts[k][i]}
  for(const i in g)S.inv[i]=(S.inv[i]||0)+g[i];return g}

/* ---- keeping the walk and the party in step ---- */
/* the walk's HP is the party's HP while it lasts, however long the game was closed */
function roadSync(){const R=S.road;if(!R)return false;const ok=Array.isArray(R.ids)&&R.ids.length&&R.ids.every(i=>byId(i)&&!byId(i).trip&&!nestAway(byId(i)))&&R.hp&&R.pot&&R.b&&Array.isArray(R.next)&&R.next.every(f=>f&&SP[f.sp])&&(!R.offer||R.offer.every(k=>BOONS[k]));
  if(!ok){delete S.road;return false}
  S.party=R.ids.slice();for(const i of R.ids){const c=byId(i),h=clamp(+R.hp[i]||0,0,1);c.hpf=h;c.sleeping=false;if(h>0)delete c.worn;else c.worn=true}return true}
/* a fight on the road begins (js/battle.js): boosts on, used items counted */
function roadArm(){const R=S.road,t=roadTraits(R.b);B.items=R.used;for(const b of B.party){b.tr=Object.assign({},t);if(t.spd)b.spd=Math.round(b.spd*t.spd)}}
const roadSaves=()=>B&&B.road&&S.road&&S.road.save>0;
/* ends the walk: share of the pot, XP for everyone who walked. Returns what to show. */
function roadPay(share){const R=S.road,xp=Math.round(R.pot.xp*share),gl=Math.round(R.pot.gl*share),was={},ups=[],first=R.n>(S.roadBest||0);
  const gifts=roadGifts(R.n);if(first)S.roadBest=R.n;delete S.road;S.glints+=gl;
  for(const i of R.ids){const c=byId(i);if(!c)continue;was[i]={lv:c.lv,pc:c.lv>=MAX_LV?100:c.xp/xpNeed(c.lv)*100};if(xp)giveXp(c,xp).filter(x=>x.startsWith('learn:')).forEach(x=>ups.push(`${c.name} learned ${x.slice(6)}.`))}
  save();return {xp,gl,was,ups,gifts,first,n:R.n,ids:R.ids}}

/* ---- fight results (called from victory and defeat in js/battle.js) ---- */
function roadWon(){const R=S.road,hp={};for(const b of B.party){const c=byId(b.ref.id);if(!c)continue;hp[c.id]=b.fainted||b.hp<=0?0:b.hp/b.maxHp;
    if(b.used)evoWon(c);c.energy=Math.max(0,c.energy-ROAD.cost.energy);c.belly=Math.max(0,c.belly-ROAD.cost.belly);if(!b.fainted&&b.used)c.bond=Math.min(100,c.bond+.8)}
  R.used=B.items||0;S.stats.wins++;roadStep(R,R.next,hp);const el=$('#bt');if(el)el.remove();B=null;roadSync();save();roadScreen('Step '+R.n+' is behind you.')}
function roadLost(){S.stats.losses=(S.stats.losses||0)+1;roadEnd(ROAD.fall)}
/* the game was closed mid-fight (fightLeftOpen in js/stakes.js) */
function roadLeftOpen(){if(!roadSync())return;for(const i of S.road.ids){const c=byId(i);c.hpf=0;c.worn=true}const o=roadPay(ROAD.fall);
  toast(`You left the Night Road in the middle of a fight, so it kept half: +${o.xp} XP and +${o.gl} glints.`,1)}
function roadEnd(share){const o=roadPay(share),fell=share<1;checkMedals();
  let el=$('#bt');if(!el){el=document.createElement('div');el.id='bt';el.className='ov fight';el.innerHTML='<div class="bt"></div>';$('#layer').appendChild(el)}document.querySelectorAll('.ov.road').forEach(x=>x.remove());
  const cs=o.ids.map(byId).filter(Boolean),pc=c=>c.lv>=MAX_LV?100:c.xp/xpNeed(c.lv)*100,gk=Object.keys(o.gifts);if(!fell)SFX.win();
  resultScreen({z:REGIONS[0],phase:'night',lost:fell,title:fell?'The road wins':'Home before dawn',cast:cs.map(c=>draw(c.sp,c.worn?'dizzy':'happy')),hop:!fell,
   body:`<p>${o.n?`<b>${o.n} step${o.n===1?'':'s'}</b>${o.first?', your longest walk yet':`. Your longest is ${S.roadBest}`}.`:'Not a single step. It happens to the road, too.'}${fell&&o.n?' The road kept half of what you had.':''}${fell?' Your party is worn out: let them rest or heal them before the next fight.':''}</p>
    <div class="loot"><span><i class="glint"></i>+${o.gl}</span><span>+${o.xp} XP each</span></div>
    <div class="xrows">${cs.map(c=>{const w=o.was[c.id],up=c.lv>w.lv;return `<div class="xrow"><span class="nm">${esc(c.name)}</span><span class="${up?'lvup':'muted'}">Lv ${c.lv}${up?' ▲':''}</span><div class="bar xp"><i data-to="${pc(c)}" style="width:${up?0:w.pc}%"></i></div></div>`}).join('')}</div>
    ${gk.length?`<p>For walking further than ever before: <b>${andList(gk.map(k=>o.gifts[k]+' '+packThing(k).n+(o.gifts[k]>1?'s':'')))}</b>.</p>`:''}
    ${o.ups.length?`<div class="muted">${o.ups.map(esc).join('<br>')}</div>`:''}${cs.some(canEvolve)?'<p><b>Someone is ready to evolve.</b></p>':''}
    ${cs.filter(c=>c.newMv&&c.newMv.length).map(c=>`<button class="btn" data-mvpick="${c.id}">${esc(c.name)} learned a move: choose moves</button>`).join('')}`,
   foot:'<button class="btn pri" id="bdone">Back to the fen</button>'});
  setTimeout(()=>document.querySelectorAll('#bt .xrow i').forEach(i=>{i.style.width=i.dataset.to+'%'}),350);
  $('#bt').querySelectorAll('[data-mvpick]').forEach(b=>b.onclick=()=>{const c=byId(b.dataset.mvpick);if(c)movePicker(c,()=>b.remove())});$('#bdone').onclick=endBattle}

/* ---- screens ---- */
/* the card on Trials */
function roadCard(){if(!lateOpen())return '';const b=S.roadBest||0;
  return `<button class="item kcard roadc" data-road><span class="roadi" aria-hidden="true">${scenery('gloam',{band:1,phase:'night'})}</span><span class="grow"><div class="nm">The Night Road</div><div class="ds">${b?`Longest walk: ${b} step${b===1?'':'s'}`:'Something new, and very dark'}</div></span></button>`}
function roadIntro(){catchUp();const ps=S.party.map(byId).filter(Boolean),fit=ps.filter(canFight),nx=Object.keys(ROAD.gifts).map(Number).find(k=>!(S.roadGift||{})[k]);
  const el=openSheet(`<div class="mband">${scenery('gloam',{band:1,phase:'night'})}</div><h3 style="margin-top:10px">The Night Road${guideQ('road','the Night Road')}</h3><p class="muted" style="margin:-2px 0 10px">"${pick(ROAD_SAY)}"</p>
   <ul class="roadr"><li>One fight after another, a little harder each time. Every ${ROAD.guard.every}th step, an old one is waiting.</li><li>After each step you choose one boost of three. They last until you are home.</li><li>Nobody rests on the road. HP carries over, and you get ${ROAD.items} items for the whole walk.</li><li>Winnings go in a pot. Go home and you keep all of it. Fall and you keep half. Closing the game mid-fight counts as falling.</li></ul>
   ${nx?`<p class="note">First time you clear step ${nx}: ${andList(Object.entries(ROAD.gifts[nx]).map(([k,n])=>n+' '+packThing(k).n+(n>1?'s':'')))}.</p>`:''}
   <div class="list" style="margin:12px 0">${ps.map(c=>`<div class="item"><span class="ic pic">${draw(c.sp,c.sleeping?'sleep':c.worn?'dizzy':moodOf(c).k)}</span><span class="grow"><div class="nm">${esc(c.name)} <span class="mono muted" style="font-size:12px">Lv ${c.lv}</span></div><div class="ds">${c.sleeping?'Asleep, stays behind':c.worn?'Worn out, stays behind':Math.round(hpNow(c)*100)+'% HP'}</div></span></div>`).join('')}</div>
   <div class="foot"><button class="btn grow" data-ed>Edit party</button><button class="btn pri grow" data-go ${fit.length?'':'disabled'}>Set off</button></div>`);
  el.addEventListener('click',e=>{if(e.target.closest('[data-ed]')){el.close();partyEditor();return}if(!e.target.closest('[data-go]'))return;
    const cs=S.party.map(byId).filter(c=>c&&canFight(c));if(!cs.length)return;el.remove();S.road=roadNew(cs);roadSync();save();SFX.tap();roadScreen()})}
const roadFoeLine=f=>{const s=SP[f.sp];return `<span class="bfoe"><span class="ic pic">${S.seen[f.sp]?draw(f.sp,'fierce'):'<span class="muted" style="font-size:24px">?</span>'}</span><b>${S.seen[f.sp]?esc(s.n):'???'}</b><small>${scBadge(s.sc)} Lv ${f.lv}</small></span>`};
/* between two fights: choose a boost, then walk on or go home */
function roadScreen(note=''){if(!roadSync())return false;const R=S.road;document.querySelectorAll('.ov.road').forEach(x=>x.remove());playMusic('home',1);
  const el=document.createElement('div');el.className='ov road';$('#layer').appendChild(el);
  const boon=k=>{const x=BOONS[k],n=R.b[k]||0;return `<button class="item" data-boon="${k}"><span class="ic">${ico(x.ic)}</span><span class="grow"><div class="nm">${x.n}${n?` <span class="muted mono" style="font-size:12px">×${n} so far</span>`:''}</div><div class="ds">${x.d}</div></span></button>`};
  const paint=()=>{const have=Object.keys(R.b),g=roadGuard(R.n+1),f=R.next,tr=f[f.length-1].k,mul=(g?ROAD.guard.pot:1)*(R.dare?BOONS.dare.dare[1]:1);
    el.innerHTML=`<div class="roadsky">${scenery('gloam',{bare:1,phase:'night'})}</div><div class="in">
     <div class="roadh"><h2>The Night Road</h2><div class="muted">${R.n?`${R.n} step${R.n===1?'':'s'} walked`:'The first step'}</div></div>
     <div class="loot roadp"><span><i class="glint"></i>${R.pot.gl}</span><span>${R.pot.xp} XP</span></div>
     ${note?`<p class="center" role="status" style="margin:0"><b>${esc(note)}</b></p>`:''}
     <div class="roadt">${R.ids.map(byId).map(c=>{const h=R.hp[c.id];return `<div class="${h>0?'':'out'}">${draw(c.sp,h>0?h<.3?'scared':'ok':'dizzy')}<b>${esc(c.name)}</b>${miniBar(h*100)}</div>`}).join('')}</div>
     ${R.offer?`<div class="card pad"><b>${R.n?'You find something by the road':'Something for the road'}</b><p class="muted" style="margin:2px 0 10px;font-size:13px">Take one.</p><div class="list">${R.offer.map(boon).join('')}</div></div>`
      :`<div class="card pad"><b>Step ${R.n+1}${g?': an old one is waiting':''}</b>
       <div class="row" style="justify-content:center;gap:10px;margin:8px 0">${f.map(roadFoeLine).join('')}</div>${tr&&TRAITS[tr]?`<p class="center" style="margin:0 0 6px;font-size:13px"><b>${TRAITS[tr].n}.</b> ${TRAITS[tr].d}</p>`:''}
       <p class="center muted" style="margin:0 0 12px;font-size:13px">Clear it and the pot grows by ${roadXp(f[f.length-1].lv,R.n+1,mul)} XP. Fall and you keep half.</p>
       <div class="row"><button class="btn grow" data-home>${R.n?'Go home':'Turn back'}</button><button class="btn pri grow" data-on>Walk on</button></div></div>`}
     ${have.length||R.save?`<div class="chipsw center" aria-label="Your boosts">${have.filter(k=>k!=='wind').map(k=>`<span class="chip">${ico(BOONS[k].ic)}${BOONS[k].n}${R.b[k]>1?' ×'+R.b[k]:''}</span>`).join('')}${R.save?`<span class="chip">${ico(BOONS.wind.ic)}${BOONS.wind.n}${R.save>1?' ×'+R.save:''}</span>`:''}</div>`:''}
     <p class="muted center" style="margin:0;font-size:12.5px">${ROAD.items-R.used} of ${ROAD.items} items left for this walk</p></div>`;airOn($('.roadsky',el),'night')};
  el.addEventListener('click',e=>{const b=e.target.closest('[data-boon]');
    if(b&&R.offer&&R.offer.includes(b.dataset.boon)){ac();SFX.buff();note=roadTake(R,b.dataset.boon);save();paint();el.scrollTop=0;return}
    if(e.target.closest('[data-home]')){ac();el.remove();if(!R.n){delete S.road;save();route('trials');return}roadEnd(1);return}
    if(e.target.closest('[data-on]')){ac();roadSync();el.remove();beginBattle({kind:'road',road:R.n+1,zone:REGION[homeRegionOf(R.next[0].sp)]||REGIONS[0],phase:'night',foes:R.next.map(f=>Object.assign({},f,{tr:f.k?TRAITS[f.k]:null}))})}});
  paint();return true}
