/* ============ play: Rune fold (match and merge) ============ */
/* A 5x5 board of rune stones. Tap a stone that touches a twin (same rune, up, down, left or right):
   the whole connected group folds into the tapped stone as the next rune up. The rest fall, new
   plain runes drop in from the top. Six runes; a group of the sixth (the eye) seals and clears.
   Marks per fold = group size x 2^(rune-1); a seal pays 64 a stone. A board with no twins resettles.
   New stones: 42% stroke, 35% fork, 23% hearth, so groups stay small and climbing matters.
   Par: a Node sim of this board (greedy play, 30 taps, about one a second) scores ~356 median,
   ~416 at p90; random taps ~336; the sixth rune is reached most rounds. Par 360. */
(function(){
const N=5,MAX=6,
 COL=['','#7d86a3','#4f6fb8','#4b348d','#8a3fa0','#b9770e','#d9a521'],
 NAME=['','stroke','fork','hearth','ward','compass','eye'],
 GLYPH=['',
  '<path d="M20 9V31"/>',
  '<path d="M12 10L20 30L28 10"/>',
  '<path d="M20 9L31 29H9Z"/>',
  '<path d="M20 7L32 20L20 33L8 20Z M20 7V33"/>',
  '<circle cx="20" cy="20" r="11"/><path d="M20 6V34M6 20H34"/>',
  '<path d="M5 20Q20 5 35 20Q20 35 5 20Z"/><circle cx="20" cy="20" r="4.5" fill="currentColor"/>'];

function css(){if(document.getElementById('mm-style'))return;const s=document.createElement('style');s.id='mm-style';
 s.textContent=`.mm-board{position:absolute;inset:2.5%}
.mm-cell{position:absolute;width:20%;height:20%;padding:0;border:0;background:none;cursor:pointer;transition:left .15s ease-out,top .2s ease-in,opacity .15s,transform .15s;-webkit-tap-highlight-color:transparent;touch-action:none}
.mm-cell>i{position:absolute;inset:5%;border-radius:24%;display:grid;place-items:center;color:#fff;box-shadow:inset 0 -4px 0 rgba(0,0,0,.22),0 2px 6px -2px rgba(0,0,0,.35)}
.mm-cell svg{width:62%;height:62%;fill:none;stroke:currentColor;stroke-width:3.2;stroke-linecap:round;stroke-linejoin:round}
.mm-cell b{position:absolute;bottom:7%;left:0;right:0;display:flex;justify-content:center;gap:3px}
.mm-cell b s{width:4px;height:4px;border-radius:50%;background:rgba(255,255,255,.75)}
.mm-cell.mm-up>i{animation:mmup .28s ease-out}
.mm-cell.mm-no>i{animation:mmno .26s}
.mm-cell.mm-hint>i{animation:mmhint 1s ease-in-out infinite}
.mm-pts{position:absolute;pointer-events:none;font:700 15px/1 ui-monospace,monospace;color:var(--ink);transform:translate(-50%,-50%);animation:mmpts .7s ease-out forwards}
.mm-msg{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);padding:8px 14px;border-radius:12px;background:var(--panel);border:1px solid var(--line);font-size:14px;pointer-events:none;animation:mmpts 1.1s ease-out forwards}
@keyframes mmup{0%{transform:scale(.7)}60%{transform:scale(1.14)}100%{transform:scale(1)}}
@keyframes mmno{25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
@keyframes mmhint{50%{transform:scale(.9);filter:brightness(1.25)}}
@keyframes mmpts{0%{opacity:0;margin-top:6px}20%{opacity:1}100%{opacity:0;margin-top:-26px}}`;
 document.head.appendChild(s)}

function roll(){const r=Math.random();return r<.42?1:r<.77?2:3}
function face(t){return `<i style="background:${COL[t]}"><svg viewBox="0 0 40 40" aria-hidden="true">${GLYPH[t]}</svg><b>${'<s></s>'.repeat(t)}</b></i>`}
/* rune notes: a pentatonic climb, so a bigger rune sounds higher */
const NOTE=[0,392,440,523,587,659,784];
function fold(t){tone(NOTE[t],.12,'triangle',.06);tone(NOTE[t]*1.5,.16,'sine',.045,.06)}
function seal(){[784,988,1175,1568].forEach((f,i)=>tone(f,.22,'triangle',.06,i*.07))}
function dud(){tone(180,.1,'square',.03,0,.8)}

playRegister({id:'match-merge',n:'Rune fold',unit:'marks',par:360,sec:30,
 line:'The Inkfell scribes say a rune is half a word until it meets its twin. Fold the twins together and the stone remembers a longer word.',
 how:'Tap a rune touching its twin. The group folds into a higher rune where you tapped. Bigger groups and higher runes earn more marks.',
 run(ctx){css();const area=ctx.area,bd=document.createElement('div');bd.className='mm-board';area.appendChild(bd);
  let score=0,busy=false,uid=0,last=Date.now(),hinted=[];
  const B=[],EL={};   // B[i] = {id,t}; EL[id] = the stone's element
  const pos=(el,i)=>{el.style.left=(i%N)*20+'%';el.style.top=(i/N|0)*20+'%'};
  function paint(el,t){el.innerHTML=face(t);el.setAttribute('aria-label',NAME[t]+' rune, rank '+t)}
  function make(t,i,fromRow){const s={id:++uid,t},el=document.createElement('button');el.className='mm-cell';el.dataset.id=s.id;paint(el,t);
   EL[s.id]=el;bd.appendChild(el);
   if(fromRow!=null){el.style.left=(i%N)*20+'%';el.style.top=fromRow*20+'%';el.getBoundingClientRect()}
   pos(el,i);return s}
  function group(i){const t=B[i].t,seen=new Set([i]),q=[i];while(q.length){const k=q.pop(),r=k/N|0,c=k%N;
    for(const [dr,dc] of [[1,0],[-1,0],[0,1],[0,-1]]){const rr=r+dr,cc=c+dc;if(rr<0||cc<0||rr>=N||cc>=N)continue;const j=rr*N+cc;if(!seen.has(j)&&B[j]&&B[j].t===t){seen.add(j);q.push(j)}}}
   return [...seen]}
  function anyMove(){for(let i=0;i<N*N;i++){const r=i/N|0,c=i%N;if(c<N-1&&B[i].t===B[i+1].t)return i;if(r<N-1&&B[i].t===B[i+N].t)return i}return -1}
  function resettle(){do{B.forEach(s=>s.t=roll())}while(anyMove()<0);B.forEach(s=>{paint(EL[s.id],s.t);EL[s.id].classList.add('mm-up');setTimeout(()=>EL[s.id]&&EL[s.id].classList.remove('mm-up'),300)})}
  function note(txt,i){const d=document.createElement('div');if(i==null){d.className='mm-msg';d.textContent=txt}
   else{d.className='mm-pts';d.textContent=txt;d.style.left=(2.5+((i%N)+.5)*19)+'%';d.style.top=(2.5+((i/N|0)+.5)*19)+'%'}
   area.appendChild(d);setTimeout(()=>d.remove(),1100)}
  function unhint(){hinted.forEach(id=>EL[id]&&EL[id].classList.remove('mm-hint'));hinted=[]}
  /* drop survivors down each column, then fill the gaps from above */
  function gravity(){for(let c=0;c<N;c++){const col=[];for(let r=N-1;r>=0;r--){const s=B[r*N+c];if(s)col.push(s)}
    let fresh=0;for(let r=N-1,k=0;r>=0;r--,k++){const i=r*N+c;if(col[k]){B[i]=col[k];pos(EL[col[k].id],i)}else{fresh++;B[i]=make(roll(),i,-fresh)}}}}
  function tap(i){if(busy||ctx.over()||!B[i])return;last=Date.now();unhint();
   const s=B[i],g=group(i),el=EL[s.id];
   if(g.length<2){el.classList.remove('mm-no');el.getBoundingClientRect();el.classList.add('mm-no');dud();return}
   busy=true;const t=s.t,sealing=t>=MAX,pts=sealing?g.length*64:g.length*2**(t-1);
   score+=pts;ctx.score(score);note('+'+pts,i);
   g.forEach(j=>{if(j===i&&!sealing)return;const o=B[j],oe=EL[o.id];B[j]=null;delete EL[o.id];
    pos(oe,i);oe.style.opacity=0;oe.style.transform='scale(.6)';setTimeout(()=>oe.remove(),170)});
   if(sealing){seal();note('Sealed!')}
   else{s.t=t+1;fold(s.t);setTimeout(()=>{paint(el,s.t);el.classList.remove('mm-up');el.getBoundingClientRect();el.classList.add('mm-up')},120)}
   setTimeout(()=>{if(ctx.over())return;gravity();
    setTimeout(()=>{busy=false;if(anyMove()<0&&!ctx.over()){note('The stones resettle');resettle()}},210)},150)}
  /* touch-first: act on pointerdown; keyboard Enter/Space arrive as a click with detail 0 */
  const hit=e=>{const b=e.target.closest('.mm-cell');if(!b)return -1;const id=+b.dataset.id;return B.findIndex(s=>s&&s.id===id)};
  bd.addEventListener('pointerdown',e=>{e.preventDefault();const i=hit(e);if(i>=0)tap(i)});
  bd.addEventListener('click',e=>{if(e.detail===0){const i=hit(e);if(i>=0)tap(i)}});
  for(let i=0;i<N*N;i++)B.push(make(roll(),i));
  if(anyMove()<0)resettle();
  /* idle for 4s: pulse one group that can fold, for anyone still learning the rules */
  ctx.every(()=>{if(busy||hinted.length||Date.now()-last<4000)return;const i=anyMove();if(i<0)return;hinted=group(i).map(j=>B[j].id);hinted.forEach(id=>EL[id].classList.add('mm-hint'))},500);
  ctx.countdown(30)}});
})();
