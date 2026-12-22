/* ============ cry voices ============
   The throat behind every cry. cryTake(c,how,rate) sings the score c (made by cryOf in js/cries.js) and returns [left,right] samples.
   It works sample by sample instead of with audio nodes, so a cry is one breath from start to end, the way an animal makes it:
   - a pair of vocal folds buzzes, wavering a little and never twice the same, brighter as it pushes harder and rougher when it strains;
   - breath runs through with it, and a mouth with four resonances opens, shapes the name's vowels and closes again;
   - THROAT is the kind of animal or thing it is (a hoot, a bark, a bleat, a creak);
   - CRY_EXTRA adds what its body does (a heart beats, a clock ticks), CRY_AURA what its school's magic does around the voice;
   - a few early reflections put it in a place.
   Nothing here touches the page, so tools/cry-check.js can sing every cry and compare them.

   THROAT: oct: moved by this many semitones · buzz: 0 a whistle, 1 a rasp · rough: growl, 0-1 · breath: 0-1
   arc: [start, peak, when 0-1, end] in semitones, the bend inside each syllable · att, rel: how it starts, and the share it spends dying away
   trem: [rate Hz, depth] · gate: [rate Hz, sharpness] separate pulses, a creak or a croak · join: 0-1, how much syllables run together · len: slower or quicker
   two: [ratio, level] a second pitch · mouth: 0 shut, 1 wide · x: a CRY_EXTRA */
const THROAT={
 mew:   {oct:0,buzz:.5,rough:.08,breath:.12,arc:[-3,3,.35,-2],att:.03,rel:.45,join:.35},
 yip:   {oct:1,buzz:.7,rough:.22,breath:.14,arc:[-6,8,.28,-5],att:.012,rel:.4,join:.05,len:.85},
 bark:  {oct:-4,buzz:.95,rough:.55,breath:.25,arc:[-3,4,.18,-8],att:.008,rel:.55,join:0},
 howl:  {oct:0,buzz:.32,rough:.05,breath:.1,arc:[-1,0,.3,0],att:.1,rel:.35,join:.9},
 hoot:  {oct:0,buzz:.1,rough:0,breath:.2,arc:[-1.5,.6,.3,-.8],att:.05,rel:.4,join:.05,mouth:.35,len:1.1},
 screech:{oct:3,buzz:1,rough:.5,breath:.35,arc:[1,5,.2,-8],att:.012,rel:.4,join:.4,two:[1.34,.35]},
 chirp: {oct:5,buzz:.22,rough:0,breath:.06,arc:[-5,7,.4,-4],att:.01,rel:.4,join:0,len:.8},
 bleat: {oct:0,buzz:.75,rough:.1,breath:.1,arc:[-1,1,.12,-2],att:.02,rel:.3,trem:[8.5,.62],join:.3,len:1.25},
 low:   {oct:-7,buzz:.8,rough:.18,breath:.15,arc:[-4,1.5,.5,-5],att:.09,rel:.4,join:.8,len:1.3},
 bugle: {oct:1,buzz:.4,rough:.05,breath:.18,arc:[-9,7,.45,-3],att:.05,rel:.35,join:.85,len:1.2},
 seal:  {oct:-2,buzz:.85,rough:.4,breath:.2,arc:[-2,2,.2,-6],att:.015,rel:.45,trem:[13,.35],join:0,mouth:.8},
 croak: {oct:-3,buzz:.8,rough:.2,breath:.08,arc:[-2,2,.6,1],att:.012,rel:.25,gate:[34,.8],join:0},
 wings: {oct:0,buzz:.75,rough:.1,breath:.12,arc:[-2,2,.5,-2],att:.03,rel:.35,trem:[41,.8],join:.7},
 moth:  {oct:2,buzz:.2,rough:0,breath:.28,arc:[-1,3,.5,-1],att:.06,rel:.5,trem:[18,.65],join:.6,x:'flutter'},
 whale: {oct:-2,buzz:.2,rough:.04,breath:.08,arc:[-7,6,.55,-4],att:.09,rel:.4,join:.95,len:1.3},
 bubble:{oct:0,buzz:.15,rough:0,breath:.05,arc:[-6,3,.9,6],att:.012,rel:.4,join:0,x:'drops'},
 cat:   {oct:0,buzz:.6,rough:.12,breath:.18,arc:[-3,4,.4,-4],att:.05,rel:.45,trem:[23,.35],join:.6,len:1.15},
 hiss:  {oct:-5,buzz:.6,rough:.35,breath:1,arc:[-1,2,.3,-4],att:.05,rel:.5,join:.8,mouth:.5},
 yawn:  {oct:-3,buzz:.3,rough:.12,breath:.45,arc:[2,4,.3,-9],att:.12,rel:.45,join:.9,mouth:1.35,len:1.25},
 ghost: {oct:1,buzz:.12,rough:0,breath:.4,arc:[-2,3,.5,-2],att:.1,rel:.5,join:.9,two:[1.02,.5],len:1.1},
 stone: {oct:-8,buzz:.7,rough:.5,breath:.75,arc:[-1,1,.5,-3],att:.03,rel:.4,gate:[29,.6],join:.4,x:'rocks',len:1.15},
 wood:  {oct:-4,buzz:.6,rough:.2,breath:.1,arc:[-3,1,.6,3],att:.02,rel:.35,gate:[12,.85],join:.2,x:'knock'},
 clock: {oct:2,buzz:.18,rough:0,breath:.03,arc:[0,0,.5,0],att:.008,rel:.6,join:0,mouth:.6,x:'tick'},
 glass: {oct:4,buzz:.08,rough:0,breath:.05,arc:[0,.7,.3,0],att:.02,rel:.6,join:.3,mouth:.6,x:'chime'},
 flame: {oct:0,buzz:.45,rough:.2,breath:.4,arc:[-3,4,.35,-3],att:.03,rel:.45,join:.4,x:'crackle'},
 quill: {oct:3,buzz:.35,rough:.05,breath:.12,arc:[-4,5,.4,-2],att:.015,rel:.4,join:.1,x:'scratch',len:.9},
 spore: {oct:-2,buzz:.5,rough:.12,breath:.25,arc:[-3,3,.6,-3],att:.03,rel:.35,join:.2,x:'sneeze'},
 heart: {oct:-5,buzz:.6,rough:.22,breath:.15,arc:[-3,2,.25,-4],att:.02,rel:.5,join:.2,x:'beat'}
};
const cryClamp=(x,a,b)=>x<a?a:x>b?b:x,cryMix=(a,b,x)=>a+(b-a)*x,cryEase=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
/* a repeatable stream of random numbers from a word */
const crySeed=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return ()=>{h=Math.imul(h^h>>>15,2246822507);h^=h>>>13;h=Math.imul(h,3266489909);h^=h>>>16;return (h>>>0)/4294967296}};
/* Small sounds, added into buffer b from time t: a struck thing, a thud, a puff of filtered noise. */
/* the same idea, quicker, for noise */
function cryNoise(rnd){let q=rnd()*4294967296|1;return ()=>{q^=q<<13;q^=q>>>17;q^=q<<5;return q*4.656612873077393e-10}}
function cryKit(b,R,rnd){const n=b.length,ns=cryNoise(rnd);return {rnd,
  ping(t,f,d,v,parts=[[1,1,1]]){for(const [r,l,k] of parts){const w=2*Math.PI*f*r/R,s=t*R|0,L=d*k*R|0;if(f*r>R*.45)continue;const c=2*Math.cos(w),q=Math.pow(.001,1/L);let y1=0,y2=-Math.sin(w),e=v*l;for(let i=0;i<L&&s+i<n;i++){const y=c*y1-y2;y2=y1;y1=y;if(s+i>=0)b[s+i]+=y1*e*Math.min(1,i/40);e*=q}}},
  thud(t,f0,f1,d,v){const s=t*R|0,L=d*R|0,q=Math.exp(-5/L);let p=0,w=0,e=1;for(let i=0;i<L&&s+i<n;i++){const x=i/L;if(!(i&15))w=2*Math.PI*(f1+(f0-f1)*Math.exp(-x*7))/R;p+=w;e*=q;if(s+i>=0)b[s+i]+=Math.sin(p)*v*e*Math.min(1,i/60)*(1-x)}},
  puff(t,d,v,f0,f1=f0,q=1.5,att=.1){const s=t*R|0,L=d*R|0;let l=0,h=0,g=0;for(let i=0;i<L&&s+i<n;i++){const x=i/L;if(!(i&31))g=2*Math.sin(Math.PI*Math.min(R/7,f0*Math.pow(f1/f0,x))/R);l+=g*h;const hp=ns()-l-h/q;h+=g*hp;if(s+i>=0)b[s+i]+=h*v*(x<att?x/att:(1-x)*(1-x)/((1-att)*(1-att)))}}}}
/* What its body does while it calls. k: the kit, N: the notes as sung [{t,d,f}], L: when it ends, st: stage */
const CRY_EXTRA={
 flutter:(k,N,L)=>{for(let t=0;t<L;t+=.052)k.puff(t,.04,.1,900+k.rnd()*300,500,1.2,.3)},
 drops:(k,N)=>N.forEach((n,i)=>{[0,.09].forEach((x,j)=>{const f=n.f*(1.5+j*.7);for(let q=0;q<7;q++)k.ping(n.t+x+q*.007,f*(1+q*.09),.05,.09)})}),
 rocks:(k,N,L,st)=>N.forEach(n=>{for(let j=0;j<3;j++)k.ping(n.t+j*.035+k.rnd()*.02,(620-st*110)*(1+k.rnd()*.7),.07,.4,[[1,1,1],[2.7,.6,.6],[4.3,.3,.4]]);k.puff(n.t,n.d*.8,.12,500,260,1,.2)}),
 knock:(k,N,L,st)=>N.forEach(n=>{const f=cryClamp(n.f*2,300,1100);k.ping(n.t,f,.12,.75,[[1,1,1],[2.42,.45,.5],[4.1,.2,.3]]);k.puff(n.t,.012,.5,2200,1500)}),
 tick:(k,N,L)=>{const g=Math.max(.11,L/6);for(let t=0,j=0;t<L+.1;t+=g,j++){k.ping(t,j%2?2300:3100,.035,.4,[[1,1,1],[1.62,.6,.7]]);k.puff(t,.006,.35,4200)}},
 chime:(k,N)=>N.forEach(n=>k.ping(n.t+.01,n.f*2,.7,.24,[[1,1,1],[2.76,.45,.5],[5.4,.2,.25]])),
 crackle:(k,N,L)=>{for(let t=0;t<L+.15;t+=.012+k.rnd()*.06)k.puff(t,.004+k.rnd()*.007,.2+k.rnd()*.4,1800+k.rnd()*3500);k.puff(0,L,.1,500,900,1,.3)},
 scratch:(k,N)=>N.forEach(n=>{k.puff(n.t,.05,.28,3000,5200,3,.4);k.puff(n.t+.065,.04,.22,5000,3200,3,.4)}),
 sneeze:(k,N)=>{const n=N[N.length-1];k.puff(n.t+n.d*.75,.24,.9,2600,900,.9,.06);k.thud(n.t+n.d*.75,300,90,.14,.6)},
 beat:(k,N,L,st)=>{for(let t=0;t<L+.05;t+=.46+st*.06){k.thud(t,360-st*30,105,.17,1.1);k.thud(t+.15,430-st*30,130,.13,.8);k.puff(t,.02,.3,700,400)}}
};
/* What its school's magic does around it. This goes into the echo more than the voice does. */
const CRY_BELL=[[1,1,1],[2.76,.4,.55],[5.4,.18,.3]];
const CRY_AURA={
 order:(k,N)=>N.forEach(n=>{k.ping(n.t,n.f*2,.12,.2);k.ping(n.t,n.f*3,.09,.12)}),
 chaos:(k,N,L)=>{for(let t=0;t<L;t+=.03+k.rnd()*.09)k.puff(t,.008+k.rnd()*.02,.35,1200+k.rnd()*4500,3000,4)},
 rune:(k,N)=>N.forEach(n=>k.ping(n.t+.02,n.f,.9,.3,CRY_BELL)),
 dream:(k,N)=>N.forEach((n,i)=>{k.ping(n.t+.05,n.f*2,.8,.13);k.ping(n.t+.05,n.f*2.012,.8,.13);k.ping(n.t+.16,n.f*3,.6,.07)}),
 blood:(k,N,L)=>k.thud(0,150,60,.24,.55),
 void:(k,N,L)=>{k.thud(L*.35,130,38,.7,.5);k.puff(0,L,.14,1500,220,2.5,.6)},
 light:(k,N,L)=>{const n=N[N.length-1];[2,2.5,3,4].forEach((r,i)=>k.ping(n.t+i*.05,n.f*r,.7,.12))},
 shadow:(k,N)=>N.forEach(n=>k.puff(n.t+.07,n.d*1.5,.3,700,1900,3,.5)),
 hollow:(k,N,L)=>k.puff(0,L+.25,.22,420,300,7,.5),
 ancestral:(k,N,L,st)=>{k.thud(0,140,64,.32,.8);k.puff(0,.04,.25,900,500)},
 wild:(k,N,L)=>{for(let t=0;t<L*.8;t+=.045+k.rnd()*.05)k.puff(t,.03,.1,3600+k.rnd()*2600,3000,1.4,.4)}
};
/* where the tongue starts from, by the first consonant */
const cryLocus=on=>/^[bpmfvw]/.test(on)?800:/^[dtnlszrj]/.test(on)?1750:2300;
/* moods: pitch, slowness, breath, push */
const CRY_HOW={'':[1,1,0,1],faint:[.66,1.55,.3,.55],low:[.86,1.2,.14,.6],glad:[1.1,.9,0,1.05],bold:[.95,1.08,.05,1.3]};
function cryTake(c,how='',R=32000){
  const th=THROAT[c.throat],v=c.v,[hp,slow,hb,push]=CRY_HOW[how]||CRY_HOW[''],rnd=crySeed('take'+c.id+how),ns=cryNoise(rnd),kf=Math.pow(2,th.oct/12)*hp,z=c.size*(how==='faint'?.92:1),st=c.st,lead=v.rev?.26:.012;
  const N=c.notes.map(n=>({t:lead+n.t*slow,d:n.d*slow,f:cryClamp(n.f[1]*kf,55,2400),n})),L=c.len*slow,tail=.42+st*.08+(v.echo?v.echo[0]*2:0)+(v.rev?.2:0),len=Math.ceil((lead+L+tail)*R),B=new Float32Array(len),A=new Float32Array(len);
  const buzz=cryClamp(th.buzz*.75+v.buzz*.35,.04,1),rough=cryClamp(th.rough+v.rough+(how==='bold'?.15:0)+(st===3?.06:0),0,.85),breath=cryClamp(th.breath+v.breath+hb,0,1.2),vib=v.vib;
  const lift1=.55+.4*buzz;/* sound leaving a mouth loses its low end */
  /* the voice, in steps of a millisecond or so; between them everything glides */
  const K=32,TAU=2*Math.PI;let ph=0,ph2=0,cyc=1,cycn=1,odd=0,env=0,pl=Math.log2(N[0].f),lp1=0,lp2=0,wob=0,wobT=0,nz=0,j=0,gp=0,ge=1,tmWas=1;
  let ya=0,yA=0,yb=0,yB=0,yc=0,yC=0,yd=0,yD=0,x1=0,x2=0,xw=0,F=[400*z,1200*z,2600*z,3700*z],amp=0,lvlWas=0;
  const end=Math.min(len,(lead+L+.12)*R|0);
  for(let s=0;s<end;s+=K){const t=s/R;while(j<N.length-1&&t>=N[j+1].t-.012)j++;
    const q=N[j],n=q.n,x=cryClamp((t-q.t)/q.d,0,1),last=j===N.length-1,[a0,ap,aw,ae]=th.arc;
    /* loudness: opens, holds, lets go; joined syllables only dip */
    const at=th.att*(how==='faint'?2:1),up=cryEase((t-q.t+.004)/at),dn=1-cryEase((x-(1-th.rel))/th.rel)*(last?1:1-th.join*.75);
    let e=t<q.t-.02?0:(j&&th.join?cryMix(th.join,1,up)*dn:up*dn);if(last)e*=how==='faint'?1-x*.6:1;if(n.on==='hum'&&t-q.t<.07)e*=.5;
    if(t>lead+L)e=0;env+=(e-env)*(e>env?.5:.16);
    /* pitch: the tune, bent by the throat, wavering */
    const g=n.f.map(f=>Math.log2(f*kf)),line=x<.45?cryMix(g[0],g[1],cryEase(x/.45)):cryMix(g[1],g[2],cryEase((x-.45)/.55)),arc=x<aw?cryMix(a0,ap,cryEase(x/aw)):cryMix(ap,ae,cryEase((x-aw)/(1-aw)));
    if(rnd()<.09)wobT=rnd()*2-1;wob+=(wobT-wob)*.08;
    const vb=vib[1]*Math.sin(TAU*vib[0]*t)*cryEase((t-q.t)/.22)/1200,lift=how==='glad'&&last?x*.3:how==='faint'&&last?-x*.45:0;
    let want=line+arc*c.bend/12+vb+wob*(.022+rough*.05)+lift;if(v.jumpy&&rnd()<.035)want+=(rnd()-.5)*.8;
    pl+=(want-pl)*(j&&th.join>.5?.11:.45);const f=cryClamp(Math.pow(2,pl),45,3200),eff=env*push,low=cryClamp((520-f)/350,0,1);
    /* the mouth: from shut, to the first vowel, towards the last, and shut again */
    const op=cryEase((t-q.t)/(n.on==='hum'?.13:.07))*(1-.55*cryEase((x-.65)/.35))*(th.mouth||.9),loc=cryLocus(n.c),mv=cryEase((x-.25)/.6),m1=cryMix(n.m[0],n.m2[0],mv),m2=cryMix(n.m[1],n.m2[1],mv);
    const T=[0,0,0,0];T[0]=Math.max(cryMix(260,m1*1.05,op)*z,f*1.03);T[1]=Math.max(cryMix(loc,m2,Math.min(1,op*1.3))*z,T[0]*1.45);T[2]=Math.max(cryMix(2350,2750,op)*z,T[1]*1.25);T[3]=Math.max(3700*z,T[2]*1.22);
    const Q=[6.5,8,9,9],G=[.75,1.55,.65*buzz+.25,.36*buzz+.1],co=[];
    for(let i=0;i<4;i++){F[i]+=(T[i]-F[i])*.3;const w=TAU*Math.min(F[i],R*.44)/R,al=Math.sin(w)/(2*Q[i]),a=1+al;co.push(al/a*G[i]*(i%2?-1:1),2*Math.cos(w)/a,(1-al)/a)}
    const cut=1-Math.exp(-TAU*Math.min(R*.4,f*1.2+low*900+(500+buzz*7500)*Math.pow(Math.min(1.2,eff),1.4)*(.35+buzz))/R),dt=f/R,dt2=dt*(th.two||[0])[0],two=th.two?th.two[1]:0,h2=low*.75,h3=low*.45,tr=th.trem,gt=th.gate,am=v.am,ga=gt?Math.exp(-4.5*gt[0]/R):1;
    const [p0,p1,p2,q0,q1,q2,r0,r1,r2,s0,s1,s2]=co;
    /* tremors, once a step */
    const tm=(tr?1-tr[1]*(.5-.5*Math.cos(TAU*tr[0]*t)):1)*(am[1]?1-am[1]*(.5-.5*Math.cos(TAU*am[0]*t)):1)*(n.on==='trill'&&t-q.t<.11&&t>q.t?.55+.45*Math.cos(TAU*27*(t-q.t)):1);
    for(let i=0;i<K&&s+i<len;i++){const u1=(i+1)/K;amp=lvlWas+(env-lvlWas)*u1;
      ph+=dt*cycn;if(ph>=1){ph-=1;odd^=1;cycn=1+(rnd()-.5)*(.012+rough*.09);cyc=1-rough*(odd?.55:.1)*rnd()-(odd?rough*.25:0)}
      /* a saw with its corner rounded off, so it doesn't ring falsely, blended with a plain whistle */
      let o=2*ph-1;if(ph<dt){const u=ph/dt;o-=u+u-u*u-1}else if(ph>1-dt){const u=(ph-1)/dt;o-=u*u+u+u+1}
      o=(-o*buzz+Math.sin(TAU*ph)*(1.15-buzz))*cyc;
      if(low>0)o+=Math.sin(2*TAU*ph)*h2+Math.sin(3*TAU*ph)*h3;/* a phone can't play a low note, but the ear works it out from the ones above */
      if(two){ph2+=dt2;if(ph2>=1)ph2-=1;o+=Math.sin(TAU*ph2)*two}
      nz+=(ns()-nz)*.75;const src=(o+nz*breath*1.5*(.55+.45*(1-ph)))*amp;
      lp1+=(src-lp1)*cut;lp2+=(lp1-lp2)*cut;const xx=(lp2-xw*lift1)*1.6;xw=lp2;let out=xx*.25;
      const dx=xx-x2,wa=p0*dx+p1*ya-p2*yA,wb=q0*dx+q1*yb-q2*yB,wc=r0*dx+r1*yc-r2*yC,wd=s0*dx+s1*yd-s2*yD;yA=ya;ya=wa;yB=yb;yb=wb;yC=yc;yc=wc;yD=yd;yd=wd;out+=(wa+wb+wc+wd)*2.6;
      x2=x1;x1=xx;
      out*=tmWas+(tm-tmWas)*u1;
      if(gt){gp+=gt[0]*(1+wob*.25)/R;ge*=ga;if(gp>=1){gp-=1;ge=1}out*=1-gt[1]+gt[1]*1.9*Math.min(1,gp*25)*ge}
      B[s+i]+=out}
    lvlWas=env;tmWas=tm}
  /* consonants, the body, the magic */
  const kit=cryKit(B,R,rnd),aur=cryKit(A,R,rnd),soft=how==='faint'||how==='low'?.45:1;
  N.forEach(({t,n})=>{const lc=cryLocus(n.c)*z;if(n.on==='tap'){kit.puff(t-.006,.03,.8*soft,Math.min(4200,lc*1.3),lc,2.2,.05);kit.thud(t-.004,260*z,110,.05,.5*soft)}else if(n.on==='hiss')kit.puff(t-.03,.1,.42*soft,4300*Math.min(1.2,z),3400*z,1.6,.35)});
  if(st===3&&!c.howl)kit.thud(lead,125,58,.3,.45*soft);
  if(th.x)CRY_EXTRA[th.x](kit,N,L+(lead>.1?lead:0),st);CRY_AURA[c.sc](aur,N,L+(lead>.1?lead:0),st);
  if(v.rev){/* the void hears it first: an echo that arrives before the voice does */let lo=0;const D=.031*R|0,E=new Float32Array(len);for(let i=len-1;i>=0;i--){lo+=((i+D<len?E[i+D]:0)-lo)*.6;E[i]=B[i]*.16+lo*.8}for(let i=0;i<len;i++)A[i]+=E[i]*.55*Math.min(1,i/900)}
  if(v.tube){/* a long pipe it calls through */const D=R/v.tube|0;let lo=0;const E=new Float32Array(len);for(let i=0;i<len;i++){lo+=((i>=D?E[i-D]:0)-lo)*.5;E[i]=B[i]*.4+lo*.72;}for(let i=0;i<len;i++)A[i]+=E[i]*.5}
  /* a place to stand: early reflections, a different set for each ear, and the school's own echo */
  const near=[[11,.3],[19,.24],[31,.19],[47,.13],[71,.09]],out=[0,1].map(()=>new Float32Array(len)),drive=1.1+rough*1.6;
  let pk=1e-6;for(let i=0;i<len;i++)pk=Math.max(pk,Math.abs(B[i]));for(let i=0;i<len;i++)B[i]=Math.tanh(B[i]/pk*drive*1.5)/Math.tanh(drive*1.5);
  const M=B.map((x,i)=>x+A[i]*1.2);
  out.forEach((o,e)=>{let lo=0,dc=0,px=0;const ds=near.map(([ms,l],i)=>[(ms+(e?i*2.3+1.7:0))*(.75+st*.2)*R/1000|0,l]),ec=v.echo?[[v.echo[0]*(e?1.04:1),v.echo[1]],[v.echo[0]*2*(e?1.02:1),v.echo[1]*v.echo[1]]].map(([a,l])=>[a*R|0,l]):[];
    const W=new Float32Array(len);for(const [d,l] of ds.concat(ec))for(let i=d;i<len;i++)W[i]+=M[i-d]*l;
    for(let i=0;i<len;i++){lo+=(W[i]-lo)*.42;const m=B[i]+A[i]*.8+lo;dc=m-px+.985*dc;px=m;o[i]=dc*Math.min(1,(len-i)/(R*.06))}});
  return out}
