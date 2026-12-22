/* ============ cries ============
   Every Gloamling says its own name, more or less. cryOf(sp) turns a species into a short tune, always the same one:
   - its name gives the syllables: each vowel shapes the mouth (two formants), each opening consonant gives a tap or a hiss;
   - its school gives the voice (CRY_VOICE): Order is clipped and exact, Dream slides about, Hollow moans;
   - its family gives the melody, so an evolved form sings its first form's tune, deeper and longer;
   - its stage gives the size: later stages are lower, slower and rounder.
   The two legendary hounds howl instead. Nothing is recorded: it is all made on the spot, so a new species has a cry already.
   playCry(sp,{how}) plays it: how 'faint' sags and trails off, 'low' is a quieter, sulkier take. tools/cry-check.js keeps them apart. */
const CRY_VOWEL={a:[800,1250],e:[520,1900],i:[330,2400],o:[500,900],u:[350,760],y:[360,2150]};
/* w: waveforms layered (each [type, pitch ratio, level]) · vib: [rate Hz, depth in cents] · am: [rate Hz, depth 0-1], a growl or a flutter
   noise: breath, 0-1 · env: pluck, hold or swell · bend: how far notes slide, in semitones · len: note length · step: snap the tune to whole steps
   jump: widens the tune · echo: [seconds, level] */
const CRY_VOICE={
 order:    {w:[['square',1,.5],['sine',2,.3]],vib:[0,0],am:[0,0],noise:.02,env:'hold',bend:0,len:.8,step:1,jump:1},
 chaos:    {w:[['sawtooth',1,.6],['square',1.51,.25]],vib:[23,90],am:[0,0],noise:.1,env:'pluck',bend:9,len:.7,step:0,jump:2.1},
 rune:     {w:[['triangle',1,.7],['sine',2.76,.35],['sine',5.4,.14]],vib:[0,0],am:[0,0],noise:0,env:'pluck',bend:0,len:1.5,step:1,jump:1.3},
 dream:    {w:[['sine',1,.7],['triangle',1.006,.4],['sine',2,.3]],vib:[5,55],am:[0,0],noise:.03,env:'swell',bend:5,len:1.5,step:0,jump:.9,echo:[.19,.4]},
 blood:    {w:[['sawtooth',1,.7],['sawtooth',.5,.5]],vib:[0,0],am:[27,.6],noise:.06,env:'hold',bend:-3,len:1,step:0,jump:.8},
 void:     {w:[['sine',1,.6],['sine',.5,.4],['triangle',1.02,.4],['sine',3,.25]],vib:[2,30],am:[0,0],noise:.05,env:'swell',bend:-7,len:1.4,step:0,jump:1},
 light:    {w:[['triangle',1,.7],['sine',2,.4],['sine',3,.2]],vib:[7,18],am:[0,0],noise:0,env:'hold',bend:4,len:1,step:1,jump:1.2,echo:[.11,.25]},
 shadow:   {w:[['triangle',1,.35]],vib:[4,40],am:[0,0],noise:.85,env:'swell',bend:-5,len:1.1,step:0,jump:1},
 hollow:   {w:[['sine',1,.6],['sine',1.03,.5],['sine',2,.3],['sine',3.02,.15]],vib:[6,45],am:[7,.4],noise:.12,env:'swell',bend:-4,len:1.6,step:0,jump:.7,echo:[.24,.3]},
 ancestral:{w:[['sawtooth',1,.45],['triangle',.5,.6],['sawtooth',1.5,.16]],vib:[5,22],am:[0,0],noise:.05,env:'hold',bend:2,len:1.05,step:1,jump:.8},
 wild:     {w:[['triangle',1,.8],['square',2,.08]],vib:[14,130],am:[0,0],noise:.05,env:'pluck',bend:6,len:.85,step:0,jump:1.4}
};
const crySeed=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return ()=>{h=Math.imul(h^h>>>15,2246822507);h^=h>>>13;h=Math.imul(h,3266489909);h^=h>>>16;return (h>>>0)/4294967296}};
function cryRoot(id){for(let n=0;n<4;n++){const p=Object.keys(SP).find(k=>SP[k].evo===id);if(!p)break;id=p}return id}
const cryMemo={};
/* {v: voice, size: formant scale, notes:[{t,d,f:[hz,hz,hz],m:[F1,F2],on:'tap'|'hiss'|''}], len} */
function cryOf(id){if(cryMemo[id])return cryMemo[id];const sp=SP[id],v=CRY_VOICE[sp.sc],own=crySeed(id),kin=crySeed('kin'+cryRoot(id));
  const st=Math.max(1,Math.min(3,sp.s||1)),size=[1.38,1.1,.86][st-1]*(.93+own()*.14);
  if(sp.legend){const lo=id==='jaxen',b=lo?196:262,m=lo?CRY_VOWEL.u:CRY_VOWEL.o;
    return cryMemo[id]={v:Object.assign({},v,{vib:[5,28],env:'swell',echo:[.31,.45],noise:lo?.14:.05}),size:lo?.8:1,len:2.5,notes:[{t:0,d:.4,f:[b*.8,b,b*1.06],m,on:'tap'},{t:.34,d:1.75,f:[b,b*(lo?1.41:1.5),b*(lo?.84:1.12)],m,on:''}]}}
  const syl=(sp.n.toLowerCase().replace(/([^aeiouy])e$/,'$1').match(/[^aeiouy]*[aeiouy]+/g)||['a']).slice(0,4);
  if(syl.length===1)syl.push(syl[0].match(/[aeiouy]+$/)[0]);/* a one-syllable name gets a little tail, or it would be over before you heard it */
  const tune=Array.from({length:4},()=>(kin()*2-1)*7*v.jump),turn=kin()<.5?-1:1,base=[540,360,240][st-1]*Math.pow(2,(kin()*8-4+own()*3-1.5)/12);
  let t=0;const notes=syl.map((s,i)=>{const on=s.replace(/[aeiouy].*/,''),vo=s.slice(on.length),last=i===syl.length-1;
    let semi=i?tune[i]:tune[0]*.4;if(v.step)semi=Math.round(semi);
    const d=(.1+.035*vo.length+own()*.07+(last?.09:0))*v.len*[.92,1.12,1.5][st-1],f=base*Math.pow(2,semi/12),b=v.bend*(.6+own()*.6)*turn*(last?1:.4);
    const n={t,d,f:[f,f*Math.pow(2,b*(.35+own()*.3)/12),f*Math.pow(2,b/12)],m:CRY_VOWEL[vo[0]],m2:CRY_VOWEL[vo[vo.length-1]],on:/^[szfvhx]|sh|ch/.test(on)?'hiss':/[bdgkpqt]/.test(on)?'tap':''};
    t+=d*(v.env==='swell'?.78:.92)+(n.on==='tap'?.018:0);return n});
  const e=notes[notes.length-1];return cryMemo[id]={v,size,notes,len:e.t+e.d}}

/* Play c into audio context a at time t0, through node out. how: see the top. */
function cryRender(a,out,c,t0,how){const v=c.v,sag=how==='faint'?.62:how==='low'?.84:1,slow=how==='faint'?1.6:how==='low'?1.2:1;
  const noise=a.cryNoise||(a.cryNoise=(()=>{const b=a.createBuffer(1,a.sampleRate,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b})());
  const gain=(x,to)=>{const g=a.createGain();g.gain.value=x;g.connect(to);return g},band=(f,q,to)=>{const b=a.createBiquadFilter();b.type='bandpass';b.frequency.value=f;b.Q.value=q;b.connect(to);return b};
  const run=(n,t,s,e)=>{n.start(s);n.stop(e)};
  const pass=(at,lvl)=>c.notes.forEach((n,i)=>{const t=at+n.t*slow,d=n.d*slow,end=t+d,last=i===c.notes.length-1,drop=last&&how==='faint'?.55:1;
    const env=gain(0,out),pk=lvl,G=env.gain;G.setValueAtTime(0,t);
    if(v.env==='pluck'){G.linearRampToValueAtTime(pk,t+.008);G.exponentialRampToValueAtTime(pk*.02,end)}
    else if(v.env==='hold'){G.linearRampToValueAtTime(pk,t+.014);G.setValueAtTime(pk,Math.max(t+.015,end-d*.4));G.exponentialRampToValueAtTime(pk*.02,end)}
    else{G.linearRampToValueAtTime(pk,t+d*.4);G.exponentialRampToValueAtTime(pk*.02,end)}
    G.linearRampToValueAtTime(0,end+.01);
    let mouth=env;if(v.am[1]){mouth=gain(1-v.am[1]/2,env);const l=a.createOscillator();l.frequency.value=v.am[0];l.connect(gain(v.am[1]/2,mouth.gain));run(l,0,t,end+.02)}
    /* the mouth: two formants, sliding from the syllable's first vowel to its last, with a little of the plain voice underneath */
    const src=gain(1,gain(.3,mouth)),z=c.size*(how==='faint'?.9:1),top=a.sampleRate*.45;
    [0,1].forEach(k=>{const f=band(Math.min(top,n.m[k]*z),k?7:5,gain(k?1.5:2,mouth));if(n.m2)f.frequency.linearRampToValueAtTime(Math.min(top,n.m2[k]*z),end);src.connect(f)});
    for(const [type,r,l] of v.w){const o=a.createOscillator();o.type=type;const F=o.frequency;F.setValueAtTime(n.f[0]*r*sag,t);F.exponentialRampToValueAtTime(n.f[1]*r*sag,t+d*.45);F.exponentialRampToValueAtTime(n.f[2]*r*sag*drop,end);
      if(v.vib[1]){const q=a.createOscillator();q.frequency.value=v.vib[0]*(how?.7:1);q.connect(gain(v.vib[1],o.detune));run(q,0,t,end+.02)}
      o.connect(gain(l,src));run(o,0,t,end+.02)}
    if(v.noise){const s=a.createBufferSource();s.buffer=noise;s.loop=true;s.connect(gain(v.noise,src));run(s,0,t,end+.02)}
    if(n.on){const s=a.createBufferSource(),hiss=n.on==='hiss',w=hiss?.07:.022;s.buffer=noise;const g=gain(0,out);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(pk*(hiss?.5:.9),t+.004);g.gain.exponentialRampToValueAtTime(pk*.01,t+w);s.connect(band((hiss?5200:1700)*c.size,hiss?1.2:1.6,g));run(s,0,t,t+w+.01)}});
  pass(t0,1);if(v.echo){pass(t0+v.echo[0],v.echo[1]);pass(t0+v.echo[0]*2,v.echo[1]*v.echo[1])}
  return c.len*slow+(v.echo?v.echo[0]*2:0)}
/* Each cry is made once, evened out (phones barely play anything under about 350 Hz, so that part doesn't count towards how loud
   it is), and kept as a short recording; the last few stay in memory. */
const CRY_RATE=32000,CRY_VOL=.08,CRY_KEEP=14,cryTape=new Map();
function cryLevel(d){const k=1-Math.exp(-2*Math.PI*350/CRY_RATE),w=CRY_RATE/10|0;let lp=0,sum=0,best=0,pk=0;const q=new Float32Array(w);
  for(let i=0;i<d.length;i++){const x=d[i];lp+=(x-lp)*k;const h=(x-lp)*(x-lp);sum+=h-q[i%w];q[i%w]=h;if(sum>best)best=sum;if(Math.abs(x)>pk)pk=Math.abs(x)}
  return Math.min(1/Math.max(1e-4,Math.sqrt(best/w)),5/Math.max(1e-4,pk))}
function cryBuffer(id,how=''){const key=id+how;let p=cryTape.get(key);if(p){cryTape.delete(key);cryTape.set(key,p);return p}
  const c=cryOf(id),Off=window.OfflineAudioContext||window.webkitOfflineAudioContext,a=new Off(1,Math.ceil(CRY_RATE*(c.len*1.6+.8)),CRY_RATE);cryRender(a,a.destination,c,.01,how);
  p=a.startRendering().then(b=>{const d=b.getChannelData(0),g=cryLevel(d);for(let i=0;i<d.length;i++)d[i]*=g;return b});
  cryTape.set(key,p);if(cryTape.size>CRY_KEEP)cryTape.delete(cryTape.keys().next().value);return p}
let cryNow=null,cryAt=0,cryTurn=0;
async function playCry(id,how=''){if(!S||!S.sound||!SP[id])return;const a=ac();if(!a)return;const turn=++cryTurn;cryAt=Date.now();
  try{const b=await cryBuffer(id,how);if(turn!==cryTurn)return;/* a newer cry overtook this one */
    if(cryNow)cryNow.gain.setTargetAtTime(0,a.currentTime,.02);
    const s=a.createBufferSource(),m=a.createGain();m.gain.value=CRY_VOL*(how==='low'?.6:1);s.buffer=b;s.connect(m);m.connect(a.destination);cryNow=m;s.onended=()=>{m.disconnect();if(cryNow===m)cryNow=null};s.start()}catch(e){}}
/* Petting: it answers, but not to every tap of a fast finger. */
function petCry(c){if(Date.now()-cryAt<1600)SFX.pet();else playCry(c.sp,moodOf(c).k==='sad'?'low':'')}
/* A small "hear it" button for a species; the click is handled here, wherever the button is. */
const cryBtn=id=>`<button class="btn sm ghost cryb" data-cry="${id}" aria-label="Hear ${esc(SP[id].n)}'s cry">${ICON.snd}</button>`;
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-cry]');if(!b)return;ac();if(!S.sound){toast('Sound is off. Turn it on in Settings.');return}playCry(b.dataset.cry)});
