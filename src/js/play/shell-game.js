/* ============ play: Toadstool shuffle (shell game) ============ */
/* The creature hides under one of three toadstool caps; the caps shuffle; tap the cap it's under.
   Each find makes the next shuffle longer and faster, and adds a fourth cap at 3 finds and a fifth
   at 7. A miss drops the pace back two steps. Score = creatures found before the clock runs out.
   Styles live here (injected once) so this game stays inside its own file. */
function shellCss(){if(document.getElementById('shell-css'))return;const s=document.createElement('style');s.id='shell-css';
 s.textContent=`.shellarea{background:radial-gradient(ellipse 90% 40% at 50% 84%,#3d6b4c 0,#2b4d3a 55%,rgba(0,0,0,0) 56%),linear-gradient(#24304a,#1a2a2a 70%);touch-action:manipulation}
.sh-msg{position:absolute;left:0;right:0;top:9%;text-align:center;font-weight:700;font-size:17px;color:#f2ead6;text-shadow:0 1px 2px rgba(0,0,0,.5);pointer-events:none}
.sh-cap,.sh-crit{position:absolute;transform:translate(-50%,-100%);transition-property:left,top,opacity;transition-timing-function:ease-in-out}
.sh-cap{border:0;padding:0;background:none;z-index:2;cursor:pointer;-webkit-tap-highlight-color:transparent;filter:drop-shadow(0 4px 3px rgba(0,0,0,.35))}
.sh-cap svg{display:block;width:100%;height:auto}
.sh-crit{z-index:1;opacity:0;pointer-events:none;transition-duration:.15s}
.sh-crit svg{display:block;width:100%;height:auto}
.shellarea.pick .sh-cap{animation:shbob 1.2s ease-in-out infinite}
.shellarea.pick .sh-cap:nth-child(odd){animation-delay:.3s}
.sh-cap.good{filter:drop-shadow(0 0 10px #7fe0a0) drop-shadow(0 0 3px #7fe0a0)}
.sh-cap.bad{filter:drop-shadow(0 0 10px #f08572) drop-shadow(0 0 3px #f08572)}
@keyframes shbob{50%{margin-top:-4px}}`;
 document.head.appendChild(s)}
function shellCapSvg(){return `<svg viewBox="0 0 100 82" aria-hidden="true"><path d="M5 78C5 30 24 4 50 4S95 30 95 78Q50 88 5 78Z" fill="#c0473a" stroke="#6e2219" stroke-width="3"/>
 <path d="M14 70Q50 79 86 70" fill="none" stroke="#e8c9a0" stroke-width="5" stroke-linecap="round" opacity=".75"/>
 <circle cx="34" cy="28" r="8" fill="#f6ead2"/><circle cx="62" cy="20" r="6" fill="#f6ead2"/><circle cx="72" cy="46" r="9" fill="#f6ead2"/><circle cx="26" cy="54" r="6" fill="#f6ead2"/><circle cx="48" cy="46" r="4.5" fill="#f6ead2"/></svg>`}

playRegister({id:'shell-game',n:'Toadstool shuffle',unit:'found',par:6,sec:40,
 line:'Chaos creatures hide under toadstools and swear the caps move on their own. They don’t. Mostly.',
 how:'Watch which cap it hides under, follow it through the shuffle, then tap that cap.',
 run(ctx){shellCss();const A=ctx.area,Y=80;A.classList.add('shellarea');
  A.innerHTML=`<div class="sh-msg" aria-live="polite">Get ready…</div><div class="sh-crit">${draw(ctx.c.sp,'happy')}</div>`;
  const msg=A.querySelector('.sh-msg'),crit=A.querySelector('.sh-crit');
  let found=0,lvl=0,n=0,caps=[],slot=[],hid=0,phase='wait';
  const X=i=>(i+.5)/n*100;
  function put(el,i,lift=0,ms=0){el.style.transitionDuration=ms+'ms';el.style.left=X(i)+'%';el.style.top=(Y-lift)+'%'}
  function build(k){caps.forEach(b=>b.remove());n=k;caps=[];slot=[];const w=Math.min(84/n,27);
   for(let i=0;i<n;i++){const b=document.createElement('button');b.className='sh-cap';b.style.width=w+'%';b.innerHTML=shellCapSvg();b.setAttribute('aria-label','Cap '+(i+1));
    b.addEventListener('pointerdown',e=>{e.preventDefault();pickCap(i)});b.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pickCap(i)}});
    A.insertBefore(b,crit);caps.push(b);slot.push(i);put(b,i)}
   crit.style.width=(w*.72)+'%'}
  function trial(){if(ctx.over())return;const k=lvl>=7?5:lvl>=3?4:3;if(k!==n)build(k);
   hid=Math.floor(Math.random()*n);phase='show';put(crit,slot[hid],1,0);crit.style.opacity=1;put(caps[hid],slot[hid],30,220);msg.textContent='It hides here.';ctx.sfx.pet();
   ctx.later(()=>{put(caps[hid],slot[hid],0,220)},700);
   ctx.later(()=>{crit.style.opacity=0;shuffle(Math.min(11,3+lvl),Math.max(190,460-lvl*32))},950)}
  function shuffle(k,d){msg.textContent='Watch…';let done=0;
   (function step(){if(done++>=k){phase='pick';A.classList.add('pick');msg.textContent='Which cap?';return}
    const a=Math.floor(Math.random()*n);let b=Math.floor(Math.random()*(n-1));if(b>=a)b++;
    const ca=slot.indexOf(a),cb=slot.indexOf(b),mid=(a+b)/2,arc=Math.abs(a-b)*5+6;
    put(caps[ca],mid,arc,d/2);put(caps[cb],mid,-arc*.4,d/2);ctx.sfx.tap();
    ctx.later(()=>{put(caps[ca],b,0,d/2);put(caps[cb],a,0,d/2)},d/2);
    slot[ca]=b;slot[cb]=a;ctx.later(step,d+40)})()}
  function pickCap(i){if(phase!=='pick'||ctx.over())return;phase='reveal';A.classList.remove('pick');const ok=i===hid;
   put(crit,slot[hid],1,0);crit.style.opacity=1;put(caps[hid],slot[hid],30,200);
   if(ok){found++;ctx.score(found);lvl++;caps[i].classList.add('good');msg.textContent=pick(['Found it!','There it is.','Sharp eyes.','Caught you.']);ctx.sfx.gold()}
   else{lvl=Math.max(0,lvl-2);caps[i].classList.add('bad');put(caps[i],slot[i],18,200);msg.textContent='Not that one.';ctx.sfx.miss()}
   ctx.later(()=>{caps.forEach((b,j)=>{b.classList.remove('good','bad');put(b,slot[j],0,200)})},850);
   ctx.later(()=>{crit.style.opacity=0},1000);ctx.later(trial,1150)}
  ctx.countdown(40);ctx.later(trial,500)}});
