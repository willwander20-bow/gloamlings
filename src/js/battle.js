
/* ============ BATTLE ============ */
let B=null;
/* ---- battle math: pure, no DOM, so tools/load-engine.js can run it in Node for the simulator ----
   rng is any () => [0,1) function; the game passes Math.random. */
// Expected power, used by the foe AI: swingy moves (sw:[lo,hi]) count at the middle of the range
const mvPow=m=>m.p*(m.sw?(m.sw[0]+m.sw[1])/2:1);
// Bonus against afflicted targets: vs:{bleed:1.5} hits a bleeding target 1.5 times as hard
function vsMul(m,d){let v=1;if(m.vs)for(const k in m.vs)if(stHas(d,k))v*=m.vs[k];return v}
// Whether a move aimed at the foe connects: accuracy (with the user's acc mods), then the target's evasion
function hitRoll(m,a,d,rng=Math.random){if(rng()*100>=m.a*stMul(a,'acc'))return 'miss';if(stEvade(d)&&rng()<stEvade(d))return 'evade';return 'hit'}
/* Damage for move m from a to d. Returns {dmg,crit,e,pow,pierced}; does not change a or d.
   opt.crit:false turns crits off (confusion self-hits). Guard cuts damage to 40% unless the move has pierce. */
function dmgCalc(m,a,d,rng=Math.random,opt={}){
  const e=moveEff(m,a,d),stab=m.sc&&m.sc===a.sc?SCHOOL_BONUS:1,am=Math.pow(1.22,a.st.atk)*stMul(a,'atk'),dm=Math.pow(1.22,d.st.def)*stMul(d,'def');
  const pow=m.p*(m.sw?m.sw[0]+rng()*(m.sw[1]-m.sw[0]):1);
  let dmg=pow*(a.atk*am)/(d.def*dm)*.55*lvDmg(a.lv)*stab*e*a.mood*vsMul(m,d)*(.88+rng()*.24);
  const crit=opt.crit!==false&&rng()<.06;if(crit)dmg*=1.5;
  const pierced=!!(d.guard&&m.pierce);if(d.guard&&!m.pierce)dmg*=.4;
  return {dmg:Math.max(1,Math.round(dmg)),crit,e,pow,pierced}}
// Confusion: a fixed low-power neutral hit on yourself, no crit, no school, no guard
const SELF_HIT={n:'Self-hit',t:'neutral',p:50,a:100};
function selfHit(b,rng=Math.random){return dmgCalc(SELF_HIT,b,Object.assign({},b,{guard:false}),rng,{crit:false}).dmg}
/* A boss character's edge (bosses/<region>.js, default 1) scales its creatures' HP, Attack and Defence; the challenge screen says so. */
function mkB(spec,isP){const id=spec.sp,L=spec.lv,br=spec.bred,mood=isP?moodOf(spec).mult:1,eg=!isP&&spec.edge||1;const hp=Math.round(stat(id,L,'hp',br)*eg),hp0=isP?Math.max(1,Math.round(hp*hpOf(spec))):hp;return {ref:spec,id:spec.id||uid(),sp:id,name:isP?spec.name:SP[id].n,lv:L,t:SP[id].t,sc:SP[id].sc,inh:br&&br.sc||null,maxHp:hp,hp:hp0,atk:Math.round(stat(id,L,'atk',br)*eg),def:Math.round(stat(id,L,'def',br)*eg),spd:Math.max(1,Math.round(stat(id,L,'spd',br)*(!isP&&spec.tr&&spec.tr.slow||1))),tr:isP?null:spec.tr||null,st:{atk:0,def:0},guard:false,moves:isP?ensureMoves(spec).moves.slice():bestFour(id,L),mood,fainted:false,isP,used:false,sts:[],last:null}}
function beginBattle(cfg){
  const all=S.party.map(byId).filter(Boolean),awake=all.filter(canFight);
  if(!all.length){toast('Your party is empty.',1);return}
  if(!awake.length){toast(all.some(c=>!c.sleeping)?'Nobody in your party is fit to fight. Let them rest, heal them, or bring someone in from the Den.':'Your whole party is asleep. Wake someone in the party editor.',1);return}
  // Sleeping members sit the fight out. Care is now statuses (careApply), so the old moodOf multiplier is neutral here.
  const party=awake.map(c=>{const b=mkB(c,true);b.mood=1;careApply(b);delete c.wokeAt;return b});
  B=Object.assign({},cfg,{party,foes:cfg.foes.map(f=>mkB(f,false)),pi:0,fi:0,busy:true,over:false,xpGain:{},seenFoes:{},items:0});S.fight={kind:cfg.kind,party:party.map(b=>b.ref.id)};
  if(cfg.kind==='wild')evoEncounter(all,cfg.zone&&cfg.zone.id);B.party[0].used=true;B.first=B.foes.map(f=>f.sp).find(id=>SP[id].legend&&(!S.seen[id]||cfg.hound==='bolt'));houndStart();if(cfg.road)roadArm();B.foes.forEach(f=>{S.seen[f.sp]=1});guideMet(B.foes,cfg.road?null:cfg.zone);save();checkMedals();
  const z=cfg.zone,el=document.createElement('div');el.className='ov fight';el.id='bt';
  el.innerHTML=`<div class="bt"><div class="arena">${scenery(z.id,{phase:cfg.phase})}
    <div class="fighter foe" id="ffoe"></div><div class="fighter me" id="fme"></div>
    <div class="hud foe" id="hfoe"></div><div class="hud me" id="hme"></div></div>
    <div class="log" id="blog" aria-live="polite"></div><div id="bmenu" class="idle"></div></div>`;
  $('#layer').appendChild(el);hurryAt=0;el.addEventListener('click',e=>{const h=e.target.closest('.hud');if(h&&B&&!B.busy)stSheet(h.id==='hfoe'?foe():cur())});el.addEventListener('pointerdown',e=>{if(!e.target.closest('button'))hurry()});airOn($('.arena',el),cfg.phase||z.id);paintB();
  (async()=>{ac();const LG=SP[B.foes[0].sp].legend;playMusic(cfg.kind==='boss'||LG||cfg.elder||cfg.road&&B.foes.length>1?'boss':'battle',.5);playCry(B.foes[0].sp,cfg.kind==='boss'||LG?'bold':'',$('#ffoe'));crySoon(cur().sp,B.foes[0].sp+':faint',cur().sp+':faint',...B.foes.slice(1).map(x=>x.sp+(cfg.kind==='boss'?':bold':'')),...B.party.filter(x=>x!==cur()).map(x=>x.sp));await say(cfg.kind==='boss'?`${bossIntro(cfg)}`:LG?`A legendary ${B.foes[0].name} steps out of the mist.`:cfg.elder?`An Elder ${B.foes[0].name} gets up. It takes a while. There is a lot of it.`:cfg.road?`Something on the road ahead: ${B.foes[0].name}.`:`A wild ${B.foes[0].name} appears.`,LG?1500:850);if(B.first)await say(LEGEND_SILAS[B.first],3000);if(cfg.elder){await say('Silas: "'+pick(ELDER_SAY)+'"',1500);await say(`${TRAITS[cfg.elder].n}. ${TRAITS[cfg.elder].d}`,1800)}if(cfg.hound==='bolt')return houndBolt();if(cfg.hound==='duel')await say(HOUND_LINE[B.foes[0].sp].duel,3000);playCry(cur().sp,'',$('#fme'));const cl=careLine(cur());if(cl)await say(cl,1000);B.busy=false;mainMenu()})()}
const cur=()=>B.party[B.pi],foe=()=>B.foes[B.fi];
function hudHtml(b,showHp){const pct=Math.max(0,b.hp/b.maxHp*100);const stg=[];if(b.st.atk)stg.push('Atk '+(b.st.atk>0?'+':'')+b.st.atk);if(b.st.def)stg.push('Def '+(b.st.def>0?'+':'')+b.st.def);if(b.guard)stg.push('Guarding');return `<div class="n"><span class="nb">${scBadge(b.sc,true)}<span>${esc(b.name)}</span>${!b.isP&&B.kind==='wild'?ownMark(b.sp):''}</span><span class="mono">Lv${b.lv}</span></div><div class="bar ${pct<25?'low':pct<50?'mid':''}"><i style="width:${pct}%"></i></div>${showHp?`<div class="hp mono">${Math.max(0,b.hp)}/${b.maxHp}</div>`:''}${stg.length?`<div class="stg">${stg.join(', ')}</div>`:''}${stChips(b)}`}
function paintB(){const p=cur(),f=foe();B.pm='ok';B.fm='fierce';clearFx($('#ffoe'));clearFx($('#fme'));$('#ffoe').classList.toggle('elder',!!(f.tr&&f.tr.n));$('#ffoe').innerHTML=draw(f.sp,'fierce');$('#fme').innerHTML=draw(p.sp,'ok');paintHuds();
  /* whoever is new steps in; whoever was already there stays put */
  if(B.inFoe!==B.fi){B.inFoe=B.fi;fx($('#ffoe'),'enter')}if(B.inMe!==B.pi){B.inMe=B.pi;fx($('#fme'),'enter')}}
/* boss teams show as a row of pips: beaten, out now, still to come */
const foePips=()=>B.foes.length>1||B.kind==='boss'?`<div class="pips" role="img" aria-label="Foe ${B.fi+1} of ${B.foes.length}">${B.foes.map((x,i)=>`<i class="${i<B.fi?'gone':i===B.fi?'now':''}"></i>`).join('')}</div>`:`<div class="stg">${B.elder?'Elder · '+TRAITS[B.elder].n:B.road?'Step '+B.road:'Wild'}</div>`;
function paintHuds(){$('#hfoe').innerHTML=hudHtml(foe(),false)+foePips();$('#hme').innerHTML=hudHtml(cur(),true)}
function paintHud(){const p=cur(),f=foe();const pm=p.hp/p.maxHp<.25?'scared':'ok',fm=f.hp/f.maxHp<.2?'scared':'fierce';if(B.pm!==pm){B.pm=pm;$('#fme').innerHTML=draw(p.sp,pm)}if(B.fm!==fm){B.fm=fm;$('#ffoe').innerHTML=draw(f.sp,fm)}paintHuds()}
/* Every pause in a fight goes through beat(), and a tap anywhere on the fight ends the current one early (hurry, wired up in beginBattle).
   The menu stays shut until the tapping stops, so hurrying never picks a move by accident. */
let beatEnd=null,hurryAt=0;
function beat(ms){return new Promise(r=>{let t;function done(){clearTimeout(t);if(beatEnd===done)beatEnd=null;r()}beatEnd=done;t=setTimeout(done,ms)})}
function hurry(){if(!B||B.over&&!beatEnd)return;hurryAt=Date.now();if(beatEnd)beatEnd()}
/* A line of fight text. Callers give its weight in ms; it stays up SAY_SLOW times that, never under SAY_MIN (playtest: too fast to read), or until a tap. */
const SAY_SLOW=2,SAY_MIN=1200;
async function say(t,ms=850){const l=$('#blog');if(!l)return;l.textContent=t;await beat(Math.max(SAY_MIN,ms*SAY_SLOW))}
/* The menu keeps its place for the whole fight: it dims while a round plays instead of vanishing. */
function idleMenu(){const m=$('#bmenu');if(m){m.classList.add('idle');m.inert=true}}
function menuEl(){const m=$('#bmenu');m.classList.remove('idle');m.inert=false;m.scrollTop=0;
  const wait=()=>{const left=hurryAt+350-Date.now();m.inert=left>0;if(left>0)setTimeout(()=>{if(!m.classList.contains('idle'))wait()},left)};wait();return m}
/* One tap attacks: the four moves are always on show, with Swap, Items, Coax and Flee under them.
   The buttons do not say strong or weak against the foe: 1.7 took that hint out on purpose. */
function moveBtn(k,p){const v=MV[k],sl=stSealed(p,k),neu=v.t==='neutral';
  const pow=v.sw?`${Math.round(v.p*v.sw[0])} to ${Math.round(v.p*v.sw[1])}`:v.p;
  return `<button class="mv" style="--mc:${neu?'var(--muted)':SC[moveSc(v,p)].c}" data-mv="${k}" ${sl?'disabled':''}><span class="mvt">${neu?'<i class="scb neu"></i>':scBadge(moveSc(v,p))}<b>${mvName(k,p.sp)}</b></span><small>${sl?'Sealed':v.p?`Power ${pow}${v.a<100?`, hits ${v.a}%`:''}`:v.d}</small></button>`}
function mainMenu(){if(B.over)return;const m=menuEl(),wild=B.kind==='wild',p=cur(),left=ITEM_CAP-(B.items||0),tame=!B.elder&&houndCoax(foe().sp);
  const act=(k,ic,l,sub,on)=>`<button class="btn" data-b="${k}" ${on?'':'disabled'}>${ICON[ic]}<span>${l}</span>${sub?`<small>${sub}</small>`:''}</button>`;
  m.innerHTML=`<div class="menu">${p.moves.map(k=>moveBtn(k,p)).join('')}</div>
   <div class="bacts">${act('swap','swap','Swap','',B.party.filter(x=>!x.fainted).length>1&&!stTrapped(p))}${act('items','pack','Items',left+' left',itemHeld().length&&left>0)}${act('coax','coax','Coax',tame?`×${S.inv.charm||0}${S.inv.gilded?` ${ico('gilded')}${S.inv.gilded}`:''}`:B.elder?'too old':'not yet',wild&&tame&&((S.inv.charm||0)>0||(S.inv.gilded||0)>0))}${act('flee','flee','Flee','',wild&&!stTrapped(p))}</div>`;
  $('#blog').textContent=`What will ${p.name} do?`;
  m.onclick=e=>{if(B.busy)return;const mv=e.target.closest('[data-mv]');if(mv){if(!mv.disabled)round({type:'move',mv:mv.dataset.mv});return}
    const b=e.target.closest('[data-b]');if(!b||b.disabled)return;SFX.tap();({swap:swapMenu,items:itemMenu,coax:coaxMenu,flee:()=>doFlee()})[b.dataset.b]()}}
function swapMenu(forced){const m=menuEl();m.innerHTML=`<div class="list">${B.party.map((p,i)=>`<button class="item" data-sw="${i}" ${p.fainted||i===B.pi?'disabled':''}><span class="ic" style="padding:2px">${draw(p.sp,'ok')}</span><span><div class="nm">${esc(p.name)} <span class="mono muted">Lv${p.lv}</span></div><div class="ds">${p.fainted?'Fainted':p.hp+'/'+p.maxHp+' HP'}${i===B.pi?', out now':''}</div></span></button>`).join('')}</div>${forced?'':'<button class="btn ghost" style="margin-top:8px;width:100%" data-back>Back</button>'}`;
  m.onclick=async e=>{if(B.busy)return;if(e.target.closest('[data-back]'))return mainMenu();const b=e.target.closest('[data-sw]');if(!b||b.disabled)return;const i=+b.dataset.sw;if(forced){await doSwap(i);B.busy=false;mainMenu()}else round({type:'swap',i})}}
/* Items: pick a held item, then a party member it would help. Using one costs the turn (the foe acts), at most ITEM_CAP a fight.
   Battle items skip both (battleItem below). */
function itemMenu(){const m=menuEl(),ks=itemHeld(),fits=k=>B.party.some((b,i)=>itemFitsB(k,b,i===B.pi));
  m.innerHTML=`<div class="list">${ks.map(k=>{const it=ITEMS[k];return `<button class="item" data-it="${k}" ${fits(k)?'':'disabled'}><span class="ic">${it.i}</span><span class="grow"><div class="nm">${it.n}</div><div class="ds">${it.d}</div></span><span class="ct">×${S.inv[k]}</span></button>`}).join('')}</div><div class="muted" style="font-size:12.5px;margin-top:6px">${ITEM_CAP-(B.items||0)} more this ${B.road?'walk':'fight'}. Healing costs your turn. A battle item does not, but only one a fight.</div><button class="btn ghost" style="margin-top:8px;width:100%" data-back>Back</button>`;
  m.onclick=e=>{if(B.busy)return;if(e.target.closest('[data-back]'))return mainMenu();const b=e.target.closest('[data-it]');if(!b||b.disabled)return;const k=b.dataset.it;if(ITEMS[k].st)battleItem(k);else itemTarget(k)}}
/* A region's battle item: free, one a fight, on whoever is out (or on the foe). The turn is still yours afterwards. */
async function battleItem(k){B.busy=true;idleMenu();B.trick=true;await useItemB(k,B.pi);B.busy=false;mainMenu()}
function itemTarget(k){const m=menuEl();
  m.innerHTML=`<div class="muted" style="margin-bottom:6px">${ITEMS[k].i} ${ITEMS[k].n} on who?</div><div class="list">${B.party.map((p,i)=>`<button class="item" data-tg="${i}" ${itemFitsB(k,p,i===B.pi)?'':'disabled'}><span class="ic" style="padding:2px">${draw(p.sp,'ok')}</span><span><div class="nm">${esc(p.name)} <span class="mono muted">Lv${p.lv}</span></div><div class="ds">${p.fainted?'Fainted':p.hp+'/'+p.maxHp+' HP'}${stBad(p).length?' · '+stBad(p).map(s=>STATUS[s.id].lbl).join(', '):''}${i===B.pi?' · out now':''}</div></span></button>`).join('')}</div><button class="btn ghost" style="margin-top:8px;width:100%" data-back>Back</button>`;
  m.onclick=e=>{if(B.busy)return;if(e.target.closest('[data-back]'))return itemMenu();const b=e.target.closest('[data-tg]');if(b&&!b.disabled)round({type:'item',k,i:+b.dataset.tg})}}
async function doSwap(i){B.busy=true;idleMenu();const old=cur();await say(`${old.name} steps back.`,500);if(stSwapOut(old))await say(`${old.name} leaves the tangle behind.`,600);B.pi=i;cur().used=true;paintB();playCry(cur().sp,'',$('#fme'));crySoon(cur().sp+':faint');await say(`${cur().name}, you're up.`,700)}
function pickFoeMove(f,p){const ok=f.moves.filter(k=>!stSealed(f,k)),ks=ok.length?ok:f.moves;const w=ks.map(k=>{const v=MV[k];let x;if(!v.p){if(v.fx==='mend')x=f.hp<f.maxHp*.5?3:.1;else if(v.fx==='guard')x=.5;else if(v.fx==='focus')x=f.st.atk<1?1.1:.1;else x=.6}else x=mvPow(v)/40*moveEff(v,f,p)*vsMul(v,p)*(v.a/100);return stWeigh(f,p,v,x)});let r=Math.random()*w.reduce((a,b)=>a+b,0);for(let i=0;i<ks.length;i++){r-=w[i];if(r<=0)return ks[i]}return ks[0]}
async function round(choice){B.busy=true;idleMenu();
  const p=cur(),f=foe();
  if(choice.type==='swap'){await doSwap(choice.i);if(B.over||await foeTurn())return;return endRound()}
  if(choice.type==='item'){await useItemB(choice.k,choice.i);if(B.over||await foeTurn())return;return endRound()}
  const fm=pickFoeMove(f,p),pm=choice.mv;const order=[];
  const pPri=MV[pm].pri||0,fPri=MV[fm].pri||0;
  const ps=p.spd*p.mood*stMul(p,'spd'),fs=f.spd*stMul(f,'spd');
  const pFirst=pPri!==fPri?pPri>fPri:(ps>=fs?Math.random()<.9||ps>fs:false);
  const seq=pFirst?[[p,f,pm],[f,p,fm]]:[[f,p,fm],[p,f,pm]];
  for(const [a,d,mk] of seq){if(B.over)break;if(a.hp<=0||a.fainted)continue;if(a.isP&&a!==cur())continue;if(!a.isP&&a!==foe())continue;await takeTurn(a,d,mk);if(B.over)return;if(foe().hp<=0)return foeDown();if(cur().hp<=0)return playerDown()}
  return endRound()}
// One fighter's turn: statuses may cost the turn or swap the move first
async function takeTurn(a,d,mk){const r=await stBefore(a,mk);if(r.skip)return;await doMove(a,d,r.mv||mk)}
// Foe acts alone (after a swap, failed coax or failed flee). Returns true when someone went down and the flow moved on.
async function foeTurn(){const p=cur(),f=foe();await takeTurn(f,p,pickFoeMove(f,p));if(B.over)return true;if(cur().hp<=0){await playerDown();return true}return false}
// End of round: guards drop, then statuses tick on whoever is out (player first; a faint there ends the round)
async function endRound(){if(B.over)return;cur().guard=false;foe().guard=false;
  B.party.forEach(b=>{if(b!==cur())stBenchTick(b)});
  await stTick(cur());if(cur().hp<=0)return playerDown();
  await stTick(foe());if(foe().hp<=0)return foeDown();
  await traitRound(foe());
  paintHud();B.busy=false;mainMenu()}
function fx(el,cls){if(!el)return;el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls)}
const FX_CLS=['faint','lunge-me','lunge-foe','shake','flash','enter'];function clearFx(el){if(el)el.classList.remove(...FX_CLS)}
/* Damage/heal numbers pop, hold long enough to read, then drift up and fade (playtest: 1s was too quick).
   DMG_MS must match the .dmg animation in style.css. A new number on the same side stacks above the ones
   still showing instead of on top of them; at most DMG_MAX per side. */
const DMG_MS=2200,DMG_MAX=3;
/* The plain burst, for neutral moves; a strong one is bigger. School moves: js/school-fx.js. */
function hitFx(side,col,big){const t=$(side==='foe'?'#ffoe':'#fme');if(!t)return;const d=document.createElement('div');d.className='hitfx'+(big?' big':'');d.style.setProperty('--hc',col);
  d.innerHTML='<b></b>'+Array.from({length:big?12:8},(_,i,n=big?12:8)=>`<i style="--a:${Math.round(360/n*i+Math.random()*24)}deg"></i>`).join('');t.appendChild(d);setTimeout(()=>d.remove(),650)}
function floatDmg(side,txt,cls=''){const a=$('.arena');if(!a)return;const t=$(side==='foe'?'#ffoe':'#fme');const r=t.getBoundingClientRect(),ar=a.getBoundingClientRect();
  const live=[...a.querySelectorAll('.dmg')].filter(x=>x.dataset.side===side);while(live.length>=DMG_MAX)live.shift().remove();
  const used=live.map(x=>+x.dataset.slot);let slot=0;while(used.includes(slot))slot++;
  const d=document.createElement('div');d.className='dmg '+(txt[0]==='+'?'heal':cls);d.dataset.side=side;d.dataset.slot=slot;d.textContent=txt;d.style.left=(r.left-ar.left+r.width*.4)+'px';d.style.top=(r.top-ar.top+r.height*.25-slot*30)+'px';a.appendChild(d);setTimeout(()=>d.remove(),DMG_MS)}
/* One move. Order: name it, then
   - utility moves (p 0): self effects (Guard, focus, mend, cleanse, a self status) always happen; a status aimed at the foe
     then needs its own accuracy and chance roll, so Unbending Law keeps its Guard when the shackle misses;
   - damaging moves: one accuracy roll (and the target's evasion) gates the damage and every rider, self riders included. */
async function doMove(a,d,mk){const m=MV[mk],aSide=a.isP?'me':'foe',dSide=a.isP?'foe':'me';
  a.last=mk;await say(`${a.name} uses ${mvName(mk,a.sp)}.`,500);fx($(a.isP?'#fme':'#ffoe'),a.isP?'lunge-me':'lunge-foe');
  const missed=async r=>{SFX.miss();await say(r==='evade'?`${d.name} isn't where it was. It missed.`:'It missed.',650)};
  if(!m.p){
    const aimed=m.st&&!m.st.self;
    // A pure foe-status move (Lullaby, Murk) misses as a whole
    if(aimed&&!m.fx){const r=hitRoll(m,a,d);if(r!=='hit')return missed(r)}
    if((m.fx==='guard'||m.fx==='focus')&&stFlag(a,'noBuff')){await say(`${a.name} can't steady itself.`,650)}
    else if(m.fx==='guard'){a.guard=true;SFX.buff();await say(`${a.name} braces.`,650)}
    else if(m.fx==='focus'){a.st.atk=Math.min(3,a.st.atk+1);SFX.buff();await say(`${a.name}'s attack rises.`,650)}
    else if(m.fx==='mend'){const h=Math.round(a.maxHp*(m.heal||.35));a.hp=Math.min(a.maxHp,a.hp+h);SFX.buff();floatDmg(aSide,'+'+h);await say(`${a.name} recovers a little.`,650)}
    else if(m.fx==='cleanse')await stCleanse(a);
    if(m.st){if(aimed&&m.fx){const r=hitRoll(m,a,d);if(r!=='hit'){paintHud();return missed(r)}}await stFromMove(a,d,m)}
    paintHud();return}
  const r=hitRoll(m,a,d);if(r!=='hit')return missed(r);
  const {dmg:raw,crit,e,pierced}=dmgCalc(m,a,d),dmg=Math.max(1,Math.round(raw*traitMul(a,d,m,mk)));if(d.guard&&!pierced)d.guard=false;
  d.hp=Math.max(0,d.hp-dmg);
  const strong=e>1||crit;await beat(120);if(m.t!=='neutral'){SFX.school(moveSc(m,a));await beat(schoolFx(dSide,moveSc(m,a),strong))}
  fx($(a.isP?'#ffoe':'#fme'),'shake');if(strong)fx($('.arena'),'jolt');(e>1?SFX.big:e<1?SFX.weak:SFX.hit)();if(m.t==='neutral')hitFx(dSide,'#fff',strong);floatDmg(dSide,'-'+dmg,strong?'big':e<1?'weak':'');paintHud();
  if(m.fx==='drain'){const h=Math.round(dmg*.5);a.hp=Math.min(a.maxHp,a.hp+h);floatDmg(aSide,'+'+h)}
  const tapped=traitHit(a,d,mk,dmg);if(tapped)floatDmg(aSide,'+'+tapped);
  if(m.fx==='rattle'&&d.hp>0)d.st.def=Math.max(-3,d.st.def-1);
  if(m.fx==='jinx'&&d.hp>0)d.st.atk=Math.max(-3,d.st.atk-1);
  paintHud();
  const note=e>1?'Struck a nerve!':e<1?'It glanced off.':'';await say((pierced?'Straight through the guard. ':'')+((crit?'A sharp one! ':'')+note||`${dmg} damage.`),e!==1||crit||pierced?900:300);
  if(d.tr&&d.tr.memory&&d.rep&&d.hp>0)await say(d.tr.go.replace('{n}',d.name),900);
  if(m.fx==='rattle'&&d.hp>0)await say(`${d.name}'s defence drops.`,600);if(m.fx==='jinx'&&d.hp>0)await say(`${d.name} feels judged. Attack drops.`,650);
  if(m.st)await stFromMove(a,d,m)}
async function foeDown(){const f=foe();f.sts=[];SFX.faint();playCry(f.sp,'faint');fx($('#ffoe'),'faint');await say(`${f.name} is spent.`,900);
  const xp=Math.round(foeXp(f.lv)*(B.kind==='boss'?1.6:1)*(B.xpm||1));B.xp=(B.xp||0)+xp;
  if(B.fi<B.foes.length-1){B.fi++;paintB();playCry(foe().sp,B.kind==='boss'?'bold':'',$('#ffoe'));crySoon(foe().sp+':faint');await say(`${bossFoeName(B)} sends out ${foe().name}.`,900);B.busy=false;return mainMenu()}
  return victory()}
async function playerDown(){const p=cur();
  if(roadSaves()){S.road.save--;p.hp=Math.max(1,Math.round(p.maxHp*.25));p.sts=[];SFX.buff();paintHud();await say(`${p.name} should be down. It gets its second wind instead.`,1200);B.busy=false;return mainMenu()}
  p.fainted=true;p.sts=[];SFX.faint();playCry(p.sp,'faint');fx($('#fme'),'faint');await say(`${p.name} can't go on.`,900);
  const pc=byId(p.ref.id);if(pc)await say(faintCost(pc),1100);
  if(B.party.some(x=>!x.fainted)){await say('Choose who goes in.',500);$('#fme').innerHTML='';swapMenu(true);B.busy=false;
    const m=$('#bmenu');const h=m.onclick;m.onclick=async e=>{if(B.busy)return;const b=e.target.closest('[data-sw]');if(!b||b.disabled)return;B.busy=true;idleMenu();B.pi=+b.dataset.sw;cur().used=true;paintB();playCry(cur().sp,'',$('#fme'));crySoon(cur().sp+':faint');await say(`${cur().name}, you're up.`,700);B.busy=false;mainMenu()}}
  else return defeat()}
/* The card for a boss gift: its own art and name; Backlink keeps Silas's line. */
function giftCard(sp){const n=SP[sp].n,say=sp==='backlink'?"This is Backlink. Don't ask. It's been in the vault a while, quietly connecting things. It's yours now, level 8.":"This is "+n+". It's yours now, level 8.";
  return `<div class="card pad" style="background:var(--accent-soft)"><div class="big-sprite" style="width:min(44%,170px)">${draw(sp,'happy')}</div><b>Silas hands over a Gloamling.</b><p class="muted" style="margin:4px 0 0">"${esc(say)}"</p></div>`}
/* The end of a fight, whatever the outcome: the place it happened with whoever is left standing in it, what changed, and the
   buttons at the bottom of the screen. */
function resultScreen(o){playMusic(null,.5);const el=$('#bt');el.className='ov fight done'+(o.lost?' lost':'');
  el.querySelector('.bt').innerHTML=`<div class="arena">${scenery(o.z.id,{bare:1,phase:o.phase})}<h2>${o.title}</h2><div class="cast${o.hop?' joy':''}">${o.cast.map(x=>`<div>${x}</div>`).join('')}</div></div><div class="rbody">${o.body}</div><div class="rfoot">${o.foot}</div>`;el.scrollTop=0;airOn($('.arena',el),o.phase||o.z.id)}
async function victory(){B.over=true;stakesEnd();if(B.road){idleMenu();SFX.win();await say('The road is clear.',900);return roadWon()}evoBattled(B.party.map(bp=>byId(bp.ref.id)),B.zone&&B.zone.id);idleMenu();playMusic(null,.4);SFX.win();await say('Victory.',900);
  const gl=B.kind==='boss'?bossPay(B):winPay(B.foes[0].lv)*(B.elder?ELDER.gl:1);S.glints+=Math.round(gl);S.stats.wins++;
  const msgs=[];let evo=false;const was={};for(const bp of B.party){const c=byId(bp.ref.id);if(c)was[c.id]={lv:c.lv,pc:c.lv>=MAX_LV?100:c.xp/xpNeed(c.lv)*100}}
  for(const bp of B.party){const c=byId(bp.ref.id);if(!c)continue;const amt=bp.used&&!bp.fainted?B.xp:bp.used?Math.round(B.xp*.7):Math.round(B.xp*.4);if(bp.used)evoWon(c);const r=giveXp(c,amt);if(!bp.fainted){c.bond=Math.min(100,c.bond+(bp.used?1.2:.4));c.joy=Math.min(100,c.joy+6)}c.energy=Math.max(0,c.energy-6);c.belly=Math.max(0,c.belly-5);const dw=bp.used?dishWon(c):'';if(dw)msgs.push(dw);if(bp.fainted)msgs.push(`${c.name} is worn out and sits out fights until it has rested.`);r.filter(x=>x.startsWith('learn:')).forEach(x=>msgs.push(`${c.name} learned ${x.slice(6)}.`));if(canEvolve(c))evo=true}
  if(B.kind==='wild'){const dp=foodDrop(B.zone);if(dp)msgs.push(dp);if(Math.random()<ITEM_DROP)msgs.push(packFind('salve',`Found a ${ITEMS.salve.n} in the grass.`))}/* food rework: local produce (js/food.js) */
  let gift=B.kind==='boss'?bossWin(B):'';
  if(B.elder)msgs.unshift(elderWon());
  if(B.kind==='wild'){const hw=houndWon(B.foes[0].sp);if(hw)msgs.unshift(hw)}
  save();checkMedals();if(B.piece){await keyScene(B.zone);if(endingDue()){musSoon('key');musSoon('ending')}}
  const egg=maybeEgg(B.kind,B.zone);if(egg)save();
  const team=B.party.map(bp=>byId(bp.ref.id)).filter(Boolean),tired=team.some(c=>c.worn),wild=B.kind==='wild';
  const row=c=>{const w=was[c.id],up=c.lv>w.lv,pc=c.lv>=MAX_LV?100:c.xp/xpNeed(c.lv)*100;return `<div class="xrow"><span class="nm">${esc(c.name)}</span><span class="${up?'lvup':'muted'}">Lv ${c.lv}${up?' ▲':''}</span><div class="bar xp"><i data-to="${pc}" style="width:${up?0:w.pc}%"></i></div></div>`};
  resultScreen({z:B.zone,title:wild?'Victory':'Trial cleared',cast:team.map(c=>draw(c.sp,c.worn?'dizzy':'happy')),hop:true,
    body:`<div class="loot"><span><i class="glint"></i>+${Math.round(gl)}</span><span>+${B.xp} XP</span></div><div class="xrows">${team.map(row).join('')}</div>
    ${evo?'<p><b>Someone at home is ready to evolve.</b></p>':''}${msgs.length?`<div class="muted">${msgs.map(esc).join('<br>')}</div>`:''}
    ${team.filter(c=>c.newMv&&c.newMv.length).map(c=>`<button class="btn" data-mvpick="${c.id}">${esc(c.name)} learned a move: choose moves</button>`).join('')}
    ${egg?`<div class="egrow">${eggArt(SP[egg.sp].t)}<div><b>You found an egg.</b><div class="muted">It hatches in the Den in ${EGG_H[B.kind]} hours.</div></div></div>`:''}${gift?giftCard(byId(gift).sp):''}${B.gilded?gildedCard():''}`,
    foot:`<button class="btn ${wild&&!tired?'':'pri'}" id="bdone">Back to the fen</button>${wild?`<button class="btn ${tired?'':'pri'}" id="bagain">Wander on</button>`:''}`});
  setTimeout(()=>document.querySelectorAll('#bt .xrow i').forEach(i=>{i.style.width=i.dataset.to+'%'}),350);
  S.silasNote=silasLine('win');
  $('#bt').querySelectorAll('[data-mvpick]').forEach(b=>b.onclick=()=>{const c=byId(b.dataset.mvpick);if(c)movePicker(c,()=>{b.remove()})});$('#bdone').onclick=()=>{endBattle();if(endingDue())closingScene()};const ag=$('#bagain');if(ag)ag.onclick=()=>{const z=B.zone;endBattle();startWild(ZONES.indexOf(z))}}
/* A wipe: every faint has already paid its cost (playerDown); the wipe adds the glints. Lost fights don't count
   toward Ancestral evolution (evoBattled runs from victory only). */
async function defeat(){B.over=true;stakesEnd();idleMenu();await say('Everyone is down.',900);if(B.road)return roadLost();
  const lost=wipeCost();S.stats.losses=(S.stats.losses||0)+1;S.silasNote=silasLine('lose');save();
  resultScreen({z:B.zone,title:'Not today',lost:true,cast:[draw('silas','ok')],body:`<p>Silas drags you out by the collar${lost?` and takes his fee: <b>${lost} glints</b>. You can protect yourself now, so he charges`:silasOn()?`. No charge while your team is this small. Once you have a full team and can protect yourself, he starts charging`:''}. Your party is worn out: let them rest or heal them before the next fight.</p>`,
    foot:`<button class="btn" id="bdone">Back to the fen</button><button class="btn pri" id="bden">To the Den</button>`});$('#bdone').onclick=endBattle;$('#bden').onclick=()=>{endBattle();route('den')}}
function endBattle(){const el=$('#bt');if(el)el.remove();B=null;playMusic('home');if(view==='trials')renderTrials($('#view'));else route(view);checkMedals();if(!endingDue())nestPing()}
async function doFlee(){B.busy=true;idleMenu();if(Math.random()<.8){await say('You back away. Sensibly.',800);B.over=true;stakesEnd();save();endBattle()}else{await say('It blocks the way.',700);if(!await foeTurn())await endRound()}}
/* Coax menu: straight to the Coax Charm unless a Gilded Charm is held, then a choice between the two. */
function coaxMenu(){if(!(S.inv.gilded>0))return doCoax('charm');const m=menuEl();
  m.innerHTML=`<div class="list"><button class="item" data-cx="charm" ${S.inv.charm>0?'':'disabled'}><span class="ic">${ico('charm')}</span><span class="grow"><div class="nm">Coax Charm</div><div class="ds">Works best when the foe is low on HP.</div></span><span class="ct">×${S.inv.charm||0}</span></button><button class="item" data-cx="gilded"><span class="ic">${ico('gilded')}</span><span class="grow"><div class="nm">Gilded Charm</div><div class="ds">${GILDED_D}</div></span><span class="ct">×${S.inv.gilded}</span></button></div><button class="btn ghost" style="margin-top:8px;width:100%" data-back>Back</button>`;
  m.onclick=e=>{if(B.busy)return;if(e.target.closest('[data-back]'))return mainMenu();const b=e.target.closest('[data-cx]');if(b&&!b.disabled)doCoax(b.dataset.cx)}}
const GILDED_D='A boss\'s reward. Extremely rare and far more persuasive than a Coax Charm: save it for a special occasion.';
async function doCoax(kind='charm'){const f=foe(),gold=kind==='gilded';if((S.inv[kind]||0)<1||!houndCoax(f.sp))return;if(!gold&&SP[f.sp].legend){B.busy=true;idleMenu();await say(`Doesn't work on ${f.name}, you'll need to use something stronger.`,1600);B.busy=false;return mainMenu()}B.busy=true;idleMenu();S.inv[kind]--;
  await say(`You offer a ${gold?'Gilded':'Coax'} Charm to ${f.name}.`,800);SFX.coax();
  const hpMiss=1-f.hp/f.maxHp,p=gold?gildedChance(f,cur()):clamp(.2+hpMiss*.6+(f.lv<=cur().lv?.1:0),.1,.95);
  if(denFull()){await say(denFullMsg(),1600);S.inv[kind]++;B.busy=false;return mainMenu()}
  if(Math.random()<p){B.over=true;stakesEnd();const c=newCreature(f.sp,f.lv);S.crea.push(c);if(S.party.length<3)S.party.push(c.id);save();checkMedals();
    $('#ffoe').classList.add('flash');await say(`${f.name} trusts you. Welcome aboard.`,1000);
    resultScreen({z:B.zone,title:'New friend',cast:[draw(c.sp,'excited')],hop:true,body:`<p><b>${esc(SP[c.sp].n)}</b>, level ${c.lv}. ${scTag(SP[c.sp].sc)}</p><p class="muted">${SP[c.sp].lore}</p>`,foot:'<button class="btn pri" id="bdone">Take it home</button>'});$('#bdone').onclick=endBattle;playCry(c.sp,'glad',$('.fight .cast>div'))}
  else{SFX.fail();await say(`${f.name} isn't convinced.`,800);if(!await foeTurn())await endRound()}}

