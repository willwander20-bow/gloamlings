/* ============ audio ============ */
let AC=null,musicT=null;
function ac(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state==='suspended')AC.resume();return AC}
function tone(f,d=.12,type='sine',v=.07,t0=0,slide=0){if(!S||!S.sound)return;const a=ac();if(!a)return;const t=a.currentTime+t0,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f*slide),t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(a.destination);o.start(t);o.stop(t+d+.02)}
const SFX={
  tap:()=>tone(520,.07,'triangle',.05),
  pet:()=>{tone(660,.1,'sine',.06);tone(880,.12,'sine',.05,.07)},
  eat:()=>{tone(300,.07,'square',.04);tone(380,.07,'square',.04,.09);tone(460,.09,'square',.04,.18)},
  hit:()=>tone(220,.16,'sawtooth',.07,0,.4),
  big:()=>{tone(180,.2,'sawtooth',.09,0,.35);tone(520,.1,'square',.05,.05)},
  weak:()=>tone(300,.12,'triangle',.05,0,.8),
  miss:()=>tone(400,.18,'sine',.04,0,.5),
  buff:()=>{tone(440,.1,'triangle',.06);tone(660,.14,'triangle',.06,.09)},
  faint:()=>tone(330,.5,'triangle',.08,0,.3),
  win:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.2,'triangle',.07,i*.11)),
  lvl:()=>[392,523,659,784,1047].forEach((f,i)=>tone(f,.16,'square',.05,i*.08)),
  evo:()=>[262,330,392,523,659,784,1047,1319].forEach((f,i)=>tone(f,.28,'triangle',.07,i*.13)),
  coax:()=>{tone(500,.1,'sine',.06);tone(700,.1,'sine',.06,.1);tone(900,.14,'sine',.06,.2)},
  fail:()=>{tone(300,.15,'triangle',.06);tone(220,.25,'triangle',.06,.14)},
  buy:()=>{tone(880,.06,'square',.04);tone(1320,.1,'square',.04,.06)},
  hatch:()=>[392,494,587,784,988].forEach((f,i)=>tone(f,.2,'triangle',.07,i*.1)),
  wisp:()=>tone(900+Math.random()*300,.1,'sine',.06,0,1.3),
  gold:()=>{tone(1200,.1,'sine',.07);tone(1600,.14,'sine',.06,.07)}
};
function musicStep(){if(!S||!S.music||!S.sound){return}const sc=[0,2,4,7,9,12,14];const base=[196,220,247][Math.floor(Date.now()/20000)%3];const n=pick(sc);tone(base*Math.pow(2,n/12)*2,1.1,'sine',.028);if(Math.random()<.45)tone(base*Math.pow(2,pick(sc)/12)*4,.9,'triangle',.014,.35)}
function setMusic(){clearInterval(musicT);if(S.music&&S.sound){ac();musicT=setInterval(musicStep,1300)}}

