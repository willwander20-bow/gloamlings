/* ============ play: Lamp watch (timing stop) ============ */
/* A lighthouse beam sweeps the bay. Tap anywhere to stop it; if it stops on the boat's lit lane
   the boat gets home. Dead centre (the bright inner lane) is worth 3, the rest of the lane 1.
   Each boat brought home speeds the beam up and narrows the next lane; a miss eases it back.
   Feedback is all on screen (text, flash, boat), so it plays the same with sound off. */
playRegister({id:'timing-stop',n:'Lamp watch',unit:'points',par:38,sec:30,
 line:'On Candlecoast one lamp swings over the whole bay. Stop the beam on a boat and it finds the harbour. Miss, and it finds a story.',
 how:'Tap anywhere to stop the beam on the boat. Dead centre is worth three.',
 run(ctx){const pa=ctx.area,NS='http://www.w3.org/2000/svg',OX=50,OY=96,R=150,BR=50,SWEEP=58,BEAM=2.6;
  /* tuning: lane half-width (deg) and beam speed (deg/s) */
  const W0=13,WMIN=5.5,WSTEP=.75,V0=70,VMAX=175,VUP=7,VDOWN=12,PERFECT=.36,PAUSE=620;
  let score=0,a=-SWEEP,dir=1,v=V0,w=W0,tgt=0,state='run',last=0,hits=0,streak=0;
  const rad=d=>d*Math.PI/180,pt=(d,r)=>[(OX+r*Math.sin(rad(d))).toFixed(2),(OY-r*Math.cos(rad(d))).toFixed(2)];
  const wedge=(c,h,r)=>{const p=pt(c-h,r),q=pt(c+h,r);return `M${OX},${OY}L${p[0]},${p[1]}A${r},${r} 0 0 1 ${q[0]},${q[1]}Z`};
  let stars='';for(let i=0;i<26;i++)stars+=`<circle cx="${(Math.random()*100).toFixed(1)}" cy="${(Math.random()*34).toFixed(1)}" r="${(.25+Math.random()*.45).toFixed(2)}" fill="#fff" opacity="${(.35+Math.random()*.5).toFixed(2)}"/>`;
  if(starsGone())stars=loneStar(74,12,.16);
  pa.style.background=starsGone()?'linear-gradient(#000 0,#070a14 38%,#123049 40%,#0b1e30 100%)':'linear-gradient(#0c1330 0,#1a2552 38%,#123049 40%,#0b1e30 100%)';
  pa.innerHTML=`<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" style="position:absolute;inset:0;width:100%;height:100%;display:block" aria-hidden="true">
   <defs><radialGradient id="tsBeam" cx="${OX}" cy="${OY}" r="${R}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff6c4" stop-opacity=".95"/><stop offset=".55" stop-color="#ffd75a" stop-opacity=".45"/><stop offset="1" stop-color="#ffd75a" stop-opacity="0"/></radialGradient></defs>
   ${stars}<path d="M0,40 Q25,38.6 50,40 T100,40" stroke="#3f5f8a" stroke-width=".5" fill="none" opacity=".7"/>
   <g data-lane><path data-lw fill="#9be7ff" opacity=".16"/><path data-lp fill="#9be7ff" opacity=".28"/><path data-le fill="none" stroke="#9be7ff" stroke-width=".5" stroke-dasharray="1.5 1.5" opacity=".75"/></g>
   <g data-boat><path d="M-5,0 L5,0 L3.4,2.6 L-3.4,2.6Z" fill="#e9d8b4"/><path d="M0,-.2 L0,-7.5 L4,-1.2Z" fill="#f4efe1"/><path d="M-.6,-.2 L-.6,-6 L-3.6,-1.2Z" fill="#c9b78f"/><circle data-blamp cx="0" cy="-8.3" r=".9" fill="#ffd75a" opacity=".4"/></g>
   <path data-beam fill="url(#tsBeam)"/>
   <path d="M44.5,100 L55.5,100 L53.6,87 L46.4,87Z" fill="#e8e1d1"/><path d="M45.3,94.6 L54.7,94.6 L54.3,92.2 L45.7,92.2Z" fill="#b5483f"/><path d="M46.2,89.6 L53.8,89.6 L53.5,88.2 L46.5,88.2Z" fill="#b5483f"/>
   <rect x="46.2" y="83.6" width="7.6" height="3.6" rx=".6" fill="#2a3150"/><circle data-lamp cx="${OX}" cy="85.4" r="2.2" fill="#fff6c4"/><path d="M45.4,83.8 L54.6,83.8 L50,80.2Z" fill="#b5483f"/>
  </svg>
  <div data-pet style="position:absolute;left:3%;bottom:2%;width:23%;pointer-events:none">${draw(ctx.c.sp,'happy')}</div>
  <div data-msg aria-live="polite" style="position:absolute;left:0;right:0;top:20%;text-align:center;font-weight:800;font-size:clamp(20px,6vw,28px);color:#fff6c4;text-shadow:0 2px 8px #000a;pointer-events:none;transition:opacity .25s;opacity:0"></div>
  <div data-hint style="position:absolute;left:0;right:0;top:6%;text-align:center;font-size:13px;color:#cfe3ff;opacity:.85;pointer-events:none">Tap anywhere when the beam crosses the boat</div>`;
  const $q=s=>pa.querySelector(s),beam=$q('[data-beam]'),boat=$q('[data-boat]'),lw=$q('[data-lw]'),lp=$q('[data-lp]'),le=$q('[data-le]'),msg=$q('[data-msg]'),lamp=$q('[data-blamp]');let hint=$q('[data-hint]');
  function place(){/* a new boat at least 22 degrees from where the beam is now, within reach */
   let t;do t=-44+Math.random()*88;while(Math.abs(t-a)<22);tgt=t;
   lw.setAttribute('d',wedge(tgt,w,R));lp.setAttribute('d',wedge(tgt,w*PERFECT,R));le.setAttribute('d',wedge(tgt,w,R));
   const b=pt(tgt,BR);boat.setAttribute('transform',`translate(${b[0]},${b[1]}) scale(.9)`);lamp.setAttribute('opacity','.4');boat.style.opacity=1}
  function show(t,col){msg.textContent=t;msg.style.color=col;msg.style.opacity=1;ctx.later(()=>{msg.style.opacity=0},PAUSE-120)}
  function stop(){if(state!=='run'||ctx.over())return;state='hold';if(hint){hint.remove();hint=null}
   const off=Math.abs(a-tgt);let pts=0;
   if(off<=w*PERFECT){pts=3;streak++;show(streak>2?`Dead centre +3 · ${streak} in a row`:'Dead centre +3','#fff6c4');ctx.sfx.gold()}
   else if(off<=w){pts=1;streak=0;show('Home +1','#cfe3ff');ctx.sfx.wisp()}
   else{streak=0;show('Missed','#ff9d8a');ctx.sfx.miss()}
   if(pts){score+=pts;hits++;ctx.score(score);lamp.setAttribute('opacity','1');w=Math.max(WMIN,w-WSTEP);v=Math.min(VMAX,v+VUP)}
   else{w=Math.min(W0,w+WSTEP);v=Math.max(V0,v-VDOWN);boat.style.opacity=.45}
   beam.setAttribute('opacity',pts?'1':'.55');
   ctx.later(()=>{beam.setAttribute('opacity','1');place();last=0;state='run'},PAUSE)}
  function frame(now){if(ctx.over()||!pa.isConnected){document.removeEventListener('keydown',key);return}
   if(state==='run'){if(last){a+=dir*v*Math.min(.05,(now-last)/1000);if(a>SWEEP){a=SWEEP;dir=-1}if(a<-SWEEP){a=-SWEEP;dir=1}}last=now}
   beam.setAttribute('d',wedge(a,BEAM,R));requestAnimationFrame(frame)}
  function key(e){if(e.key===' '||e.key==='Enter'){e.preventDefault();stop()}}
  pa.addEventListener('pointerdown',e=>{e.preventDefault();stop()});document.addEventListener('keydown',key);
  place();requestAnimationFrame(frame);ctx.countdown(30)}});
