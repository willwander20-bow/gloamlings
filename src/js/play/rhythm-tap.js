/* ============ play: Heartmoor drum (rhythm tap) ============ */
/* Rings close in on the creature; tap anywhere as each ring lands on the heart ring.
   Fully visual, so it plays with sound off; with sound on, every beat is a soft "lub" thump.
   Perfect = 2, good = 1. A tap with no beat near it is a stumble: -1 and the streak resets,
   and a tap a little too early spends that beat as a miss, so mashing scores badly.
   The tempo climbs from about 84 to 120 bpm, and "lub-dub" doubles appear after the first third.
   Score of a clean round is about 2 x the beat count (~82, 74 to 92); par 60 is a good, not flawless, round. */
playRegister({id:'rhythm-tap',n:'Heartmoor drum',unit:'beats',par:60,sec:30,
 line:'The ground on Heartmoor keeps a pulse. Nobody has found the heart. Gloamlings dance to it anyway.',
 how:'Tap anywhere as each ring meets the heart. Spot on scores two. Mashing scores nothing.',
 run(ctx){
  const SEC=30,LEAD=1.6,APPROACH=1.15,PERFECT=.075,GOOD=.16,STRAY=.3;
  const wa=ctx.area;
  if(!document.getElementById('rt-css')){const st=document.createElement('style');st.id='rt-css';st.textContent=`
.rt{background:radial-gradient(circle at 50% 50%,#5a1f2c 0,#2b0f1a 62%,#16070d 100%);touch-action:none;cursor:pointer}
.rt-glow{position:absolute;left:50%;top:50%;width:70%;height:70%;margin:-35% 0 0 -35%;border-radius:50%;background:radial-gradient(circle,rgba(255,96,110,.28),rgba(255,96,110,0) 65%);pointer-events:none;transition:transform .18s ease-out,opacity .18s}
.rt-heart{position:absolute;left:50%;top:50%;width:34%;height:34%;margin:-17% 0 0 -17%;border-radius:50%;border:4px solid #ffb3b8;box-shadow:0 0 18px rgba(255,120,130,.55),inset 0 0 14px rgba(255,120,130,.35);pointer-events:none;transition:transform .1s ease-out,border-color .1s}
.rt-heart.hit{transform:scale(1.1);border-color:#fff}
.rt-heart.bad{border-color:#7d4650}
.rt-sp{position:absolute;left:50%;top:50%;width:26%;height:26%;margin:-13% 0 0 -13%;pointer-events:none;transition:transform .12s ease-out}
.rt-sp svg{width:100%;height:100%}
.rt-sp.bob{transform:translateY(-8%) scale(1.06)}
.rt-ring{position:absolute;left:50%;top:50%;width:34%;height:34%;margin:-17% 0 0 -17%;border-radius:50%;border:3px solid #ff8f9a;pointer-events:none;will-change:transform,opacity}
.rt-ring.dub{border-color:#ffd27a;border-style:dashed}
.rt-word{position:absolute;left:50%;top:6%;transform:translateX(-50%);font-weight:800;font-size:22px;letter-spacing:.04em;color:#fff;text-shadow:0 2px 6px rgba(0,0,0,.6);pointer-events:none;animation:rtword .55s ease-out forwards}
.rt-word.good{color:#ffd27a}.rt-word.miss{color:#c98a92}
.rt-streak{position:absolute;left:0;right:0;bottom:7%;text-align:center;font:700 14px var(--f-body);color:#ffcfd3;opacity:.85;pointer-events:none}
.rt-hint{position:absolute;left:0;right:0;top:50%;margin-top:22%;text-align:center;font-weight:700;color:#ffdfe2;pointer-events:none;transition:opacity .4s}
@keyframes rtword{from{opacity:1;transform:translate(-50%,6px) scale(.9)}to{opacity:0;transform:translate(-50%,-14px) scale(1.08)}}
@media (prefers-reduced-motion:reduce){.rt-word{animation-duration:.01s}.rt-glow,.rt-heart,.rt-sp{transition:none}}`;document.head.appendChild(st)}
  wa.classList.add('rt');
  wa.innerHTML=`<div class="rt-glow"></div><div class="rt-heart"></div><div class="rt-sp">${draw(ctx.c.sp,'happy')}</div><div class="rt-streak"></div><div class="rt-hint">Get ready…</div>`;
  const glow=$('.rt-glow',wa),heart=$('.rt-heart',wa),sp=$('.rt-sp',wa),streakEl=$('.rt-streak',wa),hint=$('.rt-hint',wa);

  /* beat chart, in seconds from round start: bars of 8 eighth-note slots, tempo rising */
  const EASY=['x.x.x.x.','x.x.x...','x...x.x.','x.x...x.'],HEART=['x.xx..x.','xx..x.x.','x.x.xx..','xx..xx..'];
  const beats=[];let t=LEAD;
  while(t<SEC-1){const p=(t-LEAD)/(SEC-LEAD),bpm=84+36*p,eighth=30/bpm,pool=p<.33?EASY:Math.random()<.6?HEART:EASY,pat=pick(pool);
   for(let i=0;i<8;i++){const at=t+i*eighth;if(pat[i]==='x'&&at<SEC-1){const dub=i>0&&pat[i-1]==='x';beats.push({at,dub,done:false,el:null})}}
   t+=8*eighth}

  let score=0,streak=0,best=0,next=0,thump=0;const t0=performance.now()/1000;const now=()=>performance.now()/1000-t0;
  function word(txt,cls){const w=document.createElement('div');w.className='rt-word '+cls;w.textContent=txt;wa.appendChild(w);setTimeout(()=>w.remove(),600)}
  function flash(cls){heart.classList.remove('hit','bad');void heart.offsetWidth;heart.classList.add(cls);setTimeout(()=>heart.classList.remove(cls),140)}
  function setStreak(){best=Math.max(best,streak);streakEl.textContent=streak>=4?streak+' in a row':''}
  function judge(b,how){b.done=true;if(b.el){b.el.remove();b.el=null}
   if(how==='miss'){streak=0;setStreak();word('Miss','miss');flash('bad');return}
   score+=how==='perfect'?2:1;streak++;setStreak();ctx.score(score);word(how==='perfect'?'Perfect':'Good',how==='perfect'?'perfect':'good');flash('hit');
   sp.classList.add('bob');setTimeout(()=>sp.classList.remove('bob'),110);how==='perfect'?ctx.sfx.tap():tone(440,.06,'triangle',.04)}
  function tap(){if(ctx.over())return;ac();const n=now();let bi=-1,bd=9;
   for(let i=next;i<beats.length&&beats[i].at<n+STRAY+.01;i++){const b=beats[i];if(b.done)continue;const d=Math.abs(b.at-n);if(d<bd){bd=d;bi=i}}
   if(bi<0||bd>STRAY){score=Math.max(0,score-1);ctx.score(score);streak=0;setStreak();word('Stumble','miss');flash('bad');tone(180,.08,'triangle',.04);return}
   judge(beats[bi],bd<=PERFECT?'perfect':bd<=GOOD?'good':'miss')}
  wa.addEventListener('pointerdown',e=>{e.preventDefault();tap()});
  const key=e=>{if(ctx.over()){document.removeEventListener('keydown',key);return}if((e.code==='Space'||e.code==='Enter')&&!e.repeat){e.preventDefault();tap()}};
  document.addEventListener('keydown',key);

  function frame(){if(ctx.over()){document.removeEventListener('keydown',key);return}
   const n=now();if(n>LEAD-.4)hint.style.opacity='0';
   while(next<beats.length&&(beats[next].done||beats[next].at<n-GOOD)){const b=beats[next];if(!b.done)judge(b,'miss');next++}
   for(let i=next;i<beats.length&&beats[i].at<n+APPROACH;i++){const b=beats[i];if(b.done)continue;
    if(!b.el){b.el=document.createElement('div');b.el.className='rt-ring'+(b.dub?' dub':'');wa.insertBefore(b.el,sp)}
    const k=(b.at-n)/APPROACH,s=1+Math.max(-.08,k)*1.7;b.el.style.transform=`scale(${s})`;b.el.style.opacity=String(Math.min(1,(1-k)*2.2))}
   /* the pulse: a thump and a glow on each beat, even if the player hasn't tapped */
   while(thump<beats.length&&beats[thump].at<=n){const b=beats[thump++];sfxPlay((a,o,t)=>INST.taiko(a,o,0,t,.1,b.dub?.3:.22));glow.style.transform='scale(1.12)';glow.style.opacity='1';setTimeout(()=>{glow.style.transform='';glow.style.opacity='.75'},120)}
   requestAnimationFrame(frame)}
  ctx.score(0);ctx.countdown(SEC);requestAnimationFrame(frame);
 }});
