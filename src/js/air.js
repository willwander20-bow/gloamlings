/* ============ air: things that drift ============
   airOn(host, kind) floats a few specks over the scenery inside host: pollen in Reedbank, embers in Cinder Flats, rain on the ridge.
   It runs at a calm rate and stops by itself when host leaves the page or the tab is hidden. Nothing moves with reduced motion on.
   AIR[kind]: n how many · c colours · r size · v drift [x,y] per second in px · s side to side sway · shape glow, leaf, streak, ring or puff
   · blink · top: keep to the upper part · more: a second kind.
   tools/icon-check.js fails if a region has none. */
const AIR={
  reed:{n:20,c:['#fff6c8','#ffffff','#d6f2a0'],r:1.7,v:[9,-5],s:14,shape:'glow',more:{n:5,c:['#7fae5a','#a8c86a'],r:4,v:[20,16],s:22,shape:'leaf'}},
  cinder:{n:26,c:['#ff8a3c','#ffc46a','#ff5a2a'],r:1.8,v:[7,-34],s:16,shape:'glow',blink:1},
  gloam:{n:16,c:['#7af0d2','#d6ffb0'],r:2.6,v:[4,-5],s:26,shape:'glow',blink:1,more:{n:4,c:['#a8d8cc'],r:70,v:[9,0],s:10,shape:'puff'}},
  ridge:{n:46,c:['#cfe0ff'],r:1.1,v:[-70,430],s:0,shape:'streak'},
  tallyholm:{n:18,c:['#ffffff','#bcd6ff'],r:1.5,v:[10,3],s:5,shape:'glow',more:{n:3,c:['#ffffff'],r:60,v:[14,0],s:4,shape:'puff'}},
  inkfells:{n:22,c:['#2a1f5e','#5a48c8'],r:3.2,v:[5,17],s:20,shape:'leaf',more:{n:8,c:['#cfc6ff'],r:1.8,v:[3,-9],s:14,shape:'glow',blink:1}},
  lullmere:{n:14,c:['#f3dcff','#ffe9a0'],r:2,v:[4,-9],s:20,shape:'glow',blink:1,more:{n:7,c:['#ffffff'],r:6,v:[2,-17],s:16,shape:'ring'}},
  heartmoor:{n:20,c:['#e0384a','#a81830','#ff8a96'],r:4,v:[19,24],s:26,shape:'leaf'},
  nullreach:{n:26,c:['#ffffff','#b8b0d8'],r:1.3,v:[-7,-15],s:3,shape:'glow',blink:1},
  candlecoast:{n:22,c:['#ffe27a','#fff6d8'],r:2,v:[5,-15],s:12,shape:'glow',blink:1},
  veilwood:{n:12,c:['#6f6a78','#4a4656'],r:4.5,v:[11,20],s:32,shape:'leaf',more:{n:5,c:['#cfd2de'],r:80,v:[-10,0],s:8,shape:'puff'}},
  day:{n:14,c:['#fff6c8','#ffffff'],r:1.6,v:[8,-4],s:14,shape:'glow',more:{n:3,c:['#ffffff'],r:58,v:[7,0],s:3,shape:'puff',top:.42}},
  night:{n:14,c:['#ffe27a','#d6ffb0'],r:2.4,v:[3,-5],s:28,shape:'glow',blink:1}
};
AIR.dawn=AIR.day;AIR.dusk=AIR.night;
function airOn(host,kind){if(!host||matchMedia('(prefers-reduced-motion:reduce)').matches)return;const old=host.querySelector('.air');if(old)old.remove();
  const A=AIR[kind];if(!A)return;const cv=document.createElement('canvas');cv.className='air';cv.setAttribute('aria-hidden','true');const scn=host.querySelector('.scn');if(scn)scn.after(cv);else host.prepend(cv);
  const x=cv.getContext('2d'),d=Math.min(2,devicePixelRatio||1),R=Math.random;let W=0,H=0,last=0;
  const bits=[A,A.more].filter(Boolean).flatMap(a=>Array.from({length:a.n},()=>({a,x:R(),y:R()*(a.top||1),c:pick(a.c),k:.6+R()*.8,p:R()*6.3,w:.5+R()*.9})));
  const step=ts=>{if(!cv.isConnected)return;requestAnimationFrame(step);if(document.hidden||ts-last<30)return;const dt=Math.min(.1,(ts-last)/1000);last=ts;
    if(cv.clientWidth!==W||cv.clientHeight!==H){W=cv.clientWidth;H=cv.clientHeight;cv.width=W*d;cv.height=H*d}if(!W)return;x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,W,H);const t=ts/1000;
    for(const b of bits){const a=b.a,m=a.r*3+4,top=a.top||1;b.x+=a.v[0]*b.k*dt/W;b.y+=a.v[1]*b.k*dt/H;const px=m/W,py=m/H;if(b.x>1+px)b.x=-px;if(b.x<-px)b.x=1+px;if(b.y>top+py){b.y=-py;b.x=R()}if(b.y<-py){b.y=top+py;b.x=R()}
      const X=b.x*W+Math.sin(t*b.w+b.p)*a.s,Y=b.y*H+Math.cos(t*b.w*.8+b.p)*a.s*.3,r=a.r*b.k;x.globalAlpha=a.blink?.25+.75*Math.max(0,Math.sin(t*b.w*1.7+b.p)):.8;
      if(a.shape==='glow')x.drawImage(stGlow(b.c),X-r*3,Y-r*3,r*6,r*6);
      else if(a.shape==='puff'){x.globalAlpha=.11;x.drawImage(airPuff(b.c),X-r,Y-r*.4,r*2,r*.8)}
      else if(a.shape==='streak'){x.globalAlpha=.42;x.strokeStyle=b.c;x.lineWidth=r;x.beginPath();x.moveTo(X,Y);x.lineTo(X-a.v[0]*.035*b.k,Y-a.v[1]*.035*b.k);x.stroke()}
      else if(a.shape==='ring'){x.globalAlpha=.5;x.strokeStyle=b.c;x.lineWidth=1.2;x.beginPath();x.arc(X,Y,r,0,6.3);x.stroke();x.beginPath();x.arc(X,Y,r*.62,3.6,4.5);x.stroke()}
      else{x.save();x.translate(X,Y);x.rotate(t*b.w+b.p);x.scale(1,.35+.65*Math.abs(Math.sin(t*b.w*1.3+b.p)));x.fillStyle=b.c;x.beginPath();x.ellipse(0,0,r,r*.5,0,0,6.3);x.fill();x.restore()}}};
  requestAnimationFrame(step)}
const airPuffs={};
function airPuff(c){if(airPuffs[c])return airPuffs[c];const v=document.createElement('canvas');v.width=v.height=64;const x=v.getContext('2d'),g=x.createRadialGradient(32,32,4,32,32,32),[r,a,b]=hex2rgb(c);g.addColorStop(0,`rgba(${r},${a},${b},1)`);g.addColorStop(1,`rgba(${r},${a},${b},0)`);x.fillStyle=g;x.fillRect(0,0,64,64);return airPuffs[c]=v}
