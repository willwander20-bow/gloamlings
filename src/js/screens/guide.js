/* ============ GUIDE ============ */
function renderGuide(m){
  const seen=Object.keys(S.seen).length;
  m.innerHTML=`<div class="sectionh"><h2>Field guide</h2><span class="row" style="gap:8px"><button class="btn sm" id="tcG">School web</button><span class="muted mono">${seen}/${ORDER.length} recorded</span></span></div>
   <div class="grid" id="gg">${ORDER.map(id=>{const sp=SP[id],s=S.seen[id],o=S.owned[id];return `<button class="cc ${s?'':'unk'} ${sp.legend?'legend':''}" data-g="${id}" ${s?'':'disabled'}><div class="sp">${draw(id,'ok')}</div><div class="nm">${s?sp.n:'???'}${sp.legend?' ★':''}</div><div class="row" style="gap:6px">${s?scTag(sp.sc):''}<span class="mt">${o?'Befriended':s?'Seen':'Unknown'}</span></div></button>`}).join('')}</div>
   <div class="sectionh" style="margin-top:22px"><h2>Medals</h2><span class="muted mono">${Object.keys(S.medals).length}/${MEDALS.length}</span></div>
   <div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(230px,1fr))">${MEDALS.map(x=>`<div class="medal ${S.medals[x.id]?'got':''}"><span class="m">${x.i}</span><span><b>${x.n}</b><div class="muted" style="font-size:12.5px">${x.d}</div></span></div>`).join('')}</div>
   <div class="sectionh" style="margin-top:22px"><h2>Ledger</h2></div>
   <div class="card pad mono" style="font-size:13px;display:grid;gap:4px"><div>Battles won: ${S.stats.wins}</div><div>Meals served: ${S.stats.fed}</div><div>Wisps chased: ${S.stats.plays} sessions</div><div>Evolutions: ${S.stats.evolves}</div></div>
   <div class="sectionh" style="margin-top:22px"><h2>Move your save</h2></div>
   <p class="muted" style="margin:-4px 0 8px;font-size:13px">Copy your save as a code, then paste it on another device to carry on there.</p>
   <div class="row" style="gap:8px"><button class="btn sm" id="expSave">Export save</button><button class="btn sm" id="impSave">Import save</button></div>
   <div style="margin-top:18px"><button class="btn sm ghost" id="reset">Start over</button></div>`;
  $('#expSave').onclick=exportSave;$('#impSave').onclick=importSave;
  $('#tcG').onclick=()=>showSchools();$('#gg').onclick=e=>{const b=e.target.closest('[data-g]');if(!b)return;const sp=SP[b.dataset.g];openSheetSimple(`<div class="big-sprite" style="width:min(50%,200px)">${draw(b.dataset.g,'ok')}</div><h3 class="center">${sp.n}</h3><div class="center" style="margin:6px 0">${scTag(sp.sc)} <span class="muted" style="font-size:12.5px">${TNAME[sp.t]}-touched${sp.rar?' · '+sp.rar:''}</span></div><p class="center muted">${sp.lore}</p>${sp.legend?'<p class="center" style="font-size:13px;color:#e8c36a"><b>Legendary.</b> Does not evolve. Coax Charms do not work on it.</p>':''}<p class="center muted" style="font-size:13px">${sp.evo?'Evolves into '+(S.seen[sp.evo]?SP[sp.evo].n:'something you haven’t met')+'.':'Final form.'}</p>`)};
  $('#reset').onclick=function(){if(this.dataset.s){try{localStorage.removeItem(KEY)}catch(e){}S=fresh();save();location.reload()}else{this.dataset.s=1;this.textContent='Tap again. This erases everything.';this.classList.remove('ghost')}}}
