/* ============ onboarding ============ */
function onboard(){
  const el=document.createElement('div');el.className='ov';el.id='ob';$('#layer').appendChild(el);
  el.innerHTML=`<div class="in center"><div style="width:96px;margin:0 auto">${draw('silas','ok')}</div><h2>Gloamlings</h2><p style="margin:0">${silasLine('first')}</p><div class="row" style="justify-content:center;gap:6px;margin-top:6px">${[['ember','smolt'],['moss','sprig'],['tide','drip']].map(([t,s])=>`<button class="egg" data-egg="${s}" aria-label="${SC[SP[s].sc].n} egg">${eggArt(t)}<div class="mono muted" style="font-size:12px">${SC[SP[s].sc].n}</div></button>`).join('')}</div><p class="muted" style="font-size:13px;margin:0">Ancestral is strong against Hollow, Hollow against Wild, Wild against Ancestral. There are eleven schools in all; the School web in the Guide has the rest.</p></div>`;
  el.onclick=e=>{const b=e.target.closest('[data-egg]');if(b){ac();SFX.tap();hatch(el,b.dataset.egg)}}}
function hatch(el,sp){const t=SP[sp].t;let taps=0;
  el.innerHTML=`<div class="in center"><h3>Keep it warm</h3><p class="muted" style="margin:0">Tap the egg. Gently. It can tell.</p><button class="egg" id="eg" style="width:190px;margin:0 auto" aria-label="Tap the egg">${eggArt(t)}</button><div class="mono muted" id="ec">0 / 6</div></div>`;
  const eg=$('#eg',el);eg.onclick=async()=>{taps++;$('#ec',el).textContent=taps+' / 6';fx(eg,'wob');SFX.tap();tone(300+taps*60,.12,'triangle',.06);
    if(taps>=6){eg.onclick=null;eg.innerHTML=eggArt(t,true);await sleep(500);SFX.hatch();eg.classList.add('flash');await sleep(700);
      el.innerHTML=`<div class="in center"><div class="big-sprite">${draw(sp,'happy')}</div><h3>It's a ${SP[sp].n}.</h3><p class="muted" style="margin:0">${SP[sp].lore}</p><input class="txt" id="nin" maxlength="14" value="${SP[sp].n}" aria-label="Give it a name"><button class="btn pri" id="go">Begin</button></div>`;
      $('#nin',el).select();const go=()=>{const nm=$('#nin',el).value.trim().slice(0,14)||SP[sp].n;const c=newCreature(sp,1,{name:nm,bond:10});S.crea=[c];S.active=c.id;S.party=[c.id];S.stats.hatched=1;S.onboard=true;S.last=Date.now();S.day=todayKey();S.silasNote='';save();el.remove();checkMedals();start()};$('#go',el).onclick=go;$('#nin',el).onkeydown=e=>{if(e.key==='Enter')go()}}}}
function todayKey(){const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
