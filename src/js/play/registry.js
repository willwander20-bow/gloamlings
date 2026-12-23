/* ============ play: game registry ============ */
/* Play launches the creature's preferred game. Each game lives in its own file under js/play/
   and registers itself:
     playRegister({id, n, line, how, unit, par, sec, ready, run(ctx)})
       id    matches the file name and PLAY_SCHOOL / PLAY_OVERRIDE
       n     the game's name; line: Silas's fiction line; how: one line of rules
       unit  word after the score ("caught"); par: a great round's score (sets rewards)
       sec   round length in seconds (under 60); ready:false shows "Coming soon"
       run(ctx) starts a round. ctx gives:
         ctx.area   the square play area (an element; draw anything in it)
         ctx.c      the creature playing; ctx.sfx = SFX
         ctx.score(n)   set the shown score; ctx.time(s) set the shown clock
         ctx.every(fn,ms) / ctx.later(fn,ms)  timers that stop when the round ends
         ctx.countdown(sec)  runs the clock and ends the round at 0 with the current score
         ctx.end(score)  ends the round once; rewards, high score and the result screen follow
         ctx.over()  true once the round has ended
   Rewards (joy, bond, XP, glints) and the daily glint cap are handled here from PLAY_RULES. */
const PLAY={},PLAY_IDS=[];
function playRegister(g){if(!PLAY[g.id])PLAY_IDS.push(g.id);PLAY[g.id]=Object.assign({ready:true,unit:'points',par:10,sec:30,line:'',how:''},g)}
function playState(){const p=S.play||(S.play={});p.hi=p.hi||{};p.loved=p.loved||{};p.glDay=p.glDay||'';p.gl=+p.gl||0;return p}
/* the species' preferred game, whether built yet or not */
function playFav(sp){return PLAY_OVERRIDE[sp]||PLAY_SCHOOL[SP[sp]&&SP[sp].sc]||'wisp-chase'}
function playHi(id){return playState().hi[id]||0}
function playGlintsLeft(){const p=playState();if(p.glDay!==todayKey()){p.glDay=todayKey();p.gl=0}return Math.max(0,PLAY_RULES.glintDay-p.gl)}
/* rewards for a finished round; kind is 'fav', 'other' or 'stand' */
function playRewards(c,g,score,kind){const R=PLAY_RULES,m=R[kind]||{joy:1,bond:1,xp:1},tier=Math.min(R.tierMax,Math.max(0,score/g.par));
  const joy=Math.round(Math.min(R.joyCap,(R.joyBase+R.joyTier*tier)*m.joy)),bond=+(R.bondTier*tier*m.bond).toFixed(1),xp=Math.round(tier*R.xpWin*foeXp(c.lv)*m.xp),want=Math.round(R.glintsTier*tier);
  return {tier,joy,bond,xp,want,gl:Math.min(want,playGlintsLeft())}}

/* Play button: sleeping or exhausted creatures can't play; otherwise show the preferred game */
function playGame(c=act()){if(!c)return;if(c.sleeping){toast(c.name+' is asleep.');return}if(c.energy<PLAY_RULES.minEnergy){toast(c.name+' is too tired to play. Let it rest.');return}
  const fav=playFav(c.sp);if(PLAY[fav]&&PLAY[fav].ready)playIntro(c,fav,'fav');else playIntro(c,'wisp-chase','stand')}

function playIntro(c,id,kind){const g=PLAY[id],fav=playFav(c.sp),p=playState();
  const el=document.createElement('div');el.className='ov rays playing';$('#layer').appendChild(el);
  const note=kind==='fav'?(p.loved[c.sp]?`<span class="chip" style="font-size:12.5px">${esc(c.name)}’s favourite</span>`:'')
   :kind==='stand'?`<p class="muted" style="margin:0;font-size:13px">${esc(c.name)} has a favourite game I haven’t built yet. Wisp chase will do for now.</p>`
   :`<p class="muted" style="margin:0;font-size:13px">Not its favourite. Less joy than ${PLAY[fav]&&PLAY[fav].ready?esc(PLAY[fav].n):'the real thing'}, but a change is a change.</p>`;
  el.innerHTML=`<div class="in center play-intro"><div class="big-sprite" style="width:min(40%,160px)">${draw(c.sp,'happy')}</div><h3 style="margin:0">${esc(g.n)}</h3>
   ${g.line?`<p style="margin:0">${g.line}</p>`:''}<p class="muted" style="margin:0;font-size:13.5px">${g.how}</p>${note}
   <div class="muted mono" style="font-size:12.5px">Best ${playHi(id)} ${esc(g.unit)} · ${g.sec}s · ${playGlintsLeft()} glints left today</div>
   <button class="btn pri" data-go style="width:100%">Play</button>
   <div class="row" style="gap:8px;justify-content:center"><button class="btn sm ghost" data-try>Try something else</button><button class="btn sm ghost" data-x>Not now</button></div></div>`;
  el.addEventListener('click',e=>{if(e.target.closest('[data-x]')){el.remove();return}
    if(e.target.closest('[data-try]')){el.remove();playPicker(c,id);return}
    if(e.target.closest('[data-go]')){ac();playRound(el,c,id,kind)}})}

/* every other game; unbuilt ones show Coming soon */
function playPicker(c,cur){const fav=playFav(c.sp),favReady=PLAY[fav]&&PLAY[fav].ready;
  const rows=PLAY_IDS.filter(id=>id!==cur).map(id=>{const g=PLAY[id];return `<button class="btn" style="width:100%;justify-content:space-between" data-pick="${id}" ${g.ready?'':'disabled'}><span>${esc(g.n)}</span><span class="muted mono" style="font-size:12px">${g.ready?'Best '+playHi(id):'Coming soon'}</span></button>`}).join('');
  const sh=openSheet(`<h3 style="margin-top:0">Try something else</h3><p class="muted" style="margin:-4px 0 10px;font-size:13px">${esc(c.name)} gets less out of a game that isn’t its favourite.</p><div style="display:grid;gap:8px">${rows}</div><div style="height:10px"></div><button class="btn" style="width:100%" data-close>Back</button>`,null);
  sh.addEventListener('click',e=>{if(e.target.closest('[data-close]')){sh.close();playGame(c);return}const b=e.target.closest('[data-pick]');if(!b||b.disabled)return;sh.close();
    const id=b.dataset.pick;playIntro(c,id,id===fav&&favReady?'fav':favReady?'other':'stand')})}

/* games you play by ear: the music steps aside for them */
const PLAY_OWN_TUNE=['rhythm-tap','memory-sequence','match-merge'];
/* run one round inside the overlay el */
function playRound(el,c,id,kind){const g=PLAY[id];
  if(!g.ready){el.innerHTML=`<div class="in center"><h3>${esc(g.n)}</h3><p class="muted">Coming soon. I’m still working out the rules, and the rules keep arguing back.</p><button class="btn pri" data-x style="width:100%">Back</button></div>`;el.onclick=e=>{if(e.target.closest('[data-x]'))el.remove()};return}
  el.innerHTML=`<div class="in"><div class="row" style="justify-content:space-between"><h3>${esc(g.n)}</h3><span class="chip mono" data-pt>${g.sec}s</span><span class="chip mono">${esc(g.unit[0].toUpperCase()+g.unit.slice(1))} <b data-ps>0</b></span></div><p class="muted" style="margin:0">${g.how}</p><div class="playarea" data-pa></div></div>`;
  if(PLAY_OWN_TUNE.includes(id))playMusic(null,.5);
  const timers=[];let ended=false,cur=0;
  const ctx={area:$('[data-pa]',el),c,sfx:SFX,over:()=>ended,
    score(n){cur=n;$('[data-ps]',el).textContent=n},time(s){$('[data-pt]',el).textContent=s+'s'},
    every(fn,ms){const t=setInterval(()=>{if(!ended)fn()},ms);timers.push(()=>clearInterval(t));return t},
    later(fn,ms){const t=setTimeout(()=>{if(!ended)fn()},ms);timers.push(()=>clearTimeout(t));return t},
    countdown(sec){let t=sec;ctx.time(t);ctx.every(()=>{t--;ctx.time(Math.max(0,t));if(t<=0)ctx.end(cur)},1000)},
    end(score){if(ended)return;ended=true;timers.forEach(f=>f());playFinish(el,c,g,Math.max(0,Math.floor(+score||0)),kind)}};
  try{g.run(ctx)}catch(err){console.error(err);ctx.end(0)}}

function playFinish(el,c,g,score,kind){const R=PLAY_RULES,p=playState(),r=playRewards(c,g,score,kind);
  c.joy=Math.min(100,c.joy+r.joy);c.energy=Math.max(0,c.energy-R.energy);c.belly=Math.max(0,c.belly-R.belly);c.bond=Math.min(100,c.bond+r.bond);
  S.glints+=r.gl;p.gl+=r.gl;S.stats.plays++;evoCared(c);const lv=giveXp(c,r.xp);
  const best=score>playHi(g.id)&&score>0;if(best)p.hi[g.id]=score;
  const loved=kind==='fav'&&!p.loved[c.sp]&&r.tier>0;if(loved)p.loved[c.sp]=1;
  save();SFX.win();playMusic('home',3);
  const head=r.tier>=1?'Excellent chaos':r.tier>=.5?'Respectable':'A start';
  $('.in',el).innerHTML=`<div class="center"><h3>${head}</h3><p>${score} ${esc(g.unit)}${best?' · <b>new best</b>':''}. Joy +${r.joy}, XP +${r.xp}, ${r.gl} glint${r.gl===1?'':'s'}${r.gl<r.want?' (daily cap reached)':''}.</p>
   ${loved?`<p><b>${esc(c.name)} loved that.</b> ${esc(g.n)} is its favourite game.</p>`:''}${lv.includes('lv')?`<p><b>${esc(c.name)} reached level ${c.lv}.</b></p>`:''}
   <div class="big-sprite">${draw(c.sp,loved?'happy':'dizzy')}</div><button class="btn pri" data-done style="margin-top:10px">Back home</button></div>`;
  $('[data-done]',el).onclick=()=>{el.remove();petKey='';paintHome(true);setTemp(loved?'happy':'dizzy',3200);checkMedals();if(lv.includes('lv'))SFX.lvl()}}

/* Ledger rows: one per game with a high score */
function playLedger(){const p=playState();return `<div>Play sessions: ${S.stats.plays}</div>`+PLAY_IDS.filter(id=>PLAY[id].ready).map(id=>`<div>${esc(PLAY[id].n)} best: ${p.hi[id]||0}</div>`).join('')}

/* debug: debugPlay('dodge-runner') opens any game for the active creature, ignoring energy */
function debugPlay(id='wisp-chase',kind='stand'){if(!PLAY[id])return 'no such game: '+id+' ('+PLAY_IDS.join(', ')+')';playIntro(act(),id,kind);return 'ok'}
