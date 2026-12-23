/* ============ play: Wisp chase (the original game) ============ */
playRegister({id:'wisp-chase',n:'Wisp chase',unit:'caught',par:14,sec:12,
 line:'Wisps drift in from the marsh at dusk. Nobody knows what they are. Everybody chases them.',
 how:'Tap the wisps before they fade. Pale blue ones are worth three.',
 run(ctx){let score=0;const wa=ctx.area;wa.classList.add('wisparea');
  function spawn(){const gold=Math.random()<.14,w=document.createElement('button');w.className='wisp'+(gold?' gold':'');w.setAttribute('aria-label','Wisp');w.style.left=(10+Math.random()*80)+'%';w.style.top=(12+Math.random()*76)+'%';let hit=false;
   w.addEventListener('pointerdown',e=>{e.preventDefault();if(hit||ctx.over())return;hit=true;score+=gold?3:1;ctx.score(score);gold?ctx.sfx.gold():ctx.sfx.wisp();w.classList.add('pop');setTimeout(()=>w.remove(),250)});
   wa.appendChild(w);setTimeout(()=>{if(!hit)w.remove()},900)}
  ctx.every(spawn,520);ctx.countdown(12);spawn()}});
