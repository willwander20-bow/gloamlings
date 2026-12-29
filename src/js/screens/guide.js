/* ============ GUIDE (2.0 rebuild, C13) ============ */
/* A hub with sections (a scrolling chip row on phones), search, and school and region filters.
   Rules are always visible and read from the live systems. Specifics stay hidden until found:
   where a creature was met (S.guide.met), tastes (S.tastes, the food rework), its favourite game (S.play.loved),
   evolution requirements Silas has noticed (S.guide.evo, copied from c.ev.seen so they outlive the creature),
   Elders' tricks (S.guide.trait), people (keeperMet), and food and items from regions not opened yet (guideFood, guideItem).
   S.guide.read holds the pages that opened later and have been looked at; the others say New.
   S.guide is filled lazily (no save version bump), the same pattern as S.tastes.
   How to play pages: data/guide-pages.js. Other screens open one with guideQ(pageId) ("?" markers). */
const GUIDE_SECS=[['creatures','Creatures'],['howto','How to play'],['regions','Regions'],['story','Story'],['foods','Food and items'],['schools','Schools'],['moves','Moves'],['games','Games'],['medals','Medals']];
const GUIDE_FILTERS={creatures:['sc','rg'],schools:['sc'],regions:['sc'],foods:['rg'],moves:['sc']};
const GD={sec:'creatures',q:'',sc:'',rg:''};
const GEAR='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>';

/* ---- discovery book ---- */
function guideBook(){const g=S.guide&&typeof S.guide==='object'?S.guide:(S.guide={});if(!g.met||typeof g.met!=='object')g.met={};for(const k of ['evo','trait','read'])if(!g[k]||typeof g[k]!=='object')g[k]={};return g}
/* battle.js hook: every foe in a fight is recorded as met in that region */
function guideMet(foes,z){if(!S)return;const g=guideBook(),m=g.met;for(const f of foes||[]){const k=f&&f.tr&&Object.keys(TRAITS).find(t=>TRAITS[t].n===f.tr.n);if(k)g.trait[k]=1}
  if(!z||!z.id)return;for(const f of foes||[]){if(f&&SP[f.sp])(m[f.sp]=m[f.sp]||{})[z.id]=1}}
/* copy what Silas has noticed on each creature into the book, per species, so it stays known after it evolves */
function guideSync(){const ev=guideBook().evo;for(const c of S.crea||[]){if(!c||!SP[c.sp]||!SP[c.sp].evo)continue;evoReqs(c);const s=c.ev&&c.ev.seen||{};
  for(const k in s)if(s[k])(ev[c.sp]=ev[c.sp]||{})[k]=1}}

/* ---- "?" markers: any screen can drop guideQ(page) next to a meter or header ---- */
function guideQ(id,what){return `<button type="button" class="gq" data-gq="${id}" aria-label="How ${what||'this'} works">?</button>`}
const guideOpen=p=>!p.open||!!p.open();
/* Under the opening lines, each <h4> becomes a heading that opens on a tap, so a page reads as a short list first. The first one
   is open, and while searching so is any that holds the words. */
function guideFold(h){const [top,...rest]=h.split('<h4>'),q=GD.q.trim().toLowerCase();
  const it=rest.map(x=>{const i=x.indexOf('</h4>');return [x.slice(0,i),x.slice(i+5)]}),hit=it.map(x=>q&&x.join(' ').replace(/<[^>]+>/g,' ').toLowerCase().includes(q)),any=hit.some(Boolean);
  return top+it.map(([n,b],i)=>`<details class="gdet" ${(any?hit[i]:!i)?'open':''}><summary>${n}</summary>${b}</details>`).join('')}
function guideHelp(id){const p=GUIDE_PAGES.find(x=>x.id===id);if(!p||!guideOpen(p))return;if(p.open&&!guideBook().read[id]){guideBook().read[id]=1;save();if(view==='guide')guidePaint()}
  openSheetSimple(`<h3>${p.i} ${p.n}</h3><div class="gpage">${guideFold(p.body())}</div>`)}
if(typeof document!=='undefined')document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-gq],[data-gp]');if(!b)return;e.preventDefault();e.stopPropagation();if(b.dataset.gp)gPerson(b.dataset.gp);else guideHelp(b.dataset.gq)},true);

/* ---- what has been found so far ---- */
const guideItem=k=>ITEMS[k].gift?(S.inv[k]||0)>0||!!S[k]:!ITEMS[k].r||regionOpenById(ITEMS[k].r)||(S.inv[k]||0)>0;
const guideFood=k=>!FOOD[k].r||regionOpenById(FOOD[k].r)||(S.inv[k]||0)>0||gFans(k).length>0;
const guideGilded=()=>(S.inv.gilded||0)>0||Object.keys(S.gildedFor||{}).length>0;
/* a Warden (k -1) or sub-boss you have stood in front of */
const keeperMet=(z,k)=>bossBeaten(z,k)||!!(S.bossMet&&S.bossMet[bossChar(z,k).n]);

function guideCSS(){if(typeof document==='undefined'||document.getElementById('gcss'))return;const s=document.createElement('style');s.id='gcss';s.textContent=`
.gq{position:relative;display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;min-height:0;padding:0;margin-left:6px;border-radius:50%;border:1px solid var(--line);background:var(--panel2);color:var(--muted);font:700 12px/1 var(--f-body);vertical-align:middle;cursor:pointer}
.gq::after{content:"";position:absolute;inset:-13px}/* the mark is small, the place to tap is not */
.gq:hover{color:var(--ink);border-color:var(--accent)}
.ghead{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:6px 0 10px}.ghead h2{font-size:22px}
.gchips{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;margin:0 -16px 10px;padding:2px 16px 4px;scroll-snap-type:x proximity}.gchips::-webkit-scrollbar{display:none}
.gchips .chip{flex:none;cursor:pointer;scroll-snap-align:start;font-size:13.5px;color:var(--muted)}
.gchips .chip.on{background:var(--accent-soft);border-color:var(--accent);color:var(--ink)}
.gbar{display:flex;gap:8px;margin-bottom:12px;flex-wrap:wrap}.gbar input.txt{flex:1 1 160px;padding:9px 12px;min-width:0}
.gbar select{font:inherit;font-size:13.5px;font-weight:600;padding:8px 10px;border-radius:12px;border:1px solid var(--line);background:var(--panel);color:var(--ink);flex:1 1 120px;min-width:0}
.gcount{font-size:12.5px;margin:-4px 0 10px}
.gcard{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:12px 14px;display:grid;gap:6px;text-align:left;width:100%;font:inherit;color:inherit}
button.gcard{cursor:pointer}button.gcard:hover{border-color:var(--accent)}
.glist{display:grid;gap:8px}.gsub{font-size:13px;color:var(--muted)}
.gh{font-weight:700;font-size:14px;color:var(--muted);margin:16px 2px 8px}
.gmv{display:grid;grid-template-columns:1fr auto;gap:2px 10px;padding:8px 2px;border-bottom:1px solid var(--line);font-size:13.5px}.gmv:last-child{border-bottom:0}
.gmv .s{grid-column:1/-1;font-size:12.5px;color:var(--muted)}
.gpage{font-size:14px;line-height:1.5}.gpage h4{margin:14px 0 4px;font-size:15px}.gpage ul{margin:4px 0 8px;padding-left:20px}.gpage li{margin:3px 0}.gpage p{margin:6px 0}
.gtbl{display:grid;gap:6px;margin:8px 0}.gtbl>div{display:grid;grid-template-columns:110px 1fr;gap:8px;align-items:center;font-size:13px}
.gsil svg{filter:brightness(0) opacity(.3)}
.gmeta{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;align-items:center;margin:6px 0}
.gsec{border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin:10px 0;font-size:13.5px;display:grid;gap:4px}.gsec>b{font-size:13.5px}
.gdet{border-top:1px solid var(--line)}.gdet summary{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:48px;font-weight:700;font-size:15px;cursor:pointer;list-style:none}.gdet summary::-webkit-details-marker{display:none}
.gdet summary::after{content:"";flex:none;width:8px;height:8px;margin:-4px 5px 0 0;border:solid var(--muted);border-width:0 2px 2px 0;transform:rotate(45deg)}.gdet[open] summary::after{transform:rotate(-135deg);margin-top:4px}.gdet[open]{padding-bottom:8px}
.gpage ol{margin:4px 0 8px;padding-left:22px}.gpage ol li{margin:10px 0}.gsee{white-space:nowrap}
.gmvs>.gdet:first-child{border-top:0}.gmvs summary .mono{margin-left:auto;font-weight:400;font-size:13px;color:var(--muted)}
.gnew{font-size:12px;font-weight:700;color:var(--accent);margin-left:auto}.gcard:disabled{opacity:.6}
.gwho{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:12px 8px}.gwho button{border:0;background:none;padding:0;font:inherit;color:inherit;text-align:center;cursor:pointer}.gwho button:disabled{cursor:default}
.gwho .pt{display:block;aspect-ratio:5/6;border-radius:10px;overflow:hidden}.gwho .pt svg{width:100%;height:100%;display:block}.gwho .no{display:grid;place-items:center;background:var(--panel2);border:1px dashed var(--line);color:var(--muted);font-size:24px}
.gwho .nm{display:block;font-weight:700;font-size:13px;line-height:1.25;margin-top:6px}.gwho .ds{display:block;font-size:12px;color:var(--muted)}
.gface{width:min(46%,170px);margin:0 auto 10px;aspect-ratio:5/6;border-radius:14px;overflow:hidden}.gface svg{width:100%;height:100%;display:block}
.gbtns{display:grid;gap:8px;margin-top:12px}
.gfoods{display:flex;flex-wrap:wrap;gap:6px}
.gempty{padding:18px 6px;text-align:center}
#meters .meter .gq{margin-left:4px}
`;document.head.appendChild(s)}
if(typeof document!=='undefined')guideCSS();

/* ---- hub ---- */
function renderGuide(m){guideCSS();guideSync();const fl=GUIDE_FILTERS[GD.sec]||[];
  const opt=(v,l,cur)=>`<option value="${v}" ${v===cur?'selected':''}>${esc(l)}</option>`;
  m.innerHTML=`<div class="ghead"><h2>Guide</h2></div>
   <div class="gchips" id="gtabs" role="tablist" aria-label="Guide sections">${GUIDE_SECS.map(([k,n])=>`<button class="chip ${GD.sec===k?'on':''}" role="tab" aria-selected="${GD.sec===k}" data-gs="${k}">${n}</button>`).join('')}</div>
   <div class="gbar"><input class="txt" id="gq" type="search" placeholder="Search the Guide" aria-label="Search the Guide" value="${esc(GD.q)}" autocomplete="off">
    ${fl.includes('sc')?`<select id="gsc" aria-label="School">${opt('','All schools',GD.sc)}${SC_ORDER.map(k=>opt(k,SC[k].n,GD.sc)).join('')}</select>`:''}
    ${fl.includes('rg')?`<select id="grg" aria-label="Region">${opt('','All regions',GD.rg)}${REGIONS.filter(r=>!r.locked).map(r=>opt(r.id,r.n,GD.rg)).join('')}</select>`:''}</div>
   <div id="gbody"></div>`;
  const on=$('#gtabs .on');if(on&&on.scrollIntoView)on.scrollIntoView({block:'nearest',inline:'center'});
  guidePaint();
  $('#gtabs').onclick=e=>{const b=e.target.closest('[data-gs]');if(!b||b.dataset.gs===GD.sec)return;GD.sec=b.dataset.gs;GD.q='';renderGuide(m)};
  $('#gq').oninput=e=>{GD.q=e.target.value;guidePaint()};
  if($('#gsc'))$('#gsc').onchange=e=>{GD.sc=e.target.value;guidePaint()};
  if($('#grg'))$('#grg').onchange=e=>{GD.rg=e.target.value;guidePaint()};
  $('#gbody').onclick=guideClick}
const GUIDE_PAINT={creatures:()=>gCreatures(),schools:()=>gSchools(),regions:()=>gRegions(),story:()=>gStory(),foods:()=>gFoods(),moves:()=>gMoves(),games:()=>gGames(),howto:()=>gHowto(),medals:()=>gMedals()};
/* what the search finds in the other sections: a button for each, on top of this section's own results */
function guideElse(){if(GD.q.trim().length<2)return '';const {sc,rg}=GD;GD.sc=GD.rg='';
  const out=GUIDE_SECS.filter(([k])=>k!==GD.sec).map(([k,n])=>[k,n,(GUIDE_PAINT[k]().match(/data-hit/g)||[]).length]).filter(x=>x[2]);GD.sc=sc;GD.rg=rg;
  return out.length?`<p class="muted gcount" style="margin:0 0 6px">Also found in</p><div class="gfoods" style="margin-bottom:14px">${out.map(([k,n,c])=>`<button class="btn sm" data-gx="sec:${k}">${n} (${c})</button>`).join('')}</div>`:''}
function guidePaint(){const b=$('#gbody');if(!b)return;b.innerHTML=guideElse()+GUIDE_PAINT[GD.sec]()}
function guideClick(e){const t=e.target.closest('[data-gx]');if(!t)return;const [k,id]=t.dataset.gx.split(':');
  ({sp:gSpecies,hint:gHint,web:showSchools,rg:gRegion,food:gFood,page:guideHelp,story:()=>storyIntro(),brood:()=>broodScene(),end:()=>closingScene(1),key:openKey,hounds:gHounds,sec:x=>{GD.sec=x;renderGuide($('#view'))}})[k](id)}
const gHit=(...s)=>{const q=GD.q.trim().toLowerCase();return !q||s.some(x=>String(x||'').toLowerCase().includes(q))};
const gEmpty=t=>`<p class="muted gempty">${t}</p>`;
const gRegionN=id=>(REGIONS.find(r=>r.id===id)||{n:id}).n;

/* ---- creatures ---- */
function gCreatures(){const met=guideBook().met,seen=ORDER.filter(id=>S.seen[id]).length,owned=ORDER.filter(id=>S.owned[id]).length;
  const filt=!!(GD.q.trim()||GD.sc||GD.rg);
  const ids=ORDER.filter(id=>{const sp=SP[id];if(!filt)return true;if(!S.seen[id])return false;
    return gHit(sp.n)&&(!GD.sc||sp.sc===GD.sc)&&(!GD.rg||(met[id]&&met[id][GD.rg]))});
  const card=id=>{const sp=SP[id],s=S.seen[id],o=S.owned[id],pv=prevoOf(id),hint=!s&&pv&&S.seen[pv];
    return `<button data-hit class="cc sm ${s?'':'unk'} ${s&&sp.legend?'legend':''}" ${s?`data-gx="sp:${id}"`:hint?`data-gx="hint:${id}"`:'disabled'}><div class="sp">${draw(id,'ok')}</div><div class="nm">${s?esc(sp.n):'???'}${s&&sp.legend?' '+ico('radiant'):''}</div><div class="mt">${s?scBadge(sp.sc,true)+' ':''}<span>${o?'Befriended':s?'Seen':hint?'Grows from '+esc(SP[pv].n):'Unknown'}</span></div></button>`};
  return `<p class="muted mono gcount">${seen} of ${ORDER.length} recorded, ${owned} befriended</p>`
   +(ids.length?`<div class="grid sm">${ids.map(card).join('')}</div>`:gEmpty(GD.rg?'Nothing recorded there yet. Creatures go in the book by region once you meet them in the wild.':'Nothing recorded matches that.'))}
function gHint(id){const pv=prevoOf(id);openSheetSimple(`<div class="big-sprite gsil" style="width:min(50%,200px)">${draw(id,'ok')}</div><h3 class="center">???</h3><p class="center muted">A later form of ${esc(SP[pv].n)}. I have a theory about what it looks like. I'm keeping it to myself.</p>`)}
/* evolution as far as Silas has worked it out: rows noticed on any creature of this species */
function gEvo(id){const sp=SP[id];
  if(sp.legend)return `<p class="center" style="font-size:13px;color:#e8c36a"><b>Legendary.</b> Does not evolve. ${houndCoax(id)?'Coax Charms do not work on it.':'It will not be coaxed until you hold more of the gate key.'}</p>`;
  if(!sp.evo)return '<div class="gsec"><b>Evolution</b><span class="muted">Final form.</span></div>';
  const k=guideBook().evo[id]||{},rows=[],L=sp.evoLv||MAX_LV,cd=evCond(sp);
  if(k.lv)rows.push('Level '+L);if(k.bond)rows.push('Bond '+(sp.evoBond||0));
  if(cd&&k.cond){const probe={sp:id,lv:0,bond:0,favKnown:false,ev:evNew()};rows.push(condRow(probe,cd,L,false,false)[0])}
  const all=rows.length===(cd?3:2),into=S.seen[sp.evo]?esc(SP[sp.evo].n):'something you haven’t met';
  return `<div class="gsec"><b>Evolution</b><span>Evolves into ${into}.</span>${rows.map(r=>`<span>○ ${esc(r)}</span>`).join('')}<span class="muted">${all?'':rows.length?'Silas has not worked out the rest yet.':S.owned[id]?'Too early to tell. Raise one and Silas takes notes.':'Befriend one and raise it to find out.'}</span></div>`}
/* ARCH in data/species.js, in words */
const GUIDE_BUILD={str:'Hits hard, with a little less Defence.',tank:'Hard to hurt, and slow.',bal:'Even all round.',spd:'Very fast, and hits well.',sneak:'Quick and sharp, and easily hurt.'};
const gMatch=k=>{const n=(i,j)=>SC_BEATS.filter(b=>b[i]===k).map(b=>SC[b[j]].n).join(', ');return `<b>Strong against</b> ${n(0,1)} · <b>Weak to</b> ${n(1,0)}`};
function gSpecies(id){const sp=SP[id],met=Object.keys(guideBook().met[id]||{}),fav=(playState().loved||{})[id]?PLAY[playFav(id)]:null;
  const lm=S.owned[id]?learnset(id).filter(x=>MV[x[1]]):null;
  openSheetSimple(`<div class="big-sprite" style="width:min(50%,200px)">${draw(id,'ok')}</div><h3 class="center">${esc(sp.n)}${cryBtn(id)}</h3>
   <div class="gmeta">${scTag(sp.sc)}<span class="muted" style="font-size:12.5px">${sp.rar||''}</span></div>
   <p class="center muted">${sp.lore||''}</p>
   <div class="gsec"><b>Where</b><span class="${met.length?'':'muted'}">${met.length?'Met in '+met.map(r=>esc(gRegionN(r))).join(', ')+'.':'Not recorded yet. Meet one in the wild and the region goes in the book.'}</span></div>
   <div class="gsec"><b>In a fight</b><span>${gMatch(sp.sc)}</span><span class="${S.owned[id]?'':'muted'}">${S.owned[id]?GUIDE_BUILD[sp.arch]:'Befriend one to learn its build.'}</span></div>
   <div class="gsec"><b>Tastes</b>${tasteNote(id)}</div>
   <div class="gsec"><b>Favourite game</b><span class="${fav?'':'muted'}">${fav?esc(fav.n)+(fav.ready?'.':' (coming soon; it plays Wisp chase until then).'):'Unknown. Play with one and watch for the moment it really enjoys itself.'}</span></div>
   ${gEvo(id)}
   <div class="gsec"><b>Moves it learns</b>${lm?lm.map(([lv,k])=>`<span><span class="mono muted">Lv ${lv}</span> ${esc(mvName(k,id))}</span>`).join(''):'<span class="muted">Befriend one to see.</span>'}</div>`)}

/* ---- schools ---- */
function gSchools(){const ks=SC_ORDER.filter(k=>(!GD.sc||k===GD.sc)&&gHit(SC[k].n,SC[k].d,SC[k].g));
  return `<button class="btn sm" data-gx="web:" style="margin-bottom:10px">Open the school web</button><p class="muted" style="font-size:13px;margin:0 0 10px">Strong hits do 1.5 times damage, resisted hits about two thirds. Neutral moves ignore schools.</p>
   <div class="glist">${ks.map(k=>{const s=SC[k];
    return `<button data-hit class="gcard" data-gx="web:${k}"><div class="row" style="gap:8px">${scTag(k)}<span class="gsub">${s.g}</span></div><div style="font-size:13.5px">${s.d}</div><div class="gsub">${gMatch(k)}</div></button>`}).join('')||gEmpty('No school matches that.')}</div>`}

/* ---- regions ---- */
function gRegionState(r){if(r.locked)return 'Sealed';if(S.cleared[r.id])return 'Cleared';
  if(regionOpen(r,S.cleared))return 'Open';const p=REGIONS.find(x=>x.ord===r.ord-1);return p?'Beat '+gRegionN(p.id)+' first':'Locked'}
function gRegions(){const rs=REGIONS.filter(r=>(!GD.sc||r.sc===GD.sc)&&gHit(r.n,r.d,r.sc&&SC[r.sc].n));
  return `<button class="btn sm" data-gx="page:regions" style="margin-bottom:10px">How regions and bosses work</button><div class="glist">${rs.map(r=>`<button data-hit class="gcard" data-gx="rg:${r.id}"><div class="row" style="justify-content:space-between;gap:8px"><b>${esc(r.n)}</b><span class="mono muted" style="font-size:12px">${r.locked?'Lv ???':'Lv '+r.lv[0]+'–'+r.lv[1]}</span></div><div class="row" style="gap:8px">${r.sc?scTag(r.sc):''}<span class="gsub">${gRegionState(r)}</span></div><div class="gsub">${esc(r.d)}</div></button>`).join('')||gEmpty('No region matches that.')}</div>`}
function gRegion(id){const r=REGIONS.find(x=>x.id===id);if(!r)return;const open=!r.locked&&(regionOpen(r,S.cleared)||S.cleared[r.id]);
  const met=guideBook().met,here=ORDER.filter(k=>met[k]&&met[k][id]),foods=marketOf(id);
  const n=bossSubCount(r),boss=r.locked?'':`<div class="gsec"><b>Bosses</b>${open?gWho(r):`<span class="muted">${n} sub-boss${n>1?'es':''} and a boss. Names once the region opens.</span>`}</div>`,kin=ORDER.filter(k=>SP[k].sc===r.sc&&!SP[k].legend);
  openSheetSimple(`<h3>${esc(r.n)}</h3><div class="row" style="gap:8px;margin-bottom:6px">${r.sc?scTag(r.sc):''}<span class="gsub">${gRegionState(r)}${r.locked?'':' · Lv '+r.lv[0]+'–'+r.lv[1]}</span></div><p class="muted" style="margin:4px 0 8px">${esc(r.d)}</p>
   ${r.locked?'':`<div class="gsec"><b>Borders</b><span>${r.nb.map(gRegionN).map(esc).join(', ')}</span></div>`}
   ${boss}
   ${SHOPS[id]&&open?`<div class="gsec"><b>Shop</b><span>${esc(SHOPS[id].n)} <span class="muted">· ${esc(SHOPS[id].by)}</span></span><span>${ITEMS[localItem(id)].i} ${ITEMS[localItem(id)].n}: ${ITEMS[localItem(id)].d}</span></div>`:''}
   ${foods.length&&open?`<div class="gsec"><b>Grown here</b><div class="gfoods">${foods.map(k=>`<span class="chip">${FOOD[k].i} ${esc(FOOD[k].n)}</span>`).join('')}</div></div>`:''}
   ${r.locked?'':`<div class="gsec"><b>Met here</b>${here.length?`<div class="gfoods">${here.map(k=>`<span class="chip">${esc(SP[k].n)}</span>`).join('')}</div>`:'<span class="muted">Nobody yet.</span>'}<span class="muted">${kin.filter(k=>S.seen[k]).length} of ${kin.length} ${esc(SC[r.sc].n)} kinds recorded, from anywhere.</span></div>`}`)}

/* ---- story and people ---- */
const gFace=(r,k)=>k==='shop'?(SHOPS[r.id].face?portrait({n:SHOPS[r.id].by,...SHOPS[r.id].face}):heronFace()):portrait(bossChar(r,k));
/* portraits of a region's Warden, sub-bosses and, with shop, its shopkeeper; anyone not met yet is a ? */
function gWho(r,shop){const ks=[...Array.from({length:bossSubCount(r)},(_,k)=>k),-1].concat(shop?['shop']:[]);
  return `<div class="gwho">${ks.map(k=>{const s=k==='shop',met=s||keeperMet(r,k),rank=s?'Shopkeeper':k<0?'Warden':'Sub-boss',n=s?SHOPS[r.id].by:bossChar(r,k).n;if(shop&&!gHit(met?n:'',met&&!s?bossChar(r,k).title:'',r.n))return '';
    return `<button ${shop?'data-hit':''} ${met?`data-gp="${r.id}:${k}"`:'disabled'}><span class="pt ${met?'':'no'}">${met?gFace(r,k):'?'}</span><span class="nm">${met?esc(n):'???'}</span><span class="ds">${rank}${!s&&bossBeaten(r,k)?', beaten':''}</span></button>`}).join('')}</div>`}
/* one person, from "regionId:k". What is said about them waits until you have beaten them. */
function gPerson(key){const [id,x]=key.split(':'),r=REGION[id];if(!r)return;
  if(x==='shop'){const s=SHOPS[id];openSheetSimple(`<div class="gface">${gFace(r,x)}</div><h3 class="center">${esc(s.by)}</h3><p class="center muted" style="margin:0">Keeps ${esc(s.n)} in ${esc(r.n)}</p>${s.say.map(l=>`<p class="center">${s.face?`“${esc(l)}”`:esc(l)}</p>`).join('')}`);return}
  const k=+x,c=bossChar(r,k),beat=bossBeaten(r,k),team=c.team.map(t=>t[0]);if(!keeperMet(r,k))return;
  const el=openSheet(`<div class="gface">${portrait(c)}</div><h3 class="center">${esc(c.n)}</h3><p class="center muted" style="margin:0">${esc(c.title)}</p><div class="gmeta">${scTag(r.sc)}<span class="muted" style="font-size:13px">${k<0?'Warden':'Sub-boss'}, ${esc(r.n)}</span></div>
   ${c.line?`<p class="center">“${esc(c.line)}”</p>`:''}
   <div class="gsec"><b>What I know</b><span class="${beat?'':'muted'}">${beat?esc((k<0?bossData(r).boss:bossData(r).subs[k]).lore||''):'Nothing I would swear to. People talk more once they have lost.'}</span></div>
   <div class="gsec"><b>Brings</b><div class="gfoods">${team.map(i=>`<span class="chip">${S.seen[i]?esc(SP[i].n):'???'}</span>`).join('')}</div></div>
   <div class="gbtns">${MEET_SCENE[c.n]?'<button class="btn" data-sc="meet">Watch the first meeting</button>':''}${k<0&&beat&&KEY_SCENE[id]?'<button class="btn" data-sc="key">Watch the piece change hands</button>':''}</div>`);
  el.addEventListener('click',e=>{const b=e.target.closest('[data-sc]');if(b)playScenes(b.dataset.sc==='key'?keyList(r):meetList(r,c),{label:c.n})})}
/* the two legendaries, as far as the story has got */
function gHoundNote(id){const h=S.hounds&&S.hounds[id]||{};
  return S.owned[id]?'It is with you now. I still stand up straight when it walks in.':h.open?'You beat it. It bowed. A Coax Charm will not do, but it will hear you out if you meet it again.':houndReady(id)?'It would like a word, somewhere out on a Wander. With creatures.':'It will not be coaxed, not yet. It is waiting to see how much of the gate key you can win.'}
function gHounds(){openSheetSimple(`<h3>The two hounds</h3><p class="muted">They kept the flocks, up there. I used to work for them.</p>${Object.keys(HOUND).map(id=>S.seen[id]?`<div class="gsec"><div class="row" style="gap:12px;flex-wrap:nowrap"><span style="width:84px;flex:none">${draw(id,'ok')}</span><span><b>${esc(SP[id].n)}</b><br>${gHoundNote(id)}</span></div></div>`:`<div class="gsec"><b>???</b><span class="muted">Still out there. I would know the footprints.</span></div>`).join('')}`)}
function gStory(){const n=keyCount(),hs=Object.keys(HOUND).filter(id=>S.seen[id]),ks=REGIONS.filter(r=>r.sc),tot=ks.reduce((a,r)=>a+bossSubCount(r)+1,0),met=ks.reduce((a,r)=>a+[-1,...Array(bossSubCount(r)).keys()].filter(k=>keeperMet(r,k)).length,0);
  const row=(x,ic,t,d)=>gHit(t,d)?`<button data-hit class="gcard" data-gx="${x}"><div class="row" style="gap:10px;flex-wrap:nowrap"><span style="font-size:20px;flex:none">${ic}</span><span><b>${t}</b><span class="gsub" style="display:block">${d}</span></span></div></button>`:'';
  const top=row('story:',ico('evo'),'The story so far','Watch the opening again')+(S.nestSeen?row('brood:',ico('egg'),'Somebody moves in','Silas on the Brood House'):'')+row('key:',ico('runelock'),'The gate key',`${n} of 11 pieces`)+(hs.length?row('hounds:',ico('like'),'The two hounds',hs.map(id=>SP[id].n).join(' and ')):'')+(S.ending?row('end:',ico('sun'),'The gate opens','Watch the ending again'):'');
  const who=ks.filter(r=>regionOpen(r,S.cleared)||S.cleared[r.id]).map(r=>[r,gWho(r,1)]).filter(x=>x[1].includes('data-hit')).map(([r,h])=>`<div class="gh">${esc(r.n)}</div>${h}`).join('');
  return top||who?`<div class="glist">${top}</div>${who?`<div class="sectionh" style="margin-top:22px"><h3 style="font-size:17px">People</h3><span class="muted mono">${met} of ${tot} challengers met</span></div>${who}`:''}`:gEmpty('Nothing in the story matches that.')}

/* ---- foods ---- */
function gFoods(){const all=Object.keys(FOOD).filter(k=>(!GD.rg||FOOD[k].r===GD.rg)&&gHit(FOOD[k].n,FOOD[k].d,FOOD[k].r&&gRegionN(FOOD[k].r))),ks=all.filter(guideFood);
  const row=k=>{const f=FOOD[k],n=gFans(k).length;return `<button data-hit class="item" data-gx="food:${k}" style="width:100%;text-align:left;font:inherit;color:inherit;cursor:pointer"><span class="ic">${f.i}</span><span class="grow"><div class="nm">${esc(f.n)}</div><div class="ds">${esc(f.d)}</div>${f.dish?`<div class="ds"><b>${dishRule(k)}</b></div>`:''}<div class="ds mono">Belly +${f.belly} · Joy +${f.joy} · ${f.price} glints${n?` · ${n} reaction${n>1?'s':''} known`:''}</div></span></button>`};
  return `<button class="btn sm" data-gx="page:food" style="margin-bottom:10px">How tastes work</button><div class="gfoods" style="margin-bottom:10px">${['love','like','neutral','dislike','poison'].map(k=>`<span class="chip taste ${k}">${TASTE_FX[k].i} ${TASTE_FX[k].lbl}</span>`).join('')}</div>
   ${ks.length?`<div class="list">${foodGroupHtml(ks,row)}</div>`:''}${gItems()}${ks.length||gItems()?'':gEmpty(GD.q.trim()?'Nothing found so far matches that.':'That region has to open first.')}${gMore()}`}
/* charms and supplies: everyday ones first, then each region's own */
function gItems(){const ks=['charm',...(guideGilded()?['gilded']:[]),...Object.keys(ITEMS).filter(guideItem)].filter(k=>{const it=goods(k);return (!GD.rg||it.r===GD.rg)&&gHit(it.n,it.d,it.r&&gRegionN(it.r))}),
   row=k=>{const it=goods(k);return `<div data-hit class="item"><span class="ic">${it.i}</span><span class="grow"><div class="nm">${esc(it.n)}</div><div class="ds">${esc(it.d)}</div><div class="ds mono">${k==='gilded'?'From a boss, the first time':it.gift?'Not sold. Somebody has to give you one':`${goodsPrice(k)} glints · ${it.r?esc(it.local?SHOPS[it.r].n+', '+gRegionN(it.r):gRegionN(it.r)):'Every shop'}`}</div></span></div>`},
   grp=(t,l)=>l.length?`<div class="gh">${t}</div><div class="list">${l.map(row).join('')}</div>`:'';
  return grp('Charms',ks.filter(k=>CHARMS[k]))+grp('Healing supplies',ks.filter(k=>ITEMS[k]&&!ITEMS[k].local))+grp('Battle items',ks.filter(k=>ITEMS[k]&&ITEMS[k].local))}
const gMore=()=>{const n=Object.keys(FOOD).filter(k=>!guideFood(k)).length+Object.keys(ITEMS).filter(k=>!ITEMS[k].gift&&!guideItem(k)).length;return n&&!GD.q.trim()&&!GD.rg?`<p class="muted gempty">${n} more foods and items to find, in regions you haven't opened.</p>`:''};

const gFans=k=>{const b=S.tastes||{};return ORDER.filter(sp=>b[sp]&&b[sp][k]).map(sp=>[sp,b[sp][k]])};
function gFood(k){const f=FOOD[k],fans=gFans(k),order=['love','like','neutral','dislike','poison'];fans.sort((a,b)=>order.indexOf(a[1])-order.indexOf(b[1]));
  openSheetSimple(`<h3>${f.i} ${esc(f.n)}</h3><p class="muted" style="margin:0 0 8px">${esc(f.d)}</p>
   <div class="gsec"><span>${f.r?'Grown in '+esc(gRegionN(f.r))+'. Sold at '+esc(SHOPS[f.r].n)+' once the region opens, and shipped to other shops now and then.':'A staple. Every shop sells it.'}</span><span class="mono">Belly +${f.belly} · Joy +${f.joy} · ${f.price} glints</span></div>
   ${f.dish?`<div class="gsec"><b>How it heals</b><span>${dishRule(k)}</span><span class="muted">Needs Belly ${DISH.room} or lower. A Worn out creature gets no HP from it. Nobody has a taste for or against it.</span></div>`:`<div class="gsec"><b>What you've learned</b>${fans.length?`<div class="gfoods">${fans.map(([sp,r])=>`<span class="chip taste ${r}">${TASTE_FX[r].i} ${esc(SP[sp].n)}: ${TASTE_FX[r].lbl}</span>`).join('')}</div>`:'<span class="muted">Nobody has tried it yet.</span>'}</div>`}`)}

/* ---- moves and statuses ---- */
function gMoveIds(){const set=new Set();for(const id of ORDER)for(const x of learnset(id))if(MV[x[1]])set.add(x[1]);return [...set]}
function gMvSchool(k){const m=MV[k];return m.sc||(m.t==='neutral'?'neutral':'other')}
function gMvText(m){const o=[];if(m.d)o.push(m.d);else if(m.st&&STATUS[m.st.id])o.push((m.st.ch&&m.st.ch<100?m.st.ch+'%: ':'')+(m.st.self?'gives itself ':'')+STATUS[m.st.id].n);
  if(m.pri)o.push('Goes first');if(m.pierce)o.push('Pierces Guard');if(m.vs)for(const s in m.vs)if(STATUS[s])o.push(`×${m.vs[s]} against ${STATUS[s].n}`);return o.join(' · ')}
const gPct=x=>Math.round(x*100)+'%';
function gStText(s){const o=[],per=s.stack==='stack'?' per stack':'';
  if(s.tick>0)o.push(`loses ${gPct(s.tick)} HP a round${per}`);if(s.tick<0)o.push(`heals ${gPct(-s.tick)} a round${per}`);
  if(s.mod)for(const k in s.mod){const v=s.mod[k];o.push(`${{atk:'Attack',def:'Defence',spd:'Speed',acc:'Accuracy'}[k]||k} ${v>1?'+':'−'}${Math.round(Math.abs(v-1)*100)}%`)}
  if(s.skip)o.push(s.skip>=1?'loses every turn':`${gPct(s.skip)} chance to lose its turn`);if(s.ignore)o.push(`${gPct(s.ignore)} chance to ignore orders`);
  if(s.confuse)o.push(`${gPct(s.confuse)} chance to hit itself`);if(s.evade)o.push(`attacks miss it ${gPct(s.evade)} of the time`);
  if(s.trap)o.push("can't swap or run");if(s.seal)o.push('one move is sealed');if(s.onApply==='strip')o.push('strips raised stats, Guard and boons');if(s.noBuff)o.push('no boons can land');
  if(s.swapClear)o.push('ends when swapped out');if(s.stack==='stack'&&s.max>1)o.push(`stacks to ${s.max}`);if(s.stack==='extend')o.push(`more turns if applied again, up to ${s.max}`);
  const ns=ls=>ls.map(x=>SC[x]?SC[x].n:TNAME[x]||x).join(', ');if(s.resist)o.push(`half as long on ${ns(s.resist)}`);if(s.immune)o.push(`${ns(s.immune)} immune`);
  const t=s.dur?(s.dur[0]===s.dur[1]?s.dur[0]:s.dur[0]+'–'+s.dur[1])+' turns':'';return (o.join(', ')+(t?'. '+t+'.':'.')).replace(/^./,c=>c.toUpperCase())}
function gMoves(){const ids=gMoveIds().filter(k=>{const m=MV[k];return (!GD.sc||m.sc===GD.sc)&&gHit(m.n,m.d,...Object.values(m.var||{}),m.st&&STATUS[m.st.id]&&STATUS[m.st.id].n)});
  const groups=[['neutral','Neutral (any school)']].concat(SC_ORDER.map(k=>[k,SC[k].n])).concat([['other','Older moves']]);
  const row=k=>{const m=MV[k],v=Object.values(m.var||{});return `<div data-hit class="gmv"><b>${esc(m.n)}${v.length?` <span class="muted" style="font-weight:600;font-size:12px">also ${v.map(esc).join(', ')}</span>`:''}</b><span class="mono muted" style="font-size:12.5px">${m.p?'Pow '+(m.sw?Math.round(m.p*m.sw[0])+'–'+Math.round(m.p*m.sw[1]):m.p):'Utility'} · ${m.a}%</span>${gMvText(m)?`<span class="s">${esc(gMvText(m))}</span>`:''}</div>`};
  const mine=S.crea.length&&act()?SP[act().sp].sc:'',mv=groups.map(([g,n])=>{const ks=ids.filter(k=>gMvSchool(k)===g);return ks.length?`<details class="gdet" ${GD.q.trim()||GD.sc||g===mine?'open':''}><summary>${SC[g]?scTag(g):n}<span class="mono">${ks.length}</span></summary><div class="card pad" style="padding:4px 12px">${ks.map(row).join('')}</div></details>`:''}).join('');
  const sts=Object.keys(STATUS).filter(k=>{const s=STATUS[k];return !s.care&&!GD.sc&&gHit(s.n,s.lbl)});
  const srow=k=>{const s=STATUS[k];return `<div data-hit class="gmv"><b>${s.i} ${esc(s.n)}</b><span class="mono muted" style="font-size:12px">${s.bad?'Affliction':'Boon'}</span><span class="s">${esc(gStText(s))}</span></div>`};
  return `<p class="muted" style="font-size:13px;margin:0 0 4px">A creature takes four moves into battle and swaps them in the Den. A school's moves are cast in the caster's school.</p>`
   +(mv||sts.length?`<div class="gmvs">${mv}</div>`+(sts.length?`<div class="gh">Statuses</div><div class="card pad" style="padding:4px 12px">${sts.map(srow).join('')}</div><button class="btn sm" data-gx="page:statuses" style="margin-top:10px">How statuses work</button>`:''):gEmpty('No move matches that.'))}

/* ---- games ---- */
function gGames(){const loved=playState().loved||{},R=PLAY_RULES;
  const ids=PLAY_IDS.filter(id=>{const g=PLAY[id];return gHit(g.n,g.how,g.line)});
  return `<button class="btn sm" data-gx="page:play" style="margin-bottom:10px">How play works</button><p class="muted" style="font-size:13px;margin:0 0 10px">Every species has a favourite game. Up to ${R.glintDay} glints a day from play.</p><div class="glist">${ids.map(id=>{const g=PLAY[id],fans=ORDER.filter(sp=>loved[sp]&&playFav(sp)===id),hi=playHi(id);
    return `<div data-hit class="gcard"><div class="row" style="justify-content:space-between;gap:8px"><b>${esc(g.n)}</b><span class="mono muted" style="font-size:12px">${g.ready?(hi?'Best '+hi+' '+esc(g.unit):'No score yet'):'Coming soon'}</span></div>${g.line?`<div style="font-size:13.5px">${g.line}</div>`:''}${g.how?`<div class="gsub">${g.how}</div>`:''}<div class="gsub"><b>Known fans:</b> ${fans.length?fans.map(sp=>esc(SP[sp].n)).join(', '):'none yet'}</div></div>`}).join('')||gEmpty('No game matches that.')}</div>`}

/* ---- how to play ---- */
function gHowto(){const strip=h=>h.replace(/<[^>]+>/g,' '),read=guideBook().read;
  const ps=GUIDE_PAGES.filter(p=>guideOpen(p)?gHit(p.n,strip(p.body())):!GD.q.trim());
  const card=p=>guideOpen(p)?`<button data-hit class="gcard" data-gx="page:${p.id}"><div class="row" style="gap:10px"><span style="font-size:20px">${p.i}</span><b>${p.n}</b>${p.open&&!read[p.id]?'<span class="gnew">New</span>':''}</div></button>`
    :`<button class="gcard" disabled><div class="row" style="gap:10px;flex-wrap:nowrap"><span style="font-size:20px;width:20px;text-align:center" class="muted">?</span><span><b>???</b><span class="gsub" style="display:block">${p.when}</span></span></div></button>`;
  return `<p class="muted" style="font-size:13px;margin:0 0 10px">The rules, as I understand them. I wrote them down so I'd stop being asked.</p>${[...new Set(GUIDE_PAGES.map(p=>p.g))].map(g=>{const l=ps.filter(p=>p.g===g);return l.length?`<div class="gh">${g}</div><div class="glist">${l.map(card).join('')}</div>`:''}).join('')||gEmpty('No page matches that.')}`}

/* ---- medals and ledger ---- */
function gMedals(){const ms=MEDALS.map(x=>x.hide&&!S.medals[x.id]&&x.hide(S)?{...x,n:'???',d:'I will tell you when it matters.'}:x).filter(x=>gHit(x.n,x.d));
  return `<div class="sectionh"><h3 style="font-size:17px">Medals</h3><span class="muted mono">${Object.keys(S.medals).length}/${MEDALS.length}</span></div>
   <div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(230px,1fr))">${ms.map(x=>`<div data-hit class="medal ${S.medals[x.id]?'got':''}"><span class="m">${x.i}</span><span><b>${x.n}</b><div class="muted" style="font-size:12.5px">${x.d}</div></span></div>`).join('')}</div>
   <div class="sectionh" style="margin-top:22px"><h3 style="font-size:17px">Ledger</h3></div>
   <div class="card pad mono" style="font-size:13px;display:grid;gap:4px"><div>Battles won: ${S.stats.wins}</div><div>Meals served: ${S.stats.fed}</div>${playLedger()}<div>Evolutions: ${S.stats.evolves}</div><div>Eggs hatched: ${S.stats.hatched||0}</div>${S.streak?`<div>Best streak: ${S.streak.best||S.streak.n} days</div>`:''}</div>`}

/* ---- settings (behind the gear) ---- */
/* The number players see, at the foot of Settings. Change it with each release, along with CHANGELOG.md, and give Silas something to say about it in data/news.js. */
const VERSION='2.1';
function showCredits(){openSheetSimple(`<h3>Credits</h3>
   <p>Made by <b>Justin</b>, with <b>Claude</b>.</p>
   <p class="muted" style="font-size:13.5px">Every creature and place is drawn by the game's own code, and every note and cry is played by it. There are no recordings and no stock art.</p>
   <h4 style="margin:16px 0 4px">Typefaces</h4><p style="margin:0;font-size:13.5px"><b>Bricolage Grotesque</b>, by The Bricolage Grotesque Project Authors<br><b>Figtree</b>, by The Figtree Project Authors</p>
   <p class="muted" style="font-size:13px;margin:6px 0 0">Both are used under the <a href="https://openfontlicense.org" target="_blank" rel="noopener" style="color:inherit">SIL Open Font License 1.1</a>.</p>`)}
/* Three groups, each one card of rows: a switch acts at once, a row with an arrow opens something. Starting over sits last, in red. */
function guideSettings(){const el=openSheet('<h3>Settings</h3><div id="gsl"></div>');
  const row=(k,ic,n,d,end,x='')=>`<button class="srow" data-s="${k}"${x}><span class="ic">${ic}</span><span class="grow"><span class="nm">${n}</span>${d?`<span class="ds">${d}</span>`:''}</span>${end}</button>`,
   sw=(k,ic,n,d,on)=>row(k,ic,n,d,'<i class="sw" aria-hidden="true"></i>',` role="switch" aria-checked="${!!on}"`),go=(k,ic,n,d,x='')=>row(k,ic,n,d,`<span class="chev" aria-hidden="true">${ICON.chev}</span>`,x);
  const paint=()=>{const f=document.activeElement&&document.activeElement.dataset.s,has=S.onboard;
    $('#gsl',el).innerHTML=`<h4 class="fgh">Sound</h4><div class="sgrp">${sw('snd',ICON[S.sound?'snd':'sndoff'],'Sound','Everything you hear, music included',S.sound)}${sw('mus',ICON.mus,'Music',S.sound?'':'Turning this on turns Sound on too',S.sound&&S.music)}</div>
     <h4 class="fgh">Your save</h4><div class="sgrp">${has?go('exp',ICON.out,'Export save','Copy it as a code, to keep or to move to another device'):''}${go('imp',ICON.into,'Import save',has?'Paste a code. It replaces the save on this device':'Paste a code to carry on from another device')}</div>
     <h4 class="fgh">Game</h4><div class="sgrp">${has?go('promo',ICON.gift,'Promo code','Enter one to get what it gives'):''}${has?go('news',ICON.scroll,'What\'s new','Silas and his scroll'):''}${go('credits',ICON.guide,'Credits','')}${has?go('reset',ICON.again,'Start over','Erases this save and begins again',' data-danger'):''}</div>
     <p class="muted sver">Gloamlings ${VERSION}</p>`;
    if(f){const b=$(`[data-s="${f}"]`,el);if(b)b.focus()}};
  paint();
  el.addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(!b)return;const k=b.dataset.s;
    if(k==='snd'){S.sound=!S.sound;if(S.sound)ac();setMusic();save();refreshHeader();paint()}
    else if(k==='mus'){S.music=!(S.sound&&S.music);if(S.music){S.sound=true;ac()}setMusic();save();refreshHeader();paint()}/* from what the switch shows, so one tap always flips it */
    else if(k==='credits')showCredits();else if(k==='promo')promoSheet();else if(k==='news')newsScene(null,1);
    else if(k==='exp')exportSave();else if(k==='imp')importSave();
    else if(k==='reset')startOver()})}
/* what a save holds, in a few words */
const saveSum=s=>`${s.crea.length} Gloamling${s.crea.length===1?'':'s'} and ${s.glints} glint${s.glints===1?'':'s'}`;
/* The one thing in the game that cannot be undone, so it has a sheet of its own. The erase button ignores the first moment, so a
   double tap on the row that opened it can't reach it. */
function startOver(){const t0=Date.now(),el=openSheet(`<h3>Start over?</h3><p>This erases ${saveSum(S)}, along with your medals, items and progress. It can't be undone.</p>
   <p class="muted">Export your save first and you can come back to it.</p><button class="btn" data-exp style="width:100%">Export save</button>
   <div class="foot"><button class="btn" data-keep>Keep my save</button><button class="btn bad" data-erase>Erase everything</button></div>`);
  el.addEventListener('click',e=>{const q=a=>e.target.closest('['+a+']');if(q('data-keep'))el.close();else if(q('data-exp'))exportSave();
    else if(q('data-erase')&&Date.now()-t0>600){const {sound,music}=S;try{localStorage.removeItem(KEY)}catch(x){}S=Object.assign(fresh(),{sound,music});save();location.reload()}})}
