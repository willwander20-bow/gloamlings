/* ============ play: Cairn keeping (stack and balance) ============ */
/* A stone slides back and forth above the cairn; tap anywhere to drop it. Stones are never trimmed:
   an overhang stays, but if the weight above any stone leaves that stone's footing, everything from
   there up slides off. Score is the stones still standing when the clock runs out.
   World units are fractions of the play area's width, y measured up from the plinth top. */
playRegister({id:'stack-balance',n:'Cairn keeping',unit:'stones',par:16,sec:30,
 line:'Tallyholm marks every boundary with a cairn. A crooked one is counted as a lie, and Tallyholm does not forgive lies.',
 how:'Tap to drop each stone. Keep the weight over the stones below, or the top slides off.',
 run(ctx){const A=ctx.area;A.innerHTML='';
  const cv=document.createElement('canvas');cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block';A.appendChild(cv);
  const pal=document.createElement('div');pal.style.cssText='position:absolute;left:3%;bottom:2%;width:19%;pointer-events:none;transition:transform .2s';
  const mood=m=>{try{pal.innerHTML=draw(ctx.c.sp,m)}catch(e){}};mood('happy');A.appendChild(pal);
  const g=cv.getContext('2d'),css=getComputedStyle(document.documentElement),v=n=>css.getPropertyValue(n).trim();
  const INK=v('--ink')||'#16302b',MUTED=v('--muted')||'#5a7168',ACC=v('--accent')||'#b9770e',GROUND=v('--ground2')||'#3f7a55';
  const STONES=['#8f9d92','#a7a183','#8495a3','#9d8fab','#a2958a','#7f9a8a'];
  const SH=.068,PLINTH={x:.5,w:.34},SNUG=.014,G=7;
  let W=0,H=0,dpr=1,cam=0,t=0,last=0,score=0,mover=null,falling=null,phase='aim',wait=0;
  const stack=[],debris=[],pops=[];
  function fit(){const w=A.clientWidth,h=A.clientHeight;if(w===W&&h===H)return;W=w;H=h;dpr=Math.min(2,window.devicePixelRatio||1);cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr)}
  const baseY=()=>H*.9,sy=y=>baseY()-(y-cam)*W,topY=()=>stack.length*SH,hoverY=()=>topY()+.19;
  function next(){const w=.19+Math.random()*.13,dir=Math.random()<.5?1:-1;
   mover={x:dir>0?w/2+.02:1-w/2-.02,w,dir,col:STONES[Math.floor(Math.random()*STONES.length)]};phase='aim'}
  const speed=()=>Math.min(1.15,.48+stack.length*.035);
  function drop(){if(phase!=='aim'||ctx.over())return;falling=Object.assign({},mover,{y:hoverY(),vy:0});mover=null;phase='fall';ctx.sfx.tap()}
  const sup=k=>k===0?PLINTH:stack[k-1];
  function com(k){let m=0,s=0;for(let i=k;i<stack.length;i++){m+=stack[i].w;s+=stack[i].x*stack[i].w}return s/m}
  /* lowest level whose load has left its footing, or -1 */
  function weakest(){let worst=1;for(let k=0;k<stack.length;k++){const b=sup(k),off=Math.abs(com(k)-b.x)/(b.w/2);if(off>1)return {k,worst:0};worst=Math.min(worst,1-off)}return {k:-1,worst}}
  function land(s){const top=stack[stack.length-1]||PLINTH;let snug=false;
   if(Math.abs(s.x-top.x)<SNUG&&stack.length){s.x=top.x;snug=true}
   stack.push({x:s.x,w:s.w,col:s.col,snug});
   const r=weakest();
   if(r.k>=0){const fell=stack.splice(r.k),side=Math.sign(com0(fell)-sup(r.k).x)||1;
    fell.forEach((f,i)=>debris.push(Object.assign(f,{y:(r.k+i)*SH,vx:side*(.25+i*.05),vy:.4,a:0,va:side*(2+i*.6)})));
    ctx.sfx.fail();try{navigator.vibrate&&navigator.vibrate(60)}catch(e){}
    pops.push({x:sup(r.k).x,y:topY()+.06,txt:fell.length>1?'−'+fell.length:'Slipped',col:v('--bad')||'#b8402f',t:0});
    mood('dizzy');ctx.later(()=>mood('happy'),900);wait=.45}
   else{if(snug){ctx.sfx.gold();pops.push({x:s.x,y:topY()+.05,txt:'Snug',col:ACC,t:0})}else ctx.sfx.wisp();
    pal.style.transform='translateY(-6%)';ctx.later(()=>pal.style.transform='',160);wait=.16}
   score=stack.length;ctx.score(score);falling=null;phase='wait'}
  function com0(a){let m=0,s=0;a.forEach(f=>{m+=f.w;s+=f.x*f.w});return s/m}
  function rock(x,y,w,col,snug,ang){const px=x*W,py=sy(y),pw=w*W,ph=SH*W,r=Math.min(ph*.45,8);
   g.save();g.translate(px,py-ph/2);if(ang)g.rotate(ang);
   g.beginPath();g.roundRect(-pw/2,-ph/2,pw,ph,r);g.fillStyle=col;g.fill();
   g.globalAlpha=.18;g.fillStyle='#fff';g.beginPath();g.roundRect(-pw/2+3,-ph/2+2,pw-6,ph*.28,r/2);g.fill();g.globalAlpha=1;
   g.lineWidth=1.5;g.strokeStyle=INK;g.globalAlpha=.45;g.beginPath();g.roundRect(-pw/2,-ph/2,pw,ph,r);g.stroke();g.globalAlpha=1;
   if(snug){g.fillStyle=ACC;g.fillRect(-pw*.18,-1.5,pw*.36,3)}g.restore()}
  function paint(){g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);
   /* tally marks every five stones up the right edge */
   g.font='600 11px '+(v('--f-body')||'sans-serif');g.textAlign='right';
   for(let n=5;n*SH<cam+H/W+.2;n+=5){const y=sy((n+1)*SH);if(y<-10||y>H)continue;
    g.strokeStyle=MUTED;g.globalAlpha=.35;g.setLineDash([3,5]);g.beginPath();g.moveTo(W*.06,y);g.lineTo(W*.86,y);g.stroke();g.setLineDash([]);
    g.globalAlpha=.8;g.fillStyle=MUTED;g.fillText(n,W*.96,y+4);g.globalAlpha=1}
   debris.forEach(d=>rock(d.x,d.y+SH,d.w,d.col,false,d.a));
   /* plinth and ground (drawn over fallen stones) */
   const gy=sy(0);g.fillStyle=GROUND;g.globalAlpha=.9;g.fillRect(0,gy,W,H);g.globalAlpha=1;
   rock(PLINTH.x,0,PLINTH.w,GROUND,false,0);
   /* sway: the closer the load sits to an edge, the more the cairn trembles */
   const r=stack.length?weakest():{worst:1},sw=r.worst<.3?Math.sin(t*9)*(.3-r.worst)*.05:0;
   g.save();g.translate(PLINTH.x*W,gy);g.rotate(sw);g.translate(-PLINTH.x*W,-gy);
   stack.forEach((s,i)=>rock(s.x,(i+1)*SH,s.w,s.col,s.snug,0));g.restore();
   if(falling)rock(falling.x,falling.y,falling.w,falling.col,false,0);
   if(mover){const top=stack[stack.length-1]||PLINTH;
    g.strokeStyle=ACC;g.globalAlpha=.5;g.setLineDash([2,4]);g.beginPath();g.moveTo(mover.x*W,sy(hoverY())+2);g.lineTo(mover.x*W,sy(topY())-2);g.stroke();g.setLineDash([]);g.globalAlpha=1;
    rock(mover.x,hoverY(),mover.w,mover.col,false,0);
    if(Math.abs(mover.x-top.x)<SNUG&&stack.length){g.fillStyle=ACC;g.beginPath();g.arc(mover.x*W,sy(hoverY())-SH*W-8,3,0,7);g.fill()}}
   g.textAlign='center';g.font='700 15px '+(v('--f-display')||'sans-serif');
   pops.forEach(p=>{g.globalAlpha=Math.max(0,1-p.t/.8);g.fillStyle=p.col;g.fillText(p.txt,p.x*W,sy(p.y+p.t*.12)-SH*W);g.globalAlpha=1})}
  function step(now){if(ctx.over()||!A.isConnected)return;requestAnimationFrame(step);
   const dt=Math.min(.05,(now-(last||now))/1000);last=now;t+=dt;fit();if(!W)return;
   if(mover){mover.x+=mover.dir*speed()*dt;const lo=mover.w/2+.02,hi=1-mover.w/2-.02;
    if(mover.x>hi){mover.x=hi;mover.dir=-1}if(mover.x<lo){mover.x=lo;mover.dir=1}}
   if(falling){falling.vy+=G*dt;falling.y-=falling.vy*dt;if(falling.y<=topY()+SH)land(falling)}
   if(phase==='wait'&&(wait-=dt)<=0)next();
   for(let i=debris.length-1;i>=0;i--){const d=debris[i];d.vy-=G*.6*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.a+=d.va*dt;if(sy(d.y)>H+80)debris.splice(i,1)}
   for(let i=pops.length-1;i>=0;i--)if((pops[i].t+=dt)>.8)pops.splice(i,1);
   const visH=(baseY())/W,want=Math.max(0,hoverY()+SH-visH*.8);cam+=(want-cam)*Math.min(1,dt*4);
   paint()}
  A.addEventListener('pointerdown',e=>{e.preventDefault();drop()});
  next();ctx.score(0);ctx.countdown(30);requestAnimationFrame(step)}});
