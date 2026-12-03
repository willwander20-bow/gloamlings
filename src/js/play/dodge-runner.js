/* ============ play: Lantern slip (dodge runner, Shadow's game) ============ */
/* Three lanes. Lantern light falls down them; the creature slips between lanes to stay in the dark.
   Score = rows of light slipped past. Three catches in the light end the round early.
   Controls: swipe left/right anywhere, or tap the left/right side of the creature. Arrow keys on desktop.
   Rows never close all three lanes, and a two-lane row always leaves a lane reachable in time. */
playRegister({id:'dodge-runner',n:'Lantern slip',unit:'slipped',par:32,sec:30,
 line:'The lamplighters of Veilwood walk their rounds at dusk. A shadow’s whole art is not being where the light lands.',
 how:'Swipe or tap left and right to change lanes. Stay out of the lantern light. Three catches and you’re seen.',
 run(ctx){
  const A=ctx.area,L=3,lives0=3,CY=.84,CH=.13,HH=.12;
  if(!document.getElementById('lslip-css')){const st=document.createElement('style');st.id='lslip-css';st.textContent=
   `.lslip{background:linear-gradient(#141633,#1d1f3d 60%,#262848);touch-action:none}
    .lslip .ln{position:absolute;top:0;bottom:0;width:1px;background:rgba(170,175,230,.12)}
    .lslip .lamp{position:absolute;left:0;top:0;border-radius:50%;pointer-events:none;will-change:transform;
     background:radial-gradient(circle,rgba(255,226,150,.95) 0 14%,rgba(255,200,110,.55) 30%,rgba(255,190,90,.18) 58%,rgba(255,190,90,0) 72%)}
    .lslip .me{position:absolute;left:0;top:0;pointer-events:none;will-change:transform;transition:transform .11s ease-out}
    .lslip .me svg{width:100%;height:100%;display:block}
    .lslip .me.hit{animation:lslipHit .5s steps(2) 2}
    .lslip .flash{position:absolute;inset:0;background:rgba(255,210,120,.35);opacity:0;pointer-events:none;transition:opacity .25s}
    .lslip .flash.on{opacity:1;transition:none}
    .lslip .pips{position:absolute;left:10px;top:8px;font:600 13px/1 ui-monospace,monospace;color:#c9cdf5;letter-spacing:2px;pointer-events:none}
    .lslip .hint{position:absolute;left:0;right:0;bottom:4%;text-align:center;font-size:12.5px;color:rgba(200,205,245,.7);pointer-events:none;transition:opacity .6s}
    @keyframes lslipHit{50%{opacity:.25}}`;document.head.appendChild(st)}
  A.classList.add('lslip');A.innerHTML='';
  for(let i=1;i<L;i++){const d=document.createElement('div');d.className='ln';d.style.left=(i*100/L)+'%';A.appendChild(d)}
  const flash=document.createElement('div');flash.className='flash';A.appendChild(flash);
  const pips=document.createElement('div');pips.className='pips';A.appendChild(pips);
  const hint=document.createElement('div');hint.className='hint';hint.textContent='swipe or tap a side';A.appendChild(hint);
  const me=document.createElement('div');me.className='me';me.innerHTML=draw(ctx.c.sp,'ok');A.appendChild(me);

  let W=A.clientWidth||300,H=A.clientHeight||300,lane=1,lives=lives0,score=0,t=0,nextRow=.9,safeUntil=0,last=0,lastOpen=1;
  const rows=[]; // {y, lanes:[i...], els:[...], passed}
  const laneX=i=>(i+.5)*W/L, size=()=>Math.min(W/L*.9,H*.26);
  function place(){const s=size();me.style.width=me.style.height=s+'px';me.style.transform=`translate(${laneX(lane)-s/2}px,${CY*H-s/2}px)`}
  function showLives(){pips.textContent='●'.repeat(lives)+'○'.repeat(lives0-lives)}
  function move(d){if(ctx.over())return;const n=Math.max(0,Math.min(L-1,lane+d));if(n===lane)return;lane=n;place();ctx.sfx.tap();if(hint.style.opacity!=='0')hint.style.opacity='0'}
  place();showLives();ctx.score(0);

  const ctx_sec=PLAY['dodge-runner'].sec;
  /* difficulty over the round: fall speed (areas per second) and gap between rows (seconds) */
  const speed=()=>.55+Math.min(1,t/ctx_sec)*.55, gap=()=>Math.max(.48,1-.5*Math.min(1,t/ctx_sec));
  function spawnRow(){
   /* two lanes closed only if the open lane is at most one lane from the last row's open lane, and after the first few seconds */
   let lanes;const two=t>4&&Math.random()<Math.min(.55,.15+t/ctx_sec*.5);
   if(two){const open=Math.max(0,Math.min(L-1,lastOpen+(Math.floor(Math.random()*3)-1)));lanes=[0,1,2].filter(i=>i!==open);lastOpen=open}
   else{const k=Math.floor(Math.random()*L);lanes=[k];lastOpen=[0,1,2].filter(i=>i!==k)[Math.floor(Math.random()*2)]}
   const s=W/L*.92,els=lanes.map(i=>{const e=document.createElement('div');e.className='lamp';e.style.width=e.style.height=s+'px';A.insertBefore(e,me);return e});
   rows.push({y:-HH,lanes,els,passed:false})}

  function hit(){lives--;showLives();safeUntil=t+1.1;ctx.sfx.hit();me.classList.remove('hit');void me.offsetWidth;me.classList.add('hit');
   flash.classList.add('on');requestAnimationFrame(()=>flash.classList.remove('on'));
   if(lives<=0){ctx.sfx.fail();ctx.later(()=>ctx.end(score),450);dead=true}}
  let dead=false;

  function frame(now){
   if(ctx.over()||!A.isConnected){cleanup();return}
   const dt=last?Math.min(.05,(now-last)/1000):0;last=now;
   if(!dead){t+=dt;
    W=A.clientWidth||W;H=A.clientHeight||H;
    nextRow-=dt;if(nextRow<=0){spawnRow();nextRow=gap()}
    const v=speed(),s=W/L*.92;
    for(let r=rows.length-1;r>=0;r--){const R=rows[r];R.y+=v*dt;
     R.els.forEach((e,k)=>{e.style.transform=`translate(${laneX(R.lanes[k])-s/2}px,${R.y*H-s/2}px)`});
     /* overlap with the creature's band */
     if(!R.passed&&Math.abs(R.y-CY)<(HH+CH)/2*.8&&R.lanes.includes(lane)&&t>=safeUntil){R.passed=true;R.caught=true;hit()}
     if(!R.passed&&R.y-HH/2>CY+CH/2){R.passed=true;score++;ctx.score(score);if(score%10===0)ctx.sfx.buff()}
     if(R.y>1+HH){R.els.forEach(e=>e.remove());rows.splice(r,1)}}}
   requestAnimationFrame(frame)}
  requestAnimationFrame(frame);

  /* input: swipe, or tap left/right of the creature */
  let sx=0,sy=0,down=false;
  A.addEventListener('pointerdown',e=>{e.preventDefault();down=true;sx=e.clientX;sy=e.clientY});
  A.addEventListener('pointerup',e=>{if(!down)return;down=false;const dx=e.clientX-sx,dy=e.clientY-sy;
   if(Math.abs(dx)>24&&Math.abs(dx)>Math.abs(dy)){move(dx<0?-1:1);return}
   const r=A.getBoundingClientRect(),x=e.clientX-r.left;move(x<laneX(lane)?-1:1)});
  A.addEventListener('pointercancel',()=>{down=false});
  const key=e=>{if(ctx.over()||!A.isConnected){cleanup();return}if(e.key==='ArrowLeft'){e.preventDefault();move(-1)}else if(e.key==='ArrowRight'){e.preventDefault();move(1)}};
  document.addEventListener('keydown',key);
  function cleanup(){document.removeEventListener('keydown',key);if(ro)ro.disconnect()}
  const ro=window.ResizeObserver?new ResizeObserver(()=>{W=A.clientWidth||W;H=A.clientHeight||H;place()}):null;if(ro)ro.observe(A);
  ctx.countdown(ctx_sec);
 }});
