/* ============ stage: moving skies for story scenes ============
   openStage(el) puts three canvases in el, back to front around whatever scenes are shown between them:
   - a sky (WebGL): colours, drifting clouds of stars, three depths of stars, northern lights, a light with rays;
   - smoke (WebGL): the Gloam rolling down from the top, or mist rising from the ground. Stars that land burn holes in it;
   - sparks (2D): shooting stars, dust, rings, lightning.
   Everything is placed in the same 360 x 640 box the scenes are drawn in, centred, scaled to fit.
   st.sky({...}) and st.smoke({...}) glide to new settings, so one scene melts into the next.
   With reduced motion on, the sky holds still and no sparks fly. Without WebGL the scenes fall back to a plain gradient. */
const SKY0={top:'#030817',mid:'#0a1a3a',bot:'#163a5c',star:1,neb:.6,nebA:'#3c62b8',nebB:'#7a4aa8',x:0,y:0,z:1,aur:0,lx:180,ly:320,li:0,lc:'#ffcf7a',ray:0,band:0};
const SMK0={amt:0,up:0,c:'#0a0512',rim:'#5b2f7a'};
const STAGE_NOISE=`precision highp float;uniform vec2 R;uniform float T;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}`;
const SKY_FS=STAGE_NOISE+`uniform vec3 top,mid,bot,nebA,nebB,lc;uniform vec2 cam,lp;uniform float star,neb,z,aur,li,ray,band,px;
void main(){vec2 uv=gl_FragCoord.xy/R,p=(gl_FragCoord.xy-.5*R)/R.y/z;
 vec3 c=mix(mix(bot,mid,smoothstep(0.,.5,uv.y)),top,smoothstep(.45,1.,uv.y));
 vec2 q=p*2.1+cam*.6;float w=fbm(q+T*.012);float f=fbm(q*1.3+vec2(w*1.7,w*.9-T*.015)+3.);
 float d=dot(p+cam*.25,normalize(vec2(.55,-.83)));float b=exp(-d*d*22.)*band;
 float g=smoothstep(.38,.85,f+b*.25);c+=(mix(nebA,nebB,smoothstep(.3,.7,w))*g*(.34+b*.5)+vec3(.75,.85,1.)*b*b*g*.1)*neb;
 for(int i=0;i<3;i++){float k=float(i),s=11.+k*9.;vec2 u=(p+cam*(.55-.16*k))*s+k*17.3,id=floor(u);float r=h(id+k);
  vec2 o=vec2(h(id+1.7),h(id+9.1))*.7+.15;float e=length(fract(u)-o)/s*R.y*z/px;
  float on=step(.62-b*.35,r),tw=.62+.38*sin(T*(1.+r*2.6)+r*40.),sz=(1.7-k*.38)*(.55+r*.75);
  c+=star*on*tw*(smoothstep(sz,sz*.25,e)+.2*exp(-e/(sz*2.2))*step(.86,r))*mix(vec3(.72,.85,1.),vec3(1.,.9,.74),h(id+4.4));}
 if(aur>.01){float y=uv.y-.52-.1*sin(p.x*3.+T*.2)-.09*n(vec2(p.x*3.+T*.09,2.));float cu=n(vec2(p.x*13.+T*.25+y*2.,T*.12))*.7+.3;c+=aur*cu*smoothstep(0.,.05,y)*exp(-y*5.5)*mix(vec3(.2,.95,.66),vec3(.5,.35,1.),smoothstep(0.,.34,y));}
 vec2 l=p-lp/z;float dl=length(l);c+=lc*li*(.55*exp(-dl*4.6)+.35*exp(-dl*13.));
 if(ray>.01){vec2 a=l/(dl+1e-4);float r=n(a*4.+T*.16)*n(a*9.-T*.11+4.);c+=lc*ray*smoothstep(.1,.62,r)*exp(-dl*1.7)*smoothstep(0.,.12,dl);}
 gl_FragColor=vec4(c+(h(gl_FragCoord.xy+fract(T))-.5)/160.,1.);}`;
const SMK_FS=STAGE_NOISE+`uniform vec3 c,rim;uniform float amt,up;uniform vec4 H[6];
void main(){vec2 uv=gl_FragCoord.xy/R,p=(gl_FragCoord.xy-.5*R)/R.y;float y=mix(uv.y,1.-uv.y,up);
 vec2 q=p*2.6+vec2(T*.03,mix(T*.1,-T*.03,up));float w=fbm(q),f=fbm(q*1.4+vec2(w*2.2-T*.05,w*1.6+T*.06));
 float a=y-(1.-amt)+(f-.5)*.75*min(1.,amt*4.);
 for(int i=0;i<6;i++)a-=H[i].z*exp(-dot(p-H[i].xy,p-H[i].xy)*H[i].w);
 float s=smoothstep(0.,.32,a),e=s*(1.-s)*4.;vec3 k=mix(c,rim,e*.55+(f-.45)*.5*(1.-e));s*=mix(1.,.55,up);
 gl_FragColor=vec4(max(k,0.)*s,s);}`;
function stageGl(cv,fs,alpha){const g=cv.getContext('webgl',{alpha,premultipliedAlpha:true,antialias:false,depth:false,powerPreference:'low-power'});if(!g)return null;
  const p=g.createProgram();for(const [t,s] of [[g.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'],[g.FRAGMENT_SHADER,fs]]){const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);g.attachShader(p,x)}
  g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS)){if(typeof console!=='undefined')console.warn('stage shader',g.getProgramInfoLog(p));return null}g.useProgram(p);
  g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.bindAttribLocation(p,0,'a');g.vertexAttribPointer(g.getAttribLocation(p,'a'),2,g.FLOAT,false,0,0);
  const at={},loc=n=>n in at?at[n]:at[n]=g.getUniformLocation(p,n);
  return {g,cv,f:(n,...v)=>g['uniform'+v.length+'f'](loc(n),...v),v4:(n,a)=>g.uniform4fv(loc(n),a),draw(){g.viewport(0,0,cv.width,cv.height);g.drawArrays(g.TRIANGLES,0,3)},end(){const x=g.getExtension('WEBGL_lose_context');if(x)x.loseContext()}}}
const stRgb=h=>hex2rgb(h).map(v=>v/255);
/* settings that glide: numbers and colours alike */
function stGlide(from){const now={},a={},b={};let t0=0,d=1;for(const k in from)now[k]=typeof from[k]==='string'?stRgb(from[k]):from[k];
  const mix=(x,y,k)=>Array.isArray(x)?x.map((v,i)=>v+(y[i]-v)*k):x+(y-x)*k;
  return {now,to(o,dur,t){this.step(t);for(const k in now){a[k]=now[k];b[k]=k in o?(typeof o[k]==='string'?stRgb(o[k]):o[k]):now[k]}t0=t;d=Math.max(.001,dur)},
    step(t){if(!t0)return;const x=Math.min(1,(t-t0)/d),k=x*x*(3-2*x);for(const n in b)now[n]=mix(a[n],b[n],k)}}}
const stDot={};
function stGlow(c){if(stDot[c])return stDot[c];const v=document.createElement('canvas');v.width=v.height=64;const x=v.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32),[r,gg,b]=hex2rgb(c);g.addColorStop(0,'#fff');g.addColorStop(.18,`rgba(${r},${gg},${b},.95)`);g.addColorStop(.45,`rgba(${r},${gg},${b},.28)`);g.addColorStop(1,`rgba(${r},${gg},${b},0)`);x.fillStyle=g;x.fillRect(0,0,64,64);return stDot[c]=v}

function openStage(el){const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,mk=c=>{const v=document.createElement('canvas');v.className=c;v.setAttribute('aria-hidden','true');el.appendChild(v);return v};
  const skyC=mk('cv sky'),box=document.createElement('div'),smkC=mk('cv smk'),fxC=mk('cv spk');box.className='box';el.insertBefore(box,smkC);
  let sky=null,smk=null;try{sky=stageGl(skyC,SKY_FS,false);smk=stageGl(smkC,SMK_FS,true)}catch(e){}
  const x=fxC.getContext('2d'),S1=stGlide(SKY0),S2=stGlide(SMK0),bits=[],holes=[];let W=1,H=1,u=1,q=.8,raf=0,last=0,slow=0,frames=0,dead=false,shakeT=0,drawn=false,push=0,pushTo=0;
  const size=()=>{W=el.clientWidth||1;H=el.clientHeight||1;u=Math.min(W/360,H/640);el.style.setProperty('--u',u+'px');
    skyC.width=W*q;skyC.height=H*q;smkC.width=W*q*.45;smkC.height=H*q*.45;const d=Math.min(2,devicePixelRatio||1);fxC.width=W*d;fxC.height=H*d;x.setTransform(d*u,0,0,d*u,d*(W-360*u)/2,d*(H-640*u)/2);drawn=false};
  const toP=(a,b)=>[(a-180)*u/H,(320-b)*u/H];/* box units to the shaders' centred units */
  size();addEventListener('resize',size);
  const spark=(a,b,c,vx,vy,life,r,o={})=>bits.length<420&&bits.push(Object.assign({k:'dot',x:a,y:b,c,vx,vy,life,r,t:0,g:0},o));
  const st={el,box,calm,
    sky(o,d=1.6){S1.to(Object.assign({},SKY0,o),calm?0:d,now());drawn=false},smoke(o,d=2){S2.to(Object.assign({},SMK0,{c:S2cur.c,rim:S2cur.rim,up:S2cur.up},o),calm?0:d,now());S2cur=Object.assign({},S2cur,o);if('up' in o)S2.now.up=o.up;drawn=false},
    glide(o,d=1.6){S1.to(o,calm?0:d,now());drawn=false},
    hole(a,b,s=1,w=26){const [hx,hy]=toP(a,b);holes.push({x:hx,y:hy,s,w,t:0});if(holes.length>6)holes.shift()},clearHoles(){holes.length=0},
    /* a shooting star from a,b to c,d; land() runs when it arrives */
    star(a,b,c,d,o={}){if(calm){if(o.land)o.land();return}bits.push({k:'star',x0:a,y0:b,x1:c,y1:d,life:o.d||.8,t:-(o.wait||0),c:o.c||'#cfe6ff',r:o.r||3,land:o.land,bend:o.bend||0,ease:o.ease===undefined?1:o.ease,len:o.len||.16})},
    ring(a,b,c,r=60,o={}){if(!calm)bits.push({k:'ring',x:a,y:b,c,r,t:0,life:o.d||.8,flat:o.flat||.35,w:o.w||3})},
    burst(a,b,c,m=16,s=90,o={}){if(calm)return;for(let i=0;i<m;i++){const g=Math.random()*6.28,v=s*(.3+Math.random()*.8);spark(a,b,c,Math.cos(g)*v,Math.sin(g)*v*(o.flat||1)-(o.lift||0),.5+Math.random()*.7,1.6+Math.random()*2.4,{g:o.g===undefined?90:o.g})}},
    bolt(a,b,c,d,o={}){if(calm)return;const pts=[[a,b]],m=9;for(let i=1;i<m;i++)pts.push([a+(c-a)*i/m+(Math.random()-.5)*34,b+(d-b)*i/m+(Math.random()-.5)*14]);pts.push([c,d]);const f=pts[3+Math.random()*3|0];bits.push({k:'bolt',pts,fork:[f,[f[0]+(Math.random()-.5)*90,f[1]+50+Math.random()*50]],t:0,life:.42,c:o.c||'#fff2b0'})},
    flash(c='#fff',o=.5,d=.5){if(!calm)bits.push({k:'flash',c,o,t:0,life:d})},shake(s=8){if(!calm)shakeT=s},push(v){pushTo=v},
    /* keep n bits of dust in the air. o: c colours, up drift, r size, blink */
    dust(m,o={}){st.air=calm?null:{n:m,o}},clear(){bits.length=0;st.air=null},
    end(){dead=true;cancelAnimationFrame(raf);removeEventListener('resize',size);if(sky)sky.end();if(smk)smk.end()}};
  let S2cur=Object.assign({},SMK0);const t00=performance.now()-4e4*Math.random();const now=()=>(performance.now()-t00)/1000;
  if(!sky)el.classList.add('nogl');
  const EZ=k=>k*k*(2.2-1.2*k);
  function frame(ts){if(dead)return;raf=requestAnimationFrame(frame);const t=now(),dt=Math.min(.12,last?(ts-last)/1000:.016);if(last&&++frames>20){slow=slow*.95+(ts-last)*.05;if(slow>27&&q>.35){q*=.75;frames=0;slow=16;size()}}last=ts;
    S1.step(t);S2.step(t);const a=S1.now,m=S2.now,T=calm?20:t,dx=calm?0:Math.sin(t*.23)*.02,dy=calm?0:Math.cos(t*.19)*.014;push+=(pushTo-push)*Math.min(1,dt*.5);
    if(calm&&drawn)return;drawn=true;
    if(sky){const [lx,ly]=toP(a.lx,a.ly);sky.f('R',skyC.width,skyC.height);sky.f('T',T%1000);sky.f('px',Math.max(.6,skyC.height/H));for(const k of ['top','mid','bot','nebA','nebB','lc'])sky.f(k,...a[k]);sky.f('cam',a.x+dx*2+(calm?0:t%4000*.0022),a.y+dy*2);sky.f('lp',lx,ly);for(const k of ['star','neb','aur','li','ray','band'])sky.f(k,a[k]);sky.f('z',a.z+push*.12);sky.draw()}
    else skyC.style.background=`linear-gradient(${['top','mid','bot'].map(k=>`rgb(${a[k].map(v=>v*255|0)})`).join()})`;
    if(smk){const on=m.amt>.004;smkC.style.display=on?'':'none';if(on){const v=new Float32Array(24);holes.forEach((o,i)=>{o.t+=dt;const k=calm?1:1-Math.exp(-o.t*2.2);v.set([o.x,o.y,o.s*k,o.w/(1+o.t*.25)],i*4)});smk.f('R',smkC.width,smkC.height);smk.f('T',T%1000);smk.f('c',...m.c);smk.f('rim',...m.rim);smk.f('amt',m.amt);smk.f('up',m.up);smk.v4('H[0]',v);smk.draw()}}
    if(calm)return;
    /* the camera never quite holds still: nearer layers (--z) move more */
    shakeT*=Math.pow(.002,dt);const sx=(Math.random()-.5)*shakeT,sy=(Math.random()-.5)*shakeT;box.style.setProperty('--cx',(dx*520+sx)*u+'px');box.style.setProperty('--cy',(dy*520+sy)*u+'px');box.style.setProperty('--push',push.toFixed(4));
    if(st.air){const o=st.air.o,m2=bits.reduce((s,b)=>s+(b.air?1:0),0);if(m2<st.air.n&&Math.random()<.5)spark(Math.random()*400-20,(o.y0||0)+Math.random()*((o.y1||640)-(o.y0||0)),(o.c||['#ffffff'])[Math.random()*(o.c||[1]).length|0],(Math.random()-.5)*(o.side||10)+(o.wind||0),-(o.up===undefined?6:o.up)*(.5+Math.random()),3+Math.random()*4,(o.r||1.6)*(.5+Math.random()),{air:1,wob:Math.random()*6.28,blink:o.blink})}
    x.save();x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,fxC.width,fxC.height);x.restore();x.globalCompositeOperation='lighter';
    for(let i=bits.length;i--;){const b=bits[i];b.t+=dt;if(b.t<0)continue;const k=Math.min(1,b.t/b.life);
      if(b.k==='dot'){b.vy+=b.g*dt;b.x+=(b.vx+(b.air?Math.sin(t*1.3+b.wob)*6:0))*dt;b.y+=b.vy*dt;let o=b.air?Math.sin(k*Math.PI):1-k;if(b.blink)o*=.5+.5*Math.sin(t*3+b.wob*5);const r=b.r*(b.air?2.6:3*(1-k*.6));x.globalAlpha=Math.max(0,o);x.drawImage(stGlow(b.c),b.x-r,b.y-r,2*r,2*r)}
      else if(b.k==='star'){const at=z=>{const e=b.ease?EZ(z):z,s=Math.sin(e*Math.PI)*b.bend;return [b.x0+(b.x1-b.x0)*e+s,b.y0+(b.y1-b.y0)*e-Math.abs(s)*.4]},[hx,hy]=at(k);x.lineCap='round';
        for(let j=0;j<9;j++){const z0=k-b.len*(j+1)/9,z1=k-b.len*j/9;if(z1<=0)break;const A=at(Math.max(0,z0)),Z=at(z1);x.globalAlpha=(1-j/9)*.75;x.strokeStyle=b.c;x.lineWidth=b.r*(1-j/9.5);x.beginPath();x.moveTo(...A);x.lineTo(...Z);x.stroke()}
        const r=b.r*5;x.globalAlpha=1;x.drawImage(stGlow(b.c),hx-r,hy-r,2*r,2*r);if(Math.random()<.5)spark(hx,hy,b.c,(Math.random()-.5)*26,(Math.random()-.5)*26,.5,1.5,{g:20})}
      else if(b.k==='ring'){x.globalAlpha=(1-k)*.9;x.strokeStyle=b.c;x.lineWidth=b.w*(1-k*.7);x.beginPath();x.ellipse(b.x,b.y,b.r*Math.sqrt(k),b.r*Math.sqrt(k)*b.flat,0,0,6.3);x.stroke()}
      else if(b.k==='bolt'){const on=k<.25||(k>.4&&k<.6)?1:(1-k)*.4;x.lineJoin='round';for(const [w,c,o] of [[13,b.c,.18],[5,b.c,.5],[2,'#ffffff',1]]){x.globalAlpha=on*o;x.strokeStyle=c;x.lineWidth=w;x.beginPath();b.pts.forEach((p,j)=>j?x.lineTo(...p):x.moveTo(...p));x.moveTo(...b.fork[0]);x.lineTo(...b.fork[1]);x.stroke()}}
      else if(b.k==='flash'){x.globalAlpha=b.o*(1-k);x.fillStyle=b.c;x.fillRect(-900,-900,2200,2600)}
      if(k>=1){bits.splice(i,1);if(b.land)b.land()}}
    x.globalAlpha=1}
  raf=requestAnimationFrame(frame);return st}
