/* ============ play: Echo stones (memory sequence) ============ */
/* Four hearth stones glow in a sequence; repeat it. Each clean repeat adds one stone.
   A slip shows the right stone, drops the sequence by one (never below 3) and replays it.
   Score = stones repeated correctly before the clock runs out. Every stone has its own
   colour, rune and place, so the game plays fine with sound off; the tones are a bonus. */
(function(){
 const STONES=[
  {k:'ember',f:330,hue:'#e0773a',glow:'#ffb27a',rune:'M24 38 C14 32 16 22 24 10 C32 22 34 32 24 38 Z M24 30 V22'},
  {k:'moss', f:392,hue:'#4f9a5c',glow:'#a6e3a0',rune:'M24 10 V38 M14 18 L24 26 L34 18'},
  {k:'river',f:494,hue:'#3f7fc0',glow:'#9fd0ff',rune:'M12 18 Q18 12 24 18 T36 18 M12 30 Q18 24 24 30 T36 30'},
  {k:'bone', f:587,hue:'#9a7ac8',glow:'#e0cfff',rune:'M24 10 L36 24 L24 38 L12 24 Z M24 18 V30'}];
 function css(){if(document.getElementById('ms-style'))return;const s=document.createElement('style');s.id='ms-style';s.textContent=`
.ms-area{background:radial-gradient(circle at 50% 50%,#3a2418,#160f0c 72%);display:grid;grid-template-columns:1fr 1fr;gap:12px;padding:12px;box-sizing:border-box}
.ms-stone{position:relative;border:0;padding:0;border-radius:46% 54% 50% 50%/52% 46% 54% 48%;background:var(--h);opacity:.42;filter:saturate(.55);color:#fff;
 box-shadow:inset 0 -8px 0 rgba(0,0,0,.25);transition:opacity .12s,transform .12s,box-shadow .12s,filter .12s;touch-action:none;display:flex;align-items:center;justify-content:center}
.ms-stone:nth-child(2){border-radius:54% 46% 48% 52%/46% 54% 48% 54%}.ms-stone:nth-child(3){border-radius:50% 50% 46% 54%/54% 48% 52% 46%}.ms-stone:nth-child(4){border-radius:48% 52% 54% 46%/50% 52% 48% 50%}
.ms-stone svg{width:42%;height:42%;opacity:.55;fill:none;stroke:currentColor;stroke-width:3.2;stroke-linecap:round;stroke-linejoin:round}
.ms-stone.lit{opacity:1;filter:none;transform:scale(1.04);box-shadow:inset 0 -8px 0 rgba(0,0,0,.18),0 0 26px 6px var(--g)}
.ms-stone.lit svg{opacity:1}
.ms-stone.hint{opacity:1;filter:none;animation:ms-hint .3s ease-in-out 3 alternate}
@keyframes ms-hint{from{box-shadow:0 0 0 0 var(--g)}to{box-shadow:0 0 0 7px var(--g)}}
.ms-area.input .ms-stone{opacity:.7}
.ms-area.input .ms-stone.lit{opacity:1}
.ms-hearth{position:absolute;left:50%;top:50%;width:30%;aspect-ratio:1/1;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(circle,#2b1b12 55%,#160f0c);
 border:2px solid rgba(255,190,120,.35);display:flex;flex-direction:column;align-items:center;justify-content:center;pointer-events:none}
.ms-hearth .ms-sp{width:52%;height:52%}.ms-hearth .ms-sp svg{width:100%;height:100%}
.ms-lbl{font-weight:700;font-size:12.5px;color:#ffe2c2;letter-spacing:.02em;margin-top:-2px;white-space:nowrap}
.ms-len{font-size:11px;color:#d9b593;white-space:nowrap}
@media (prefers-reduced-motion:reduce){.ms-stone,.ms-stone.lit{transition:none;transform:none}.ms-stone.hint{animation:none;box-shadow:0 0 0 6px var(--g)}}`;document.head.appendChild(s)}

 playRegister({id:'memory-sequence',n:'Echo stones',unit:'remembered',par:28,sec:40,
  line:'Old dens keep four echo stones by the fire. Elders tap a rite into them and the young tap it back. The stones remember everything, which makes one of you.',
  how:'Watch the stones glow, then tap them in the same order. Each clean repeat adds one more.',
  run(ctx){css();const A=ctx.area;A.classList.add('ms-area');
   A.innerHTML=STONES.map((s,i)=>`<button class="ms-stone" data-i="${i}" aria-label="${s.k} stone" style="--h:${s.hue};--g:${s.glow}"><svg viewBox="0 0 48 48"><path d="${s.rune}"/></svg></button>`).join('')
    +`<div class="ms-hearth"><div class="ms-sp">${draw(ctx.c.sp,'ok')}</div><div class="ms-lbl" data-l>Watch</div><div class="ms-len" data-n></div></div>`;
   const B=[...A.querySelectorAll('.ms-stone')],L=A.querySelector('[data-l]'),N=A.querySelector('[data-n]');
   let seq=[],idx=0,mode='busy',score=0;
   const rnd=()=>{let r;do{r=Math.floor(Math.random()*4)}while(seq.length>1&&r===seq[seq.length-1]&&r===seq[seq.length-2]);return r};
   const label=t=>{L.textContent=t;N.textContent=seq.length+' stones'};
   function light(i,ms){const b=B[i];b.classList.add('lit');tone(STONES[i].f,Math.min(.45,ms/1000+.08),'triangle',.07);ctx.later(()=>b.classList.remove('lit'),ms)}
   function show(){mode='busy';A.classList.remove('input');label('Watch');
    const gap=Math.max(300,560-22*seq.length);
    seq.forEach((i,k)=>ctx.later(()=>light(i,Math.round(gap*.62)),350+k*gap));
    ctx.later(()=>{mode='input';idx=0;A.classList.add('input');label('Your turn')},350+seq.length*gap)}
   function tap(i){if(mode!=='input'||ctx.over())return;
    if(seq[idx]===i){light(i,180);idx++;score++;ctx.score(score);
     if(idx===seq.length){mode='busy';A.classList.remove('input');label('Remembered');ctx.later(()=>{seq.push(rnd());show()},480)}}
    else{mode='busy';A.classList.remove('input');ctx.sfx.fail();label('Not quite');
     const right=B[seq[idx]];right.classList.add('hint');A.classList.remove('shake');void A.offsetWidth;A.classList.add('shake');
     ctx.later(()=>{right.classList.remove('hint');seq.length=Math.max(3,seq.length-1);show()},1100)}}
   B.forEach((b,i)=>{b.addEventListener('pointerdown',e=>{e.preventDefault();tap(i)});
    b.addEventListener('click',e=>{if(e.detail===0)tap(i)})});   // keyboard (Enter/Space) only; taps use pointerdown
   for(let k=0;k<3;k++)seq.push(rnd());
   ctx.countdown(40);show()}});
})();
