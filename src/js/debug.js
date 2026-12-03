/* ============ debug ============ */
/* Test helpers for the browser console, not reachable from the game UI.
   debugHatch('nought',40) adds a creature to the Den as if hatched, marks it seen and owned, and saves. */
function debugHatch(sp,lv=1){if(!SP[sp])return 'no such species: '+sp;if(S.crea.length>=24)return 'Den is full';const c=newCreature(sp,lv);S.crea.push(c);S.seen[sp]=1;S.owned[sp]=1;save();if(typeof view!=='undefined'&&view)route(view);return c.id}
/* debugPortraits(48) opens a gallery of boss portraits from seeds 'boss-0'...; tap it to close. debugPortraits(48,'x') uses seeds 'x-0'... */
function debugPortraits(n=48,pre='boss'){ptCSS();const sc=SC_ORDER,el=document.createElement('div');el.id='ptGallery';el.style.cssText='position:fixed;inset:0;z-index:99;overflow:auto;background:var(--bg);padding:12px;display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:12px;align-content:start';
  el.innerHTML=Array.from({length:n},(_,i)=>portraitCard({seed:pre+'-'+i,school:sc[i%sc.length],n:pre+'-'+i,rank:i%4?'Sub-boss':'Boss',title:SC[sc[i%sc.length]].n})).join('');el.onclick=()=>el.remove();document.body.appendChild(el);return n+' portraits'}
