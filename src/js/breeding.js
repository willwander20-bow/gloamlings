/* ============ breeding: two parents, one nest, one egg ============ */
/* S.nest={a, b: parent ids, names, at, back: when they return, end: when the egg can hatch, egg:{sp, bred}}. Everything, down to
   which parent the baby takes after, is settled as they leave (and kept from the player until it hatches), so reloading changes nothing. Both are away until `back` (nestAway, js/creature.js): out of the party, no care, no fights.
   c.bredAt is when a parent can breed again. A baby carries c.bred:
     a     its other parent's build (an ARCH id): stat() averages the two
     up    1 if both parents share a school: +BREED.up on every stat, for life
     sc,mv the other parent's school and the moves it brings, [[level it is learned at, move], ...]. They hit as that school (moveSc)
     opts  until the player picks those: the moves there are to choose from
     to    its lower parent's level: XP counts BREED.xp times until then
     par   [{name}, {name}]
   Numbers: BREED (data/breeding.js). */
const breedOpen=()=>{const r=REGIONS.find(x=>x.ord===BREED.ord);return !!(r&&S.cleared&&S.cleared[r.id])};
/* the first form of a species' line, or null for one that has none */
function babyOf(id){let s=id;for(let p=prevoOf(s);p;p=prevoOf(s))s=p;return SP[s].s===1&&!SP[s].legend?s:null}
const daysLeft=t=>{const d=Math.ceil((t-Date.now())/864e5);return d+(d===1?' day':' days')};
/* '' when c can be a parent now, else why not */
function breedBlock(c){if(SP[c.sp].legend)return 'One of a kind';if(c.bred)return 'Bred, so it can’t have young';
  if(tripOf(c))return 'Out on an expedition';if(nestAway(c))return 'Away with its mate';if(S.road&&(S.road.ids||[]).includes(c.id))return 'On the Night Road';
  if(c.lv>BREED.lv[1])return 'Too old: past Lv '+BREED.lv[1];if(c.lv<BREED.lv[0])return 'Too young: needs Lv '+BREED.lv[0];
  if(c.bond<BREED.bond)return `Needs ${BREED.bond} bond, has ${Math.floor(c.bond)}`;if(c.bredAt>Date.now())return 'Can breed again in '+daysLeft(c.bredAt);
  if(c.sleeping)return 'Asleep';if(c.worn)return 'Worn out';return ''}
/* '' when a and b suit each other, else why not */
function pairBlock(a,b){const x=SP[a.sp].sc,y=SP[b.sp].sc;if(a.id===b.id)return 'That is the same one';if(x!==y&&effSc(x,y)!==1)return `${SC[x].n} and ${SC[y].n} don’t get along`;
  if(!babyOf(a.sp)&&!babyOf(b.sp))return 'Neither has a baby form';return ''}
/* what a baby taking after `p` can bring from `o`: moves of o's own school that it knows now, strongest first, with the level each is learned at */
function breedMoves(p,o){const sc=SP[o.sp].sc;if(SP[p.sp].sc===sc)return [];ensureMoves(o);
  return learnset(o.sp).filter(x=>MV[x[1]]&&MV[x[1]].sc===sc&&o.learned.includes(x[1])).sort((x,y)=>y[0]-x[0])}
/* the chance, 0 to 1, that the baby takes after a: a toss, leaning to the higher level. A parent with no baby form can't be taken after. */
function breedOdds(a,b){if(!babyOf(a.sp))return 0;if(!babyOf(b.sp))return 1;return .5+clamp((a.lv-b.lv)*BREED.lean,-BREED.leanMax,BREED.leanMax)}
function breedHours(a,b){const t=((a.lv+b.lv)/2-BREED.lv[0])/(BREED.lv[1]-BREED.lv[0]);return BREED.away[0]+(BREED.away[1]-BREED.away[0])*clamp(t,0,1)}
/* the baby of p (the parent it takes after) and o: its species and c.bred */
function breedEgg(p,o){const x=SP[p.sp].sc,y=SP[o.sp].sc,g={a:SP[o.sp].arch,to:Math.min(p.lv,o.lv),par:[{name:p.name},{name:o.name}]};
  if(x===y)g.up=1;else{g.sc=y;g.opts=breedMoves(p,o)}return {sp:babyOf(p.sp),bred:g}}
/* the moves it brings, from c.bred.opts (what its other parent knew). They can be picked any time after it hatches. */
const bredNeed=c=>c.bred&&c.bred.opts?Math.min(BREED.moves,c.bred.opts.length):0;
function bredTake(c,ks){const g=c.bred,n=bredNeed(c),mv=n?g.opts.filter(m=>ks.includes(m[1])):[];if(!n||mv.length!==n)return false;
  g.mv=mv.sort((a,b)=>a[0]-b[0]);delete g.opts;for(const [lv,k] of g.mv)if(lv<=c.lv)learnMove(c,k);return true}
/* someone awake and unhurt enough to stay with the player while a and b are gone */
const breedStay=(a,b)=>S.crea.some(c=>c.id!==a.id&&c.id!==b.id&&!isAway(c));
/* '' when the pair can leave now, else why not */
function nestBlock(a,b){const w=!breedOpen()?'Not yet':nestOf()?'The nest is taken':breedBlock(a)||breedBlock(b)||pairBlock(a,b);if(w)return w;
  if(!breedStay(a,b))return 'Someone has to stay with you';if(S.glints<BREED.gl)return 'You need '+BREED.gl+' glints';return ''}
function nestStart(a,b,now=Date.now()){if(nestBlock(a,b))return false;const roll=([x,y])=>x+Math.random()*(y-x),back=now+breedHours(a,b)*3.6e6,first=Math.random()<breedOdds(a,b);
  S.nest={a:a.id,b:b.id,names:[{name:a.name},{name:b.name}],sps:[a.sp,b.sp],at:now,back,end:back+roll(BREED.hatch)*3.6e6,egg:first?breedEgg(a,b):breedEgg(b,a)};
  S.glints-=BREED.gl;for(const c of [a,b])c.bredAt=back+roll(BREED.rest)*864e5;
  S.party=S.party.filter(id=>id!==a.id&&id!==b.id);
  if(!S.party.length){const l=S.crea.filter(c=>!isAway(c)).sort((x,y)=>canFight(y)-canFight(x)||y.lv-x.lv);S.party=[l[0].id]}
  if(isAway(byId(S.active)))S.active=S.party[0];save();return true}
const nestReady=()=>{const n=nestOf();return !!n&&n.end<=Date.now()};
/* the egg is open: the baby itself, ready for the Den */
function nestBaby(name){const e=nestOf().egg,c=newCreature(e.sp,1,{name,bond:10,bred:e.bred});if(c.bred.opts&&c.bred.opts.length<=BREED.moves)bredTake(c,c.bred.opts.map(m=>m[1]));
  S.stats.bred=(S.stats.bred||0)+1;S.nest=null;return c}

/* ---- the Den ---- */
const NEST_EGG='#c98a3a';/* the same for every bred egg: its colour gives nothing away */
const nestNames=n=>n.names.map(x=>esc(x.name)).join(' and ');
/* pop-ups, from the timer in boot.js */
function nestPing(){if(breedOpen()&&!S.nestSeen){S.nestSeen=1;toast('There is a nest in the Den now. Two Gloamlings who trust you can leave an egg in it.',1)}
  const n=nestOf(),now=Date.now();if(!n)return;const nm=n.names.map(x=>x.name).join(' and ');
  if(n.back<=now&&!n.p1){n.p1=1;if(n.end>now)toast(nm+' are back. There is an egg in the nest.',1)}
  if(n.end<=now&&!n.p2){n.p2=1;toast('The egg in the nest is ready to hatch.',1)}}
function nestHtml(){const n=nestOf();if(!n&&!breedOpen())return '';const now=Date.now();let card;
  if(!n)card='<button class="cc sm tripadd" data-pair><span aria-hidden="true">+</span>Choose a pair</button>';
  else if(n.back>now)card=`<button class="cc sm egc" data-nest><div class="sp nestduo">${n.sps.map(s=>draw(s,'happy')).join('')}</div><div class="nm">Away</div><span class="mt">${timeLeft(n.back-now)} left</span></button>`;
  else{const r=n.end<=now;card=`<button class="cc sm egc ${r?'ready':''}" data-nest><div class="sp">${eggArt('dusk',r,NEST_EGG)}</div><div class="nm">${r?'Ready':'Egg'}</div><span class="mt">${r?'Tap to hatch':timeLeft(n.end-now)+' left'}</span></button>`}
  return `<h3 class="gsh"><b style="font-weight:inherit">Nest${guideQ('breeding','breeding')}</b> <span>${n?1:0} of 1</span></h3><div class="grid sm">${card}</div>`}
function paintNest(){const el=$('#nest');if(el&&view==='den')el.innerHTML=nestHtml()}
function nestClick(e){if(e.target.closest('[data-pair]')){ac();SFX.tap();breedSheet();return}
  if(!e.target.closest('[data-nest]'))return;ac();SFX.tap();if(nestReady())return nestHatch();
  const n=nestOf(),now=Date.now(),away=n.back>now,el=openSheet(`<h3>${away?'Away together':'The egg'}</h3><p>${away?`${nestNames(n)} are back in ${timeLeft(n.back-now)}, with an egg.`:`It hatches in ${timeLeft(n.end-now)}.`} Nobody knows which of them the baby will take after.</p><p class="muted">${away?'They took nobody’s advice on where to go. Mine included.':'It needs a free place in the Den when it hatches.'}</p><div class="foot"><button class="btn grow" data-close>Close</button></div>`);
  el.addEventListener('click',e=>{if(e.target.closest('[data-close]'))el.close()})}
function nestHatch(){if(!nestReady())return;if(denFull()){toast(denFullMsg(),1);return}const n=nestOf(),g=n.egg.bred;
  hatchFlow(n.egg.sp,`It takes after ${esc(g.par[0].name)}.${g.up?` Bred: ${upPc()} on every stat.`:''}`,nestBaby,c=>{if(bredNeed(c))bredPick(c)},NEST_EGG)}
/* choose the moves it brings from its other parent */
function bredPick(c,onClose){const g=c.bred,need=bredNeed(c),from=esc(g.par[1].name);let mv=[];const el=openSheet('<div id="bp"></div>',onClose||rerender);
  const paint=()=>{$('#bp',el).innerHTML=`<h3>What did ${esc(c.name)} get from ${from}?</h3><p class="muted" style="margin:-4px 0 10px;font-size:13px">Pick ${need}. They hit as ${SC[g.sc].n} moves, and you can’t change them later.</p>
    <div class="list">${g.opts.map(([lv,k])=>{const on=mv.includes(k);return `<button class="item" data-mv="${k}" aria-pressed="${on}" style="${on?'outline:2px solid var(--accent)':''}"><span class="ic">${scBadge(g.sc)}</span><span class="grow"><div class="nm">${esc(mvName(k,c.sp))}</div><div class="ds">${mvLine(MV[k])} · learned at Lv ${lv}</div></span>${on?'<b aria-hidden="true">✓</b>':''}</button>`}).join('')}</div>
    <div class="foot"><button class="btn grow" data-close>Decide later</button><button class="btn pri grow" data-ok ${mv.length===need?'':'disabled'}>${mv.length===need?'These':`${mv.length} of ${need} picked`}</button></div>`};
  el.addEventListener('click',e=>{const t=e.target.closest('[data-mv]');if(t){const k=t.dataset.mv,i=mv.indexOf(k);if(i>=0)mv.splice(i,1);else{if(mv.length>=need)mv.shift();mv.push(k)}SFX.tap();paint();return}
    if(e.target.closest('[data-ok]')){if(bredTake(c,mv)){SFX.win();save();el.close()}return}if(e.target.closest('[data-close]'))el.close()});paint()}
const upPc=()=>`+${Math.round(BREED.up*100)}%`;
/* what the Den says about a baby, or about a parent still resting */
function bredNote(c){const g=c.bred;if(!g)return breedOpen()&&c.bredAt>Date.now()?`<div class="note">Can breed again in ${daysLeft(c.bredAt)}.</div>`:'';
  const l=[`<b>Bred.</b> From ${(g.par||[]).map(x=>esc(x.name)).join(' and ')}.`];if(g.up)l.push(upPc()+' on every stat.');
  for(const [lv,k] of g.mv||[])if(MV[k]&&lv>c.lv)l.push(`Learns ${esc(mvName(k,c.sp))} at Lv ${lv}.`);
  if(c.lv<g.to)l.push(`${BREED.xp===2?'Double':BREED.xp+' times the'} XP until Lv ${g.to}.`);
  return `<div class="note">${l.join(' ')}</div>${bredNeed(c)?`<button class="btn pri" style="width:100%;margin-top:8px" data-bp>Pick its moves from ${esc(g.par[1].name)}</button>`:''}`}
/* first parent, second parent, then what they could have */
function breedSheet(){let a=null,b=null;const el=openSheet('<div id="bs"></div>',rerender);
  const row=(x,no,sub)=>`<button class="item" data-who="${x.id}" ${no?'disabled':''}><span class="ic pic">${draw(x.sp,x.sleeping?'sleep':'ok')}</span><span class="grow"><div class="nm">${esc(x.name)}</div><div class="ds">Lv ${x.lv} ${SP[x.sp].n}</div>${no||sub?`<div class="ds">${no||sub}</div>`:''}</span>${scTag(SP[x.sp].sc)}</button>`;
  const list=(f,sub)=>S.crea.map(x=>({x,no:f(x)})).sort((p,q)=>!!p.no-!!q.no||q.x.lv-p.x.lv).map(o=>row(o.x,o.no,o.no?'':sub&&sub(o.x))).join('');
  const paint=()=>{const box=$('#bs',el);
    if(!a){box.innerHTML=`<h3>Who is the first parent?</h3><p class="muted" style="margin:-4px 0 10px;font-size:13px">Lv ${BREED.lv[0]} to ${BREED.lv[1]}, with ${BREED.bond} bond or more.</p><div class="list">${list(breedBlock)}</div>`;return}
    if(!b){box.innerHTML=`<h3>Who goes with ${esc(a.name)}?</h3><p class="muted" style="margin:-4px 0 10px;font-size:13px">The same school makes a stronger baby. With another school, it brings two moves from the parent it doesn’t take after.</p><div class="list">${list(x=>x.id===a.id?'Already chosen':breedBlock(x)||pairBlock(a,x),x=>SP[x.sp].sc===SP[a.sp].sc?`Same school: ${upPc()} on every stat`:`${SC[SP[x.sp].sc].n} suits ${SC[SP[a.sp].sc].n}: two moves, no bonus`)}</div><div class="foot"><button class="btn grow" data-back>Back</button></div>`;return}
    const same=SP[a.sp].sc===SP[b.sp].sc,no=nestBlock(a,b),KS=[['hp','HP'],['atk','Atk'],['def','Def'],['spd','Spd']],L=50,q=Math.round(breedOdds(a,b)*100),out=S.party.filter(id=>id===a.id||id===b.id).length;
    const kid=(p,o,n)=>{if(!n)return '';const g=breedEgg(p,o),id=g.sp,pc=k=>{const v=Math.round((stat(id,L,k,g.bred)/stat(id,L,k)-1)*100);return (v>0?'+':v<0?'−':'')+Math.abs(v)+'%'};
      return `<div class="kid"><div class="row" style="gap:10px;align-items:center;flex-wrap:nowrap"><span class="ic pic">${draw(id,'happy')}</span><span class="grow"><div class="nm">${SP[id].n} ${scTag(SP[id].sc)}</div><div class="ds">Takes after ${esc(p.name)}${g.bred.opts&&g.bred.opts.length?`, with ${Math.min(BREED.moves,g.bred.opts.length)} moves from ${esc(o.name)}`:''}</div></span><b class="odds">${n}%</b></div><div class="stat4 sm">${KS.map(([k,l])=>`<div><b>${pc(k)}</b><span>${l}</span></div>`).join('')}</div></div>`};
    const twins=babyOf(a.sp)===babyOf(b.sp),bare=[a,b].find(c=>!babyOf(c.sp));
    box.innerHTML=`<h3>${esc(a.name)} and ${esc(b.name)}</h3><p class="muted" style="margin:-4px 0 10px;font-size:13px">${twins?'There is only one way this can go.':bare?`${SP[bare.sp].n} has no baby form, so there is only one way this can go.`:a.lv===b.lv?'An even toss.':'A toss, leaning a little to the parent with the higher level.'} The stats are against an ordinary one.</p>
     <div class="kids">${twins?kid(a,b,100):kid(a,b,q)+kid(b,a,100-q)}</div>
     <p class="muted" style="font-size:13px;margin:8px 0 0">The average of its parents’ builds${same?`, and ${upPc()} for sharing a school`:'. You pick its moves when it hatches'}.</p>
     <ul style="padding-left:18px;margin:14px 0 0"><li>Both are away for <b>${timeLeft(breedHours(a,b)*3.6e6)}</b>, and nobody can call them back.${out?' Whoever is in your party leaves it.':''}</li><li>Then the egg takes ${BREED.hatch[0]} to ${BREED.hatch[1]} hours.${denFull()?' <b>Your Den is full</b>, so make room before it hatches.':''}</li><li>Neither can breed again for ${BREED.rest[0]} to ${BREED.rest[1]} days.</li><li>The baby starts at Lv 1 and can’t have young of its own.</li></ul>
     <div class="foot"><button class="btn grow" data-back>Back</button><button class="btn pri grow" data-go ${no?'disabled':''}>${no||`<span>Leave them to it<small style="display:block;font-weight:600;opacity:.85">${BREED.gl} glints</small></span>`}</button></div>`};
  const top=()=>{paint();$('.box',el).scrollTop=0};
  el.addEventListener('click',e=>{const q=x=>e.target.closest('['+x+']');let t;
    if(t=q('data-who')){if(t.disabled)return;const c=byId(t.dataset.who);if(!a)a=c;else b=c;SFX.tap();top();return}
    if(q('data-back')){if(b)b=null;else a=null;top();return}
    if(q('data-go')){catchUp();const no=nestBlock(a,b);if(no||!nestStart(a,b)){toast(no||'They can’t go right now.',1);return}
      SFX.win();el.close();refreshHeader();toast(`${a.name} and ${b.name} wander off together. Don’t ask.`)}});
  paint()}
