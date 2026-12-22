/* ============ audio ============
   Everything you hear is made here on the spot; there are no sound files.
   - ac() is the one audio context. Sound goes through a bus: sfxBus (effects, cries) or musBus (music), each with some sent to a
     shared room echo, then a gentle limiter.
   - INST holds the instruments: INST[name](a,out,f,t,d,v) plays pitch f (Hz) at time t for d seconds at level v into node out.
     Effects use them live and js/music.js uses the same ones to record its tracks.
   - SFX.name() plays an effect. tone() is a single soft note, for mini games.
   Effects are tuned to D major, the key most of the music is in, so they sit on top of it. */
let AC=null,sfxBus=null,musBus=null;
const midi=n=>440*Math.pow(2,(n-69)/12);
const PITCH={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
/* 'F#5' to a midi number */
const noteNo=s=>{const m=/^([A-G])([#b]?)(\d)$/.exec(s);if(!m)throw new Error('bad note '+s);return PITCH[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0)+12*(+m[3]+1)};
/* A room: sound dies away over s seconds, the high end first. */
function roomIR(a,s=2.3){const r=a.sampleRate,n=r*s|0,b=a.createBuffer(2,n,r);for(let c=0;c<2;c++){const d=b.getChannelData(c),pre=r*(.012+c*.005)|0;let lp=0;
  for(let i=pre;i<n;i++){const x=(i-pre)/(n-pre),k=.55*Math.pow(1-x,2)+.05;lp+=((Math.random()*2-1)-lp)*k;d[i]=lp*Math.pow(1-x,2.6)*Math.min(1,(i-pre)/(r*.006))}}return b}
/* A bus: put sound in the returned node; wet is how much of it also goes to the room. */
function audioBus(a,room,to,vol,wet){const g=a.createGain(),w=a.createGain();g.gain.value=vol;w.gain.value=wet;g.connect(to);g.connect(w).connect(room);return g}
function audioRoom(a,to){const c=a.createConvolver();c.buffer=roomIR(a);c.connect(to);return c}
function ac(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)();
    const lim=AC.createDynamicsCompressor();lim.threshold.value=-10;lim.ratio.value=5;lim.attack.value=.004;lim.release.value=.18;lim.connect(AC.destination);
    const room=audioRoom(AC,lim);sfxBus=audioBus(AC,room,lim,1,.22);musBus=audioBus(AC,room,lim,1,0)}catch(e){AC=null}}
  if(AC&&AC.state==='suspended'&&!document.hidden)AC.resume();return AC}
/* Browsers keep sound off until the first touch, and nobody wants a tune from a pocket. */
document.addEventListener('pointerdown',()=>{if(AC)ac()},true);
document.addEventListener('visibilitychange',()=>{if(!AC)return;if(document.hidden)AC.suspend();else AC.resume()});

/* let a setting move in small steps instead of on every sample, which costs a phone far less */
const auSlow=p=>{try{p.automationRate='k-rate'}catch(e){}};
const auNoise=a=>a.glNoise||(a.glNoise=(()=>{const b=a.createBuffer(1,a.sampleRate*2,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b})());
const auGain=(a,v,to)=>{const g=a.createGain();g.gain.value=v;if(to)g.connect(to);return g};
const auFilt=(a,type,f,q,to)=>{const b=a.createBiquadFilter();b.type=type;b.frequency.value=Math.min(f,a.sampleRate*.45);b.Q.value=q;auSlow(b.frequency);if(to)b.connect(to);return b};
function auOsc(a,type,f,t,e,to,det=0){const o=a.createOscillator();if(typeof type==='string')o.type=type;else o.setPeriodicWave(type);o.frequency.value=f;o.detune.value=det;auSlow(o.detune);o.connect(to);o.start(t);o.stop(e);return o}
/* fades: plucked dies away from the start, held stays up for d and then lets go over rel */
function auPluck(a,to,t,v,len,att=.003){const g=auGain(a,0,to),G=g.gain;G.setValueAtTime(0,t);G.linearRampToValueAtTime(v,t+att);G.exponentialRampToValueAtTime(v*.001,t+len);G.linearRampToValueAtTime(0,t+len+.01);return g}
function auHold(a,to,t,v,d,att,rel){const g=auGain(a,0,to),G=g.gain;att=Math.min(att,d*.6);G.setValueAtTime(0,t);G.linearRampToValueAtTime(v,t+att);G.setValueAtTime(v,t+d);G.setTargetAtTime(0,t+d,rel/4);return g}
function auVib(a,o,t,e,rate,cents,wait=0){const l=a.createOscillator(),g=a.createGain();l.frequency.value=rate;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(cents,t+wait+.25);l.connect(g);o.forEach(x=>g.connect(x.detune));l.start(t);l.stop(e)}
/* breath, whoosh, crack, thud: filtered noise from f0 to f1 */
function auHiss(a,to,t,d,v,type,f0,f1=f0,q=.8,att=.004){const e=auPluck(a,to,t,v,d,Math.min(att,d*.8)),b=auFilt(a,type,f0,q,e),s=a.createBufferSource();b.frequency.setValueAtTime(f0,t);b.frequency.exponentialRampToValueAtTime(f1,t+d);s.buffer=auNoise(a);s.loop=true;s.connect(b);s.start(t,Math.random());s.stop(t+d+.02)}
/* a pitch that drops: drums and thumps */
function auThump(a,to,t,f0,f1,d,v){const o=auOsc(a,'sine',f0,t,t+d+.02,auPluck(a,to,t,v,d));o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d*.35)}
function auWave(a,key,h){const k='glw'+key;return a[k]||(a[k]=a.createPeriodicWave(new Float32Array(h.length+1),new Float32Array([0,...h])))}
const INST={
  /* celesta: a small hammer on a metal bar */
  cel(a,o,f,t,d,v){const L=Math.max(.5,2.4-f/900);[[1,1,1],[3,.22,.35],[4.1,.12,.22],[10.2,.035,.06]].forEach(([r,l,k])=>{if(f*r<14000)auOsc(a,'sine',f*r,t,t+L*k+.03,auPluck(a,o,t,v*l,L*k,.002))})},
  harp(a,o,f,t,d,v,L=Math.max(.7,2.6-f/500),b=9){const lp=auFilt(a,'lowpass',f*b,.4,auPluck(a,o,t,v,L,.003));lp.frequency.setValueAtTime(Math.min(13000,f*b),t);lp.frequency.exponentialRampToValueAtTime(f*1.6,t+L*.5);
    auOsc(a,auWave(a,'harp',[1,.62,.4,.3,.16,.12,.07,.05,.03]),f,t,t+L+.03,lp)},
  pizz(a,o,f,t,d,v){INST.harp(a,o,f,t,d,v*1.2,.34,6);auThump(a,o,t,f*1.02,f,.05,v*.3)},
  str(a,o,f,t,d,v){const e=t+d+1,lp=auFilt(a,'lowpass',Math.min(5200,900+f*2.2),.3,auHold(a,o,t,v*.42,d,.32,.9)),x=[-8,1,9].map(c=>auOsc(a,'sawtooth',f,t,e,lp,c));auVib(a,x,t,e,5.1,6,.3)},
  /* short bowed notes, for running figures */
  spic(a,o,f,t,d,v){const L=Math.min(.24,d*.95),lp=auFilt(a,'lowpass',Math.min(6000,1200+f*3),.5,auPluck(a,o,t,v*1.05,L,.012));[-6,6].forEach(c=>auOsc(a,'sawtooth',f,t,t+L+.03,lp,c));auHiss(a,o,t,.03,v*.12,'bandpass',2600)},
  choir(a,o,f,t,d,v){const e=t+d+1.4,g=auHold(a,o,t,v*1.5,d,.6,1.3),x=[];[[720,1,7],[1120,.6,8],[2700,.16,9]].forEach(([q,l,Q])=>{const b=auFilt(a,'bandpass',q,Q,auGain(a,l,g));x.push(b)});const m=auGain(a,1);x.forEach(b=>m.connect(b));m.connect(auFilt(a,'lowpass',500,.3,auGain(a,.16,g)));
    auVib(a,[-11,0,10].map(c=>auOsc(a,'sawtooth',f,t,e,m,c)),t,e,4.6,14,.5)},
  flute(a,o,f,t,d,v){const e=t+d+.4,g=auHold(a,o,t,v,d*.94,.07,.22);auVib(a,[auOsc(a,auWave(a,'fl',[1,.22,.09,.03]),f,t,e,g)],t,e,5.3,13,.35);auHiss(a,o,t,Math.min(.5,d),v*.09,'bandpass',Math.min(9000,f*2.6),Math.min(9000,f*2.6),1.4,.03)},
  horn(a,o,f,t,d,v){const e=t+d+.5,lp=auFilt(a,'lowpass',400,.7,auHold(a,o,t,v*.6,d*.94,.06,.3)),F=lp.frequency;F.setValueAtTime(f*1.2,t);F.linearRampToValueAtTime(Math.min(5000,f*5),t+.12);F.setTargetAtTime(Math.min(3400,f*3.2),t+.12,.3);auVib(a,[-5,4].map(c=>auOsc(a,'sawtooth',f,t,e,lp,c)),t,e,4.8,7,.5)},
  /* rich in low harmonics, so a phone speaker still finds the note */
  bass(a,o,f,t,d,v){auOsc(a,auWave(a,'bs',[1,.6,.42,.2,.1,.06]),f,t,t+d+.3,auFilt(a,'lowpass',900,.5,auHold(a,o,t,v,d*.9,.02,.2)))},
  bell(a,o,f,t,d,v){[[.5,.5,1],[1,1,.8],[1.19,.5,.6],[1.56,.3,.5],[2,.45,.45],[2.51,.2,.3],[3.01,.18,.2]].forEach(([r,l,k])=>auOsc(a,'sine',f*r,t,t+3.6*k+.03,auPluck(a,o,t,v*l,3.6*k,.003)))},
  /* a low hum under dark places */
  drone(a,o,f,t,d,v){const e=t+d+1.5,g=auHold(a,o,t,v,d,1,1.4),lp=auFilt(a,'lowpass',420,2,g),l=a.createOscillator(),q=auGain(a,190,lp.frequency);l.frequency.value=.17;l.connect(q);l.start(t);l.stop(e);[-10,0,9].forEach(c=>auOsc(a,'sawtooth',f,t,e,lp,c));auOsc(a,'triangle',f*2,t,e,auGain(a,.3,g),4)},
  taiko(a,o,f,t,d,v){auThump(a,o,t,150,62,.42,v);auThump(a,o,t,420,170,.14,v*.7);auHiss(a,o,t,.09,v*.8,'bandpass',900,400,.7)},
  rim(a,o,f,t,d,v){auHiss(a,o,t,.06,v*2.4,'bandpass',1900,1500,1.8);auThump(a,o,t,820,640,.06,v*1.1)},
  shk(a,o,f,t,d,v){auHiss(a,o,t,.07,v*2.6,'highpass',5200,6500,.6,.012)},
  boom(a,o,f,t,d,v){auThump(a,o,t,120,38,1.5,v);auThump(a,o,t,230,80,.5,v*.6);auHiss(a,o,t,1.1,v*.35,'lowpass',900,120,.5)},
  /* a cymbal played backwards into the next bar */
  swell(a,o,f,t,d,v){const g=auGain(a,0,o),G=g.gain,s=a.createBufferSource(),b=auFilt(a,'bandpass',3000,.5,g);G.setValueAtTime(.0001,t);G.exponentialRampToValueAtTime(v,t+d);G.setTargetAtTime(0,t+d,.05);b.frequency.setValueAtTime(1200,t);b.frequency.exponentialRampToValueAtTime(7000,t+d);s.buffer=auNoise(a);s.loop=true;s.connect(b);s.start(t);s.stop(t+d+.4)}
};
/* one soft note: a rounded wave with a little of the octave above */
function tone(f,d=.12,type='sine',v=.07,t0=0,slide=0){if(!S||!S.sound)return;const a=ac();if(!a)return;const t=a.currentTime+t0,L=d+.12,lp=auFilt(a,'lowpass',Math.min(9000,Math.max(700,f*(type==='sine'?6:4))),.3,auPluck(a,sfxBus,t,v*1.25,L,.005));
  [[type==='square'?'triangle':type,1,1],['sine',2,.22]].forEach(([w,r,l])=>{const o=auOsc(a,w,f*r,t,t+L+.02,auGain(a,l,lp));if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f*r*slide),t+d)})}
/* play(fn): fn(a, out, now, n) with n(instrument, 'F#5', delay, length, level) */
function sfxPlay(fn,vol=1){if(!S||!S.sound)return;const a=ac();if(!a)return;const t=a.currentTime+.005,o=auGain(a,vol,sfxBus);fn(a,o,t,(i,k,at=0,d=.2,v=.1)=>INST[i](a,o,midi(noteNo(k)),t+at,d,v))}
const sfxRun=(n,i,ks,step,v,d=.2)=>ks.split(' ').forEach((k,j)=>n(i,k,j*step,d,v));
const SFX_MAKE={
  tap:(a,o,t,n)=>{auThump(a,o,t,980,720,.05,.075);auHiss(a,o,t,.02,.03,'bandpass',3200,2400,1.2)},
  pet:(a,o,t,n)=>{n('cel','A5',0,.2,.07);n('cel','D6',.08,.2,.06)},
  eat:(a,o,t)=>[0,.13,.27].forEach((x,i)=>{auHiss(a,o,t+x,.07,.17-i*.03,'bandpass',1500-i*200,700,1.1);auThump(a,o,t+x,260-i*25,150,.07,.12)}),
  hit:(a,o,t)=>{auHiss(a,o,t,.1,.3,'bandpass',1500,420,.8);auThump(a,o,t,240,80,.18,.26)},
  big:(a,o,t,n)=>{auHiss(a,o,t,.05,.3,'highpass',2600,4800,.6);auHiss(a,o,t,.26,.36,'bandpass',1300,240,.6);auThump(a,o,t,300,55,.42,.36);n('rim','C4',.05,.1,.07)},
  weak:(a,o,t)=>{auHiss(a,o,t,.06,.1,'bandpass',800,500,1.2);auThump(a,o,t,190,130,.1,.13)},
  miss:(a,o,t)=>auHiss(a,o,t,.3,.17,'bandpass',700,3600,1.6,.12),
  buff:(a,o,t,n)=>{sfxRun(n,'harp','D5 F#5 A5 D6',.055,.075);n('cel','F#6',.22,.4,.05)},
  faint:(a,o,t,n)=>{sfxRun(n,'flute','A4 F4 D4',.17,.06,.2);auThump(a,o,t+.56,170,60,.3,.2);auHiss(a,o,t+.56,.16,.1,'lowpass',700,250)},
  win:(a,o,t,n)=>{[['D4',0,.16],['D4',.2,.1],['D4',.32,.1],['F#4',.44,.24],['A4',.72,.24],['D5',1,1.1]].forEach(([k,x,d])=>{n('horn',k,x,d,.12);n('str',k,x,d,.05)});['F#4','A4'].forEach(k=>n('horn',k,1,1.1,.07));n('taiko','C2',0,.1,.2);n('taiko','C2',1,.1,.3);n('swell','C4',.5,.5,.05);sfxRun((i,k,x,d,v)=>n(i,k,1+x,d,v),'cel','D6 F#6 A6 D7',.07,.04)},
  lvl:(a,o,t,n)=>{sfxRun(n,'harp','A4 D5 F#5 A5 D6',.065,.085);['D5','F#5','A5'].forEach(k=>n('cel',k,.38,.6,.05));n('cel','D7',.46,.5,.03)},
  evo:(a,o,t,n)=>{n('swell','C4',0,1.05,.09);sfxRun(n,'harp','D4 F#4 A4 D5 F#5 A5 D6 F#6',.13,.07);['D4','A4','D5','F#5'].forEach(k=>{n('str',k,1.06,1.5,.05);n('choir',k,1.06,1.5,.035)});n('boom','C2',1.06,.2,.22);sfxRun((i,k,x,d,v)=>n(i,k,1.1+x,d,v),'cel','A6 D7 F#6 A6 D7',.09,.035)},
  coax:(a,o,t,n)=>{sfxRun(n,'cel','D6 A5 F#6 D6 A6',.075,.045);n('flute','D5',.05,.35,.04)},
  fail:(a,o,t,n)=>{n('pizz','F4',0,.2,.13);n('pizz','C#4',.17,.2,.13);auThump(a,o,t+.17,150,90,.16,.1)},
  buy:(a,o,t)=>[[2350,0],[3120,.055],[2790,.12]].forEach(([f,x])=>[[1,.05],[1.51,.03],[2.4,.018]].forEach(([r,v])=>auOsc(a,'sine',f*r,t+x,t+x+.32,auPluck(a,o,t+x,v,.28,.001)))),
  hatch:(a,o,t,n)=>{[0,.05,.13].forEach((x,i)=>auHiss(a,o,t+x,.045,.26,'highpass',2200+i*500,3200,.7));sfxRun((i,k,x,d,v)=>n(i,k,.2+x,d,v),'cel','D5 A5 F#5 D6 F#6 A6',.09,.065);['D4','F#4','A4'].forEach(k=>n('str',k,.25,.8,.04))},
  wisp:(a,o,t,n)=>n('cel',pick(['D6','E6','F#6','A6','B6']),0,.2,.07),
  gold:(a,o,t,n)=>{n('cel','A6',0,.2,.06);n('cel','D7',.07,.3,.055);n('harp','D6',0,.3,.04)},
  /* the story: a gate, a key breaking, a star landing, the Gloam drawing breath, thunder */
  gate:(a,o,t,n)=>{auHiss(a,o,t,1.7,.13,'bandpass',170,420,5,.5);auHiss(a,o,t+.2,1.3,.1,'bandpass',330,240,9,.4);n('boom','C2',1.45,.2,.34);n('swell','C4',.5,.95,.07)},
  shatter:(a,o,t,n)=>{n('boom','C2',0,.2,.34);auHiss(a,o,t,.5,.3,'highpass',2400,5200,.5);for(let i=0;i<12;i++)auOsc(a,'sine',1700+Math.random()*4600,t+i*.035,t+i*.035+.4,auPluck(a,o,t+i*.035,.03,.35,.001))},
  star:(a,o,t,n)=>{auHiss(a,o,t,.4,.07,'bandpass',4200,1100,2,.2);auThump(a,o,t+.36,210,70,.24,.15);n('cel',pick(['D6','F#6','A6','B5']),.37,.3,.045)},
  /* the whole sky getting out */
  open:(a,o,t,n)=>{n('boom','C2',0,.2,.4);auThump(a,o,t+.04,80,30,1.6,.3);auHiss(a,o,t,1.9,.2,'bandpass',420,4200,.7,.25);['D3','A3','D4','F#4'].forEach(k=>n('horn',k,.03,1.1,.05));n('bell','D5',.02,.4,.05)},
  gloam:(a,o,t)=>{auHiss(a,o,t,2.6,.16,'bandpass',130,480,2.4,1.3);auThump(a,o,t+.1,92,44,1.3,.24)},
  thunder:(a,o,t)=>{auHiss(a,o,t,.12,.2,'highpass',1800,900,.5);auHiss(a,o,t+.04,1.6,.28,'lowpass',620,90,.6,.05);auThump(a,o,t+.05,110,42,.9,.24)},
  lamp:(a,o,t)=>auHiss(a,o,t,.2,.09,'bandpass',1600,300,1.1,.02)
};
/* noise reads quieter than notes do; these bring everything to the level it should sit at */
const SFX_VOL={tap:2.6,eat:3,hit:2.1,big:1.35,weak:4,miss:2.6,buy:1.7,lamp:4,star:1.4,open:1.1,gloam:1.7,thunder:1.4,shatter:.9};
const SFX=Object.fromEntries(Object.keys(SFX_MAKE).map(k=>[k,()=>sfxPlay(SFX_MAKE[k],SFX_VOL[k])]));
/* what each school's magic sounds like as it lands; the thud itself is SFX.hit and friends */
const SCHOOL_SND={
  order:(a,o,t,n)=>[0,.07,.14].forEach((x,i)=>{n('rim','C4',x,.1,.08);n('harp',['D4','A4','D5'][i],x,.2,.08)}),
  chaos:(a,o,t)=>{[0,.06,.11].forEach(x=>auHiss(a,o,t+x,.07,.2,'bandpass',900+Math.random()*3600,5200,1.6));const g=auPluck(a,o,t,.05,.3),x=auOsc(a,'sawtooth',180+Math.random()*120,t,t+.32,auFilt(a,'lowpass',2400,2,g));x.frequency.exponentialRampToValueAtTime(900,t+.28)},
  rune:(a,o,t,n)=>{n('bell','D5',0,.4,.05);n('bell','G#5',.09,.4,.035);auHiss(a,o,t,.24,.07,'bandpass',2600,3600,5,.1)},
  dream:(a,o,t,n)=>sfxRun(n,'cel','B5 F#6 D6 A6',.07,.045),
  blood:(a,o,t)=>[0,.08,.16].forEach(x=>auHiss(a,o,t+x,.11,.2,'bandpass',4600,1300,1.8,.02)),
  void:(a,o,t)=>{const g=auHold(a,o,t,.17,.24,.2,.05),x=auOsc(a,'triangle',420,t,t+.4,g);x.frequency.exponentialRampToValueAtTime(70,t+.32);auHiss(a,o,t,.32,.13,'bandpass',2400,180,1.6,.2)},
  light:(a,o,t,n)=>{['D6','F#6','A6'].forEach(k=>n('cel',k,.04,.4,.045));auHiss(a,o,t,.3,.05,'highpass',5000,9000,.5,.1)},
  shadow:(a,o,t)=>{auHiss(a,o,t,.36,.2,'bandpass',420,1500,2.6,.2);auHiss(a,o,t+.1,.24,.1,'bandpass',2700,900,3,.1)},
  hollow:(a,o,t,n)=>{n('flute','F4',0,.3,.07);n('flute','E4',.03,.32,.06);auHiss(a,o,t,.36,.08,'bandpass',640,380,4,.15)},
  ancestral:(a,o,t,n)=>{n('taiko','C2',0,.1,.24);n('taiko','C2',.13,.1,.17);n('horn','D3',.02,.28,.09)},
  wild:(a,o,t)=>[0,.05,.09,.15].forEach((x,i)=>auHiss(a,o,t+x,.09,.15,'bandpass',2100+i*500,3300,1.3,.03))
};
const SCHOOL_VOL={chaos:3,blood:2.4,shadow:3,wild:2.4,dream:1.4};
SFX.school=sc=>{if(SCHOOL_SND[sc])sfxPlay(SCHOOL_SND[sc],SCHOOL_VOL[sc])};
