/* ============ play: Gloamstone toss (Toss and aim) ============ */
/* Drag up from anywhere in the pond and let go: the stone flies the way you dragged, and the
   longer the drag, the farther it goes (the dotted line shows where it lands in still air).
   Three lily pads drift across the pond at near, middle and far distances. A stone that lands
   on a pad scores; landing on its glowing heart scores more, and farther pads pay more.
   The wind (shown top left) pushes the stone sideways after release and changes every few
   seconds, and the pads keep drifting while the stone is in the air, so you lead them.
   Positions are fractions of the play area (it may not be square at short viewports);
   hit tests run in pixels against the area's current size. */
playRegister({id:'toss-aim',n:'Gloamstone toss',unit:'points',par:30,sec:30,
 line:'At dusk the marsh keeps whatever you throw it. Land a gloamstone on a lily pad and it glows there till morning. Miss, and the water has it forever. It doesn’t give things back.',
 how:'Drag up and let go to throw. Lead the drifting pads and mind the wind. Far pads and glowing hearts score most.',
 run(ctx){const A=ctx.area;let score=0,wind=0,busy=false,drag=null,throws=0,hits=0;
  A.style.background='radial-gradient(ellipse at 50% 0%,#3b4f7d 0,#1d2b4b 45%,#0f1a30 100%)';A.style.cursor='crosshair';
  const ORG={x:.5,y:.88},RANGE=.84,MAXPULL=.42; // stone start; flight length at full power (of area height); drag for full power (of area width)
  const mk=(tag,css,html)=>{const e=document.createElement(tag);e.style.cssText='position:absolute;pointer-events:none;'+css;if(html!=null)e.innerHTML=html;A.appendChild(e);return e};
  const R=()=>A.getBoundingClientRect();

  /* scenery: reeds at the sides, the thrower on the bank */
  mk('div','left:0;right:0;bottom:0;height:16%;background:linear-gradient(#2c4a35,#1d3326);border-top:2px solid #3f6b4a');
  mk('div','left:3%;bottom:2%;width:20%;max-width:96px;aspect-ratio:1/1;opacity:.95',draw(ctx.c.sp,'happy'));
  const windEl=mk('div','left:10px;top:10px;padding:4px 10px;border-radius:999px;background:rgba(0,0,0,.35);color:#e8f0ff;font:600 13px/1.3 ui-monospace,monospace');
  const tip=mk('div','left:0;right:0;top:44%;text-align:center;color:#e8f0ff;font:600 15px/1.3 system-ui,sans-serif;opacity:.85;transition:opacity .4s','Drag up and let go');

  /* lily pads: lane y, radius (of min side), pad and heart points, drift speed (fraction per second) */
  const PADS=[{y:.62,r:.095,pt:1,hp:2,v:.16},{y:.42,r:.08,pt:2,hp:3,v:.22},{y:.21,r:.066,pt:3,hp:5,v:.28}].map((p,i)=>{
    p.x=.2+Math.random()*.6;p.dir=Math.random()<.5?-1:1;
    p.el=mk('div','border-radius:50%;background:radial-gradient(circle,#ffe7a0 0,#f3c255 22%,#4f9a5a 24%,#3d8048 70%,#2f6a3b 100%);box-shadow:0 2px 0 rgba(0,0,0,.35);transition:transform .15s');
    return p});
  function placePads(){const r=R(),m=Math.min(r.width,r.height);PADS.forEach(p=>{const d=2*p.r*m;Object.assign(p.el.style,{width:d+'px',height:d+'px',left:(p.x*r.width-d/2)+'px',top:(p.y*r.height-d/2)+'px'})})}

  /* the stone waiting on the bank, the aim line and the landing ghost */
  const stone=mk('div','width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#fff 0,#b9d4ff 35%,#5d7fc4 100%);box-shadow:0 0 12px #9ec2ff;left:'+ORG.x*100+'%;top:'+ORG.y*100+'%');
  const svgNS='http://www.w3.org/2000/svg',aim=document.createElementNS(svgNS,'svg');aim.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible';
  const line=document.createElementNS(svgNS,'line');line.setAttribute('stroke','#e8f0ff');line.setAttribute('stroke-width','3');line.setAttribute('stroke-dasharray','2 9');line.setAttribute('stroke-linecap','round');
  const ghost=document.createElementNS(svgNS,'circle');ghost.setAttribute('r','10');ghost.setAttribute('fill','none');ghost.setAttribute('stroke','#e8f0ff');ghost.setAttribute('stroke-width','2');
  aim.append(line,ghost);aim.style.display='none';A.appendChild(aim);

  function setWind(){wind=Math.round((Math.random()*2-1)*3);const a=Math.abs(wind);windEl.textContent=a?'Wind '+(wind<0?'←':'→').repeat(a):'Wind still'}
  setWind();ctx.every(setWind,7000);

  /* drag maths: returns the landing point (still air) or null if too short or not upward */
  function target(e){const r=R(),dx=(e.clientX-drag.x)/r.width,dy=(e.clientY-drag.y)/r.width,len=Math.hypot(dx,dy);
    if(len<.04||dy>-.02)return null;const pow=Math.min(1,len/MAXPULL),ux=dx/len,uy=dy/len;
    return {x:ORG.x+ux*pow*RANGE*r.height/r.width,y:ORG.y+uy*pow*RANGE,pow}}
  function showAim(t){if(!t){aim.style.display='none';return}const r=R();aim.style.display='';
    line.setAttribute('x1',ORG.x*r.width);line.setAttribute('y1',ORG.y*r.height);line.setAttribute('x2',t.x*r.width);line.setAttribute('y2',t.y*r.height);
    ghost.setAttribute('cx',t.x*r.width);ghost.setAttribute('cy',t.y*r.height)}

  A.addEventListener('pointerdown',e=>{if(ctx.over()||busy)return;e.preventDefault();ac();try{A.setPointerCapture(e.pointerId)}catch(_){};drag={x:e.clientX,y:e.clientY,id:e.pointerId}});
  A.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;e.preventDefault();showAim(target(e))});
  const release=e=>{if(!drag||e.pointerId!==drag.id)return;const t=e.type==='pointerup'?target(e):null;drag=null;showAim(null);if(t&&!ctx.over())toss(t)};
  A.addEventListener('pointerup',release);A.addEventListener('pointercancel',release);

  /* flight: the stone arcs to the landing point while wind pushes it and the pads keep moving */
  function toss(t){busy=true;throws++;tip.style.opacity=0;ctx.sfx.tap();
    const land={x:t.x+wind*.035*t.pow,y:t.y},dur=380+t.pow*260,t0=performance.now();stone.style.left=ORG.x*100+'%';
    const fly=now=>{if(ctx.over())return;const k=Math.min(1,(now-t0)/dur),x=ORG.x+(land.x-ORG.x)*k,y=ORG.y+(land.y-ORG.y)*k,s=1+Math.sin(k*Math.PI)*.9*t.pow;
      stone.style.left=x*100+'%';stone.style.top=y*100+'%';stone.style.transform='scale('+s.toFixed(2)+')';
      if(k<1)requestAnimationFrame(fly);else landed(land)};
    requestAnimationFrame(fly)}

  function landed(p){const r=R(),m=Math.min(r.width,r.height);let got=0,heart=false,pad=null;
    for(const q of PADS){const d=Math.hypot((p.x-q.x)*r.width,(p.y-q.y)*r.height),rad=q.r*m;
      if(d<=rad){pad=q;heart=d<=rad*.3;got=heart?q.hp:q.pt;break}}
    const fx=p.x*100+'%',fy=p.y*100+'%';
    if(pad){hits++;score+=got;ctx.score(score);heart?ctx.sfx.gold():ctx.sfx.wisp();
      pad.el.style.transform='scale(1.12)';ctx.later(()=>pad.el.style.transform='',160);
      const pop=mk('div','left:'+fx+';top:'+fy+';transform:translate(-50%,-120%);color:'+(heart?'#ffe7a0':'#e8f0ff')+';font:800 '+(heart?22:18)+'px/1 system-ui,sans-serif;text-shadow:0 1px 3px #000;transition:transform .6s,opacity .6s','+'+got);
      requestAnimationFrame(()=>{pop.style.transform='translate(-50%,-220%)';pop.style.opacity=0});setTimeout(()=>pop.remove(),650)}
    else{ctx.sfx.miss();const ring=mk('div','left:'+fx+';top:'+fy+';width:14px;height:14px;margin:-7px 0 0 -7px;border-radius:50%;border:2px solid #b9d4ff;transition:transform .55s ease-out,opacity .55s');
      requestAnimationFrame(()=>{ring.style.transform='scale(4)';ring.style.opacity=0});setTimeout(()=>ring.remove(),600)}
    stone.style.opacity=0;
    ctx.later(()=>{stone.style.transform='';stone.style.left=ORG.x*100+'%';stone.style.top=ORG.y*100+'%';stone.style.opacity=1;busy=false},pad?320:420)}

  /* pads drift and bounce off the pond edges */
  let last=performance.now();
  const tick=now=>{if(ctx.over()||!A.isConnected)return;const dt=Math.min(.05,(now-last)/1000);last=now;
    PADS.forEach(p=>{const lo=p.r+.04,hi=1-p.r-.04;p.x+=p.dir*p.v*dt;if(p.x<lo){p.x=lo;p.dir=1}if(p.x>hi){p.x=hi;p.dir=-1}});
    placePads();requestAnimationFrame(tick)};
  placePads();requestAnimationFrame(tick);
  ctx.countdown(30);
  /* debug hook for automated tests: where each pad is and how the round is going */
  A._toss={pads:()=>PADS.map(p=>({x:p.x,y:p.y,r:p.r,v:p.v*p.dir})),wind:()=>wind,stats:()=>({score,throws,hits}),busy:()=>busy};
 }});
