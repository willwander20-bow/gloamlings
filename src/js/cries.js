/* ============ cries ============
   Every Gloamling says its own name, more or less, in the voice of what it is. cryOf(sp) turns a species into a short score, always the same one:
   - its name gives the syllables: each vowel shapes the mouth, each opening consonant gives a tap, a hiss, a hum or a trill;
   - CRY_THROAT says what kind of throat it has (an owl hoots, a hound barks, a lamb bleats); without a line there, its features decide;
   - its school colours it (CRY_VOICE): Order is clipped and exact, Dream slides about, Hollow calls down a pipe;
   - its family gives the melody, so an evolved form sings its first form's tune, deeper and longer;
   - its stage gives the size: later stages are lower, slower and rounder.
   The two legendary hounds howl instead. js/cry-voice.js does the singing; nothing is recorded, so a new species has a cry already.
   playCry(sp,{how}) plays it: how 'faint' sags and trails off, 'low' is a sulkier take, 'glad' lifts at the end, 'bold' pushes harder.
   tools/cry-check.js keeps them apart. */
const CRY_VOWEL={a:[800,1250],e:[520,1900],i:[330,2400],o:[500,900],u:[350,760],y:[360,2150]};
/* what each school does to a throat. buzz, rough, breath: added to the throat's own · vib: [rate Hz, depth in cents] · am: [rate Hz, depth 0-1]
   bend: how far notes slide, in semitones · len: note length · step: snap the tune to whole steps · jump: widens the tune
   echo: [seconds, level] · jumpy: pitch glitches · rev: an echo that comes first · tube: a pipe of this pitch, Hz */
const CRY_VOICE={
 order:    {buzz:.5,rough:0,breath:0,vib:[0,0],am:[0,0],bend:0,len:.8,step:1,jump:1},
 chaos:    {buzz:.8,rough:.12,breath:.06,vib:[23,60],am:[0,0],bend:8,len:.75,step:0,jump:2,jumpy:1},
 rune:     {buzz:.2,rough:0,breath:0,vib:[4,12],am:[0,0],bend:0,len:1.25,step:1,jump:1.3},
 dream:    {buzz:.1,rough:0,breath:.08,vib:[5,50],am:[0,0],bend:5,len:1.35,step:0,jump:.9,echo:[.19,.4]},
 blood:    {buzz:.9,rough:.22,breath:.04,vib:[5,15],am:[27,.35],bend:-3,len:1,step:0,jump:.8},
 void:     {buzz:.2,rough:.05,breath:.12,vib:[2.3,35],am:[0,0],bend:-7,len:1.25,step:0,jump:1,rev:1},
 light:    {buzz:.3,rough:0,breath:0,vib:[6.5,22],am:[0,0],bend:4,len:1,step:1,jump:1.2,echo:[.11,.22]},
 shadow:   {buzz:.2,rough:.05,breath:.5,vib:[4,30],am:[0,0],bend:-5,len:1.05,step:0,jump:1},
 hollow:   {buzz:.15,rough:0,breath:.15,vib:[5.5,45],am:[0,0],bend:-4,len:1.4,step:0,jump:.7,tube:104},
 ancestral:{buzz:.7,rough:.08,breath:.03,vib:[5,20],am:[0,0],bend:2,len:1.05,step:1,jump:.8},
 wild:     {buzz:.4,rough:.03,breath:.05,vib:[7,45],am:[0,0],bend:6,len:.9,step:0,jump:1.4}
};
/* throat: species */
const CRY_THROAT=Object.fromEntries(Object.entries({
 mew:'smolt hoblet gloamlet penumbit nought',yip:'cinderfox erasure',bark:'kilnhound ingleward sailfang ichorn',howl:'ashmere jaxen',hoot:'hushling murkowl duskwarden',
 screech:'skybeak thunderveil',chirp:'sprig pipsprout zapbean capling blank',bleat:'lullamb nodwool reverram',low:'thrummox mossback nadirax',bugle:'solstag',seal:'signet',
 croak:'fibbit mirajack cinderbun shellby',wings:'zipwing swornet tithewing',moth:'voltmoth moonmoth',whale:'noodlefin brinefin tidehollow',bubble:'drip lumenip clawrora helioclast',
 cat:'vesperling furtivore ambushade glimpsel backlink',hiss:'umbralisk',yawn:'mawkin gulfmaw lacuna absentee',ghost:'shivlet rimewraith hoarmourn droopkin',
 stone:'geodrake cairnold mimmock fauxlith tallywall haplet hazardillo cataclodon',wood:'elderbramble whittlin kinpost totemarch barrowroot',clock:'tocklet mainspring decimite mantissa',glass:'gloamgem prismit candorel meridawn',
 flame:'cindergourd wickle gutterglim',quill:'scrivlet marginalia quirelet vellumane grimoryx',spore:'puffgill myconarch',heart:'lubdub cardiarch'
}).flatMap(([k,l])=>l.split(' ').map(id=>[id,k])));
const cryThroat=(id,sp)=>{const f=(sp.feat||[]).join(' '),has=r=>r.test(f);return CRY_THROAT[id]||(has(/disc|tufts/)?'hoot':has(/beak/)?'screech':has(/fleece|ramhorns/)?'bleat':has(/moth/)?'moth':has(/wings/)?'wings':has(/fishtail|fins/)?'whale':has(/clock|cogs/)?'clock':has(/prism|crystals/)?'glass':has(/masonry|cairn|dapple/)?'stone':has(/woodgrain|roots/)?'wood':has(/flame|lantern/)?'flame':has(/heart/)?'heart':has(/antlers/)?'bugle':has(/horn/)?'low':sp.s===3?'bark':sp.s===2?'cat':'mew')};
function cryRoot(id){for(let n=0;n<4;n++){const p=Object.keys(SP).find(k=>SP[k].evo===id);if(!p)break;id=p}return id}
const cryMemo={};
/* {v: school, throat, size: of its mouth, st: stage, notes:[{t,d,f:[hz,hz,hz],m and m2: the mouth [F1,F2] at each end,c: consonants,on:'tap'|'hiss'|'hum'|'trill'|''}], len} */
function cryOf(id){if(cryMemo[id])return cryMemo[id];const sp=SP[id],v=CRY_VOICE[sp.sc],throat=cryThroat(id,sp),th=THROAT[throat],own=crySeed(id),kin=crySeed('kin'+cryRoot(id));
  const st=Math.max(1,Math.min(3,sp.s||1)),size=[1.38,1.1,.86][st-1]*(.93+own()*.14);
  if(sp.legend){const lo=id==='jaxen',b=lo?196:262,m=lo?CRY_VOWEL.u:CRY_VOWEL.o;
    return cryMemo[id]={id,sc:sp.sc,v:Object.assign({},v,{vib:[4.6,26],echo:[.31,.4],jumpy:0,rough:lo?.16:0,buzz:lo?.5:.15}),throat,st:3,bend:1,howl:1,size:lo?.8:1,len:2.5,notes:[{t:0,d:.42,f:[b*.8,b,b*1.06],m,m2:m,c:'h',on:''},{t:.36,d:2.1,f:[b,b*(lo?1.41:1.5),b*(lo?.84:1.12)],m,m2:lo?CRY_VOWEL.o:CRY_VOWEL.u,c:'',on:''}]}}
  const syl=(sp.n.toLowerCase().replace(/([^aeiouy])e$/,'$1').match(/[^aeiouy]*[aeiouy]+/g)||['a']).slice(0,4);
  if(syl.length===1)syl.push(syl[0].match(/[aeiouy]+$/)[0]);/* a one-syllable name gets a little tail, or it would be over before you heard it */
  const tune=Array.from({length:4},()=>(kin()*2-1)*7*v.jump),turn=kin()<.5?-1:1,base=[540,360,240][st-1]*Math.pow(2,(kin()*8-4+own()*3-1.5)/12);
  let t=0;const notes=syl.map((s,i)=>{const on=s.replace(/[aeiouy].*/,''),vo=s.slice(on.length),last=i===syl.length-1;
    let semi=i?tune[i]:tune[0]*.4;if(v.step)semi=Math.round(semi);
    const d=(.1+.035*vo.length+own()*.07+(last?.09:0))*v.len*(th.len||1)*[.92,1.12,1.5][st-1],f=base*Math.pow(2,semi/12),b=v.bend*(.6+own()*.6)*turn*(last?1:.4);
    const n={t,d,f:[f,f*Math.pow(2,b*(.35+own()*.3)/12),f*Math.pow(2,b/12)],m:CRY_VOWEL[vo[0]],m2:CRY_VOWEL[vo[vo.length-1]],c:on,on:/^[szfvhx]|sh|ch/.test(on)?'hiss':/[bcdgkpqt]/.test(on)?'tap':/r/.test(on)?'trill':/[mn]/.test(on)?'hum':''};
    t+=d*(th.join>.6?.84:.95)+(n.on==='tap'?.018:0);return n});
  const e=notes[notes.length-1];return cryMemo[id]={id,sc:sp.sc,v,throat,st,bend:turn*.15+.85+own()*.3,size,notes,len:e.t+e.d}}

/* Each cry is made once, evened out (phones barely play anything under about 350 Hz, so that part doesn't count towards how loud
   it is), and kept as a short recording; the last few stay in memory. */
const CRY_RATE=32000,CRY_VOL=.08,CRY_KEEP=24,cryTape=new Map();
function cryLevel(d){const k=1-Math.exp(-2*Math.PI*350/CRY_RATE),w=CRY_RATE/10|0;let lp=0,sum=0,best=0,pk=0;const q=new Float32Array(w);
  for(let i=0;i<d.length;i++){const x=d[i];lp+=(x-lp)*k;const h=(x-lp)*(x-lp);sum+=h-q[i%w];q[i%w]=h;if(sum>best)best=sum;if(Math.abs(x)>pk)pk=Math.abs(x)}
  return Math.min(1/Math.max(1e-4,Math.sqrt(best/w)),5/Math.max(1e-4,pk))}
function cryBuffer(a,id,how=''){const key=id+how;let b=cryTape.get(key);if(b){cryTape.delete(key);cryTape.set(key,b);return b}
  const w=cryTake(cryOf(id),how,CRY_RATE),g=cryLevel(w[0]);b=a.createBuffer(2,w[0].length,CRY_RATE);w.forEach((d,k)=>{for(let i=0;i<d.length;i++)d[i]*=g;b.getChannelData(k).set(d)});
  cryTape.set(key,b);if(cryTape.size>CRY_KEEP)cryTape.delete(cryTape.keys().next().value);return b}
let cryNow=null,cryAt=0;
/* el: the creature on screen, if it is there to be seen; it moves with its own voice. Returns how long the cry lasts, in seconds, or 0 if nothing plays. */
function playCry(id,how='',el){if(!S||!S.sound||!SP[id])return 0;const a=ac();if(!a)return 0;cryAt=Date.now();
  try{const b=cryBuffer(a,id,how);if(cryNow)cryNow.gain.setTargetAtTime(0,a.currentTime,.02);
    const s=a.createBufferSource(),m=a.createGain();m.gain.value=CRY_VOL*(how==='low'?.6:how==='bold'?1.15:1);s.buffer=b;s.connect(m);m.connect(sfxBus);cryNow=m;s.onended=()=>{m.disconnect();if(cryNow===m)cryNow=null};s.start();if(el)cryMove(el,b);return b.duration}catch(e){return 0}}
/* The louder the cry, the taller the creature, with rings of sound going out as it opens up. */
function cryMove(el,b){const g=el.querySelector('svg');if(!g||!g.animate||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  const d=b.getChannelData(0),step=CRY_RATE*.05|0,lv=[];for(let i=0;i<d.length;i+=step){let m=0;for(let k=i;k<Math.min(d.length,i+step);k+=4)m=Math.max(m,Math.abs(d[k]));lv.push(m)}
  const top=Math.max(...lv)||1;let was=0,hot=0;const ks=lv.map((x,i)=>{x/=top;was+=(x-was)*(x>was?.8:.35);return {scale:i&&i<lv.length-1?`${(1-was*.035).toFixed(3)} ${(1+was*.085).toFixed(3)}`:'1 1'}});
  g.style.transformOrigin='50% 92%';g.animate(ks,{duration:lv.length*50});
  if(getComputedStyle(el).position==='static')el.style.position='relative';
  lv.forEach((x,i)=>{x/=top;if(x>.45&&i-hot>=(hot?5:0)&&i<40){hot=i||1;const o=document.createElement('i');o.className='cryr';o.style.animationDelay=i*50+'ms';el.append(o);setTimeout(()=>o.remove(),i*50+950)}})}
/* Get cries ready while nothing else is going on: crySoon('smolt','drip:faint'). */
let cryQ=[],cryBusy=0;
function crySoon(...l){if(!S||!S.sound||!AC)return;cryQ=l.slice(0,10);if(cryBusy)return;cryBusy=1;
  const rest=f=>window.requestIdleCallback?requestIdleCallback(f,{timeout:1500}):setTimeout(f,200);
  const go=()=>{const k=cryQ.shift();if(!k||!AC){cryBusy=0;return}const [id,how='']=k.split(':');try{if(SP[id])cryBuffer(AC,id,how)}catch(e){}rest(go)};rest(go)}
/* Petting: it answers, but not to every tap of a fast finger. */
function petCry(c,el){if(Date.now()-cryAt<1600)SFX.pet();else playCry(c.sp,moodOf(c).k==='sad'?'low':'glad',el)}
/* A small "hear it" button for a species; the click is handled here, wherever the button is. */
const cryBtn=id=>`<button class="btn sm ghost cryb" data-cry="${id}" aria-label="Hear ${esc(SP[id].n)}'s cry">${ICON.snd}</button>`;
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-cry]');if(!b)return;ac();if(!S.sound){toast('Sound is off. Turn it on in Settings.');return}const box=b.closest('.sheet,.box');playCry(b.dataset.cry,'',box&&box.querySelector('.big-sprite'))});
