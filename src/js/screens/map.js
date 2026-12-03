/* ============ CONTINENT MAP (Trials) ============ */
/* The Trials tab is a map of the continent: tap a region for its sheet (Wander, sub-bosses, boss,
   discoveries). Pinch, wheel, the +/- buttons or a double tap zoom; drag pans. Fine detail (forests,
   peaks, marsh tufts) only draws when zoomed in. The plain region list under the map is the
   accessibility fallback and opens the same sheets. Geometry lives in data/map-svg.js. */

/* Until the region data model (B1) lands, REGIONS comes from this copy of the approved continent page.
   It only fills the gap: once data/regions.js declares REGIONS, this does nothing and can be deleted. */
if(typeof REGIONS==='undefined')window.REGIONS=(()=>{
  const R=[
   ['reed','Reedbank','wild',[2,10],1,['cinder','gloam'],'Shallow water, cattails, mild opinions.'],
   ['cinder','Cinder Flats','ancestral',[11,20],1,['reed','gloam','ridge'],'Warm ground. Do not lie down.'],
   ['gloam','Gloam Marsh','hollow',[21,32],2,['reed','cinder','ridge','tallyholm','nullreach','candlecoast'],'Mist, lanterns, one very old frog.'],
   ['ridge','Stormcrown Ridge','chaos',[33,45],2,['cinder','gloam','tallyholm','inkfells','sealed'],'Thin air, thick weather.'],
   ['tallyholm','Tallyholm','order',[46,58],2,['ridge','gloam','inkfells','lullmere'],'Hedges cut to the inch. Even the crows queue.'],
   ['inkfells','The Inkfells','rune',[59,72],3,['ridge','tallyholm'],'Every stone is written on. Some of it is rude.'],
   ['lullmere','Lullmere','dream',[73,88],3,['tallyholm','heartmoor','nullreach'],'A lake that is never quite where you left it.'],
   ['heartmoor','Heartmoor','blood',[89,104],3,['lullmere','nullreach'],'The ground has a pulse. Try not to count along.'],
   ['nullreach','The Nullreach','void',[105,120],4,['lullmere','heartmoor','gloam','candlecoast','veilwood'],'Nothing for miles, and it is listening.'],
   ['candlecoast','Candlecoast','light',[121,135],4,['gloam','nullreach','veilwood'],'The sun sets late here and will not apologise.'],
   ['veilwood','Veilwood','shadow',[136,150],4,['candlecoast','nullreach'],'You were followed in. You will be followed out.']];
  const thin={ridge:1,inkfells:1,candlecoast:1};
  return R.map(([id,n,sc,lv,subs,nb,d],i)=>({id,n,sc,ord:i+1,locked:false,nb,lv,
      subLv:Array.from({length:subs},(_,k)=>lv[0]+Math.round((lv[1]-lv[0])*(k+1)/(subs+1))),
      legend:{add:4,min:22},mix:thin[id]?{dom:.45,nb:.35,far:.20}:null,extra:[],ban:[],d,market:[],map:id,kingdoms:[],landmarks:[]}))
    .concat([{id:'sealed',n:'The Sealed Reach',sc:null,ord:null,locked:true,nb:['ridge'],lv:[151,155],subLv:[],
      d:'A cloud plateau above Stormcrown. Nobody has a map of it. That is the point.',map:'sealed',kingdoms:[],landmarks:[]}])})();

/* ---- region helpers (read REGIONS; the old ZONES entries still carry pools and the four bosses) ---- */
const mapZone=r=>ZONES.find(z=>z.id===r.id)||null;
const mapZi=r=>ZONES.findIndex(z=>z.id===r.id);
const mapPrev=r=>{const i=REGIONS.indexOf(r);return i>0?REGIONS[i-1]:null};
function mapRegionOpen(r){if(r.locked)return false;const p=mapPrev(r);return !p||!!S.cleared[p.id]}
function mapState(r){return r.locked?'sealed':S.cleared[r.id]?'cleared':mapRegionOpen(r)?'open':'locked'}
const mapBossOf=r=>(typeof BOSSES!=='undefined'&&BOSSES[r.id]&&BOSSES[r.id].boss)||(mapZone(r)||{}).boss||null;
const mapSubsOf=r=>(typeof BOSSES!=='undefined'&&BOSSES[r.id]&&BOSSES[r.id].subs)||null;
/* Who lives here, for "discovered": the spawn engine's pool when it exists, else the old zone pool,
   else the region's own school plus its hand tweaks. */
function mapPool(r){
  if(typeof spawnPool==='function')return spawnPool(r);
  const z=mapZone(r);if(z&&z.sp)return [...new Set(z.sp.concat(z.day||[],z.night||[]))];
  if(!r.sc)return [];
  const ban=new Set(r.ban||[]);return [...new Set(Object.keys(SP).filter(id=>SP[id].sc===r.sc&&!SP[id].legend).concat(r.extra||[]))].filter(id=>!ban.has(id))}
const mapCol=r=>r.sc?SC[r.sc].c:'#8a93a6';

/* ---- view state survives leaving and coming back to the tab ---- */
const MAPV={k:0,tx:0,ty:0,W:0,H:0};
const MAP_ZMAX=5,MAP_NEAR=1.7;

const MAP_GLYPH={
 peak:'<path d="M-8 5L0-7L8 5Z" fill="#7d7f8f"/><path d="M-3-2.5L0-7L3-2.5L1-1.5L0-3L-1-1.5Z" fill="#f4f4f6"/>',
 peak2:'<path d="M-6 4L0-5L6 4Z" fill="#8a8273"/>',
 tree:'<path d="M0 2V6" stroke="#4b3a26" stroke-width="1.6"/><circle r="4.6" cy="-1" fill="#2f6a3e"/>',
 pine:'<path d="M0-7L5 4H-5Z" fill="#26473a"/><path d="M0 4V6.5" stroke="#3a2c1c" stroke-width="1.4"/>',
 reed:'<path d="M-3 5Q-3 0-4-5M0 5Q0-1 1-6M3 5Q3 1 4-3" stroke="#2f6b58" stroke-width="1.3" fill="none"/><ellipse cx="1" cy="-6" rx="1.2" ry="2.4" fill="#6b4a2a"/>',
 tuft:'<path d="M-4 3Q-3-1-5-3M0 3Q0-2 0-4M4 3Q3-1 5-3" stroke="#245a52" stroke-width="1.2" fill="none"/>',
 lantern:'<circle r="4.5" fill="#ffd27a" opacity=".35"/><circle r="1.8" fill="#ffcf5e"/>',
 crack:'<path d="M-6-1L-2 1L1-2L6 1" stroke="#6b3a24" stroke-width="1.2" fill="none"/>',
 dune:'<path d="M-6 2Q0-4 6 2" stroke="#9a6a3a" stroke-width="1.3" fill="none"/>',
 hedge:'<rect x="-6" y="-2.5" width="12" height="5" rx="2.5" fill="#2e5a3b"/>',
 field:'<rect x="-6" y="-4" width="12" height="8" fill="none" stroke="#3a5a7a" stroke-width="1"/><path d="M-6 0H6M0-4V4" stroke="#3a5a7a" stroke-width=".7"/>',
 stone:'<rect x="-1.8" y="-6" width="3.6" height="10" rx="1.2" fill="#5d5a7a"/><path d="M-1 -3H1M-1 0H1" stroke="#d9d4f0" stroke-width=".7"/>',
 ripple:'<path d="M-6 0Q-3-3 0 0T6 0M-4 3Q-2 1 0 3T4 3" stroke="#5a7fb0" stroke-width="1" fill="none"/>',
 hill:'<path d="M-7 3Q0-6 7 3Z" fill="#7a3a3a" opacity=".55"/>',
 heather:'<circle cx="-3" r="1.4" fill="#a8507a"/><circle cx="1" cy="-2" r="1.4" fill="#a8507a"/><circle cx="3" cy="2" r="1.4" fill="#a8507a"/>',
 crater:'<circle r="4.5" fill="none" stroke="#3b3b52" stroke-width="1.3"/><circle r="1.5" fill="#3b3b52" opacity=".6"/>',
 dot:'<circle r="1.6" fill="#3b3b52"/>',
 candle:'<rect x="-1.5" y="-2" width="3" height="7" fill="#f6eedc" stroke="#8a6a18" stroke-width=".6"/><circle cy="-4" r="1.6" fill="#ffb53a"/>'
};

function mapSvg(){
  const G=MAP_SVG,rs=REGIONS.filter(r=>G.regions[r.map||r.id]);
  const defs=`<defs><pattern id="mfog" width="130" height="86" patternUnits="userSpaceOnUse"><rect width="130" height="86" fill="#e4e9ec" opacity=".62"/><g fill="#fff"><ellipse cx="22" cy="20" rx="26" ry="10" opacity=".75"/><ellipse cx="40" cy="14" rx="14" ry="9" opacity=".7"/><ellipse cx="92" cy="54" rx="30" ry="11" opacity=".7"/><ellipse cx="74" cy="48" rx="13" ry="9" opacity=".65"/><ellipse cx="18" cy="70" rx="16" ry="6" opacity=".55"/><ellipse cx="118" cy="16" rx="12" ry="5" opacity=".5"/></g></pattern>
    ${Object.entries(MAP_GLYPH).map(([k,v])=>`<g id="mg-${k}">${v}</g>`).join('')}</defs>`;
  const reg=rs.map(r=>{const g=G.regions[r.map||r.id],st=mapState(r);
    if(g.cloud)return `<g class="mrg sealed" data-r="${r.id}"><path d="${g.d}" fill="#f4f6f8" stroke="#b9c4cc" stroke-width="2"/><path d="${g.d}" fill="url(#mfog)" opacity=".9"/></g>`;
    return `<path class="mrg ${st}" data-r="${r.id}" d="${g.d}" fill="${mapCol(r)}"/>`}).join('');
  const fog=rs.filter(r=>!G.regions[r.map||r.id].cloud&&mapState(r)==='locked').map(r=>`<path class="mfog" d="${G.regions[r.map||r.id].d}" data-r="${r.id}"/>`).join('');
  const gl=G.glyphs.map(([k,x,y])=>`<use href="#mg-${k}" x="${x}" y="${y}"/>`).join('');
  return `<svg id="msvg" width="100%" height="100%" role="img" aria-label="Map of the continent. The region list below opens the same region sheets.">${defs}
   <rect class="msea" x="-5000" y="-5000" width="10960" height="10640"/>
   <g id="mw">
    <g class="misl">${G.islands.map(d=>`<path d="${d}"/>`).join('')}</g>
    <path class="mland" d="${G.coast}"/>
    <g class="mregs">${reg}</g>
    <g class="mriv">${G.rivers.map(d=>`<path d="${d}"/>`).join('')}</g>
    <path class="mlake" d="${G.lake}"/>
    <g class="dt mgl">${gl}</g>
    <g class="mbord">${G.borders.map(d=>`<path d="${d}"/>`).join('')}</g>
    <path class="mcoast" d="${G.coast}"/>
    <g class="mfogs">${fog}</g>
    <g id="mlabels">${rs.map(r=>mapLabel(r)).join('')}</g>
   </g></svg>`}
function mapLabel(r){const [x,y]=MAP_SVG.regions[r.map||r.id].label,st=mapState(r),num=r.ord||'';
  const up=!!MAP_SVG.regions[r.map||r.id].cloud,ty=up?[-17,-30]:[25,38];
  const next=st==='open'?'<circle class="mnext" r="15"/>':'';
  const lock=st==='locked'||st==='sealed'?'<g transform="translate(9,-9)"><rect x="-4.5" y="-1.5" width="9" height="7" rx="1.5" fill="#3a4152"/><path d="M-2.6-1.5V-3.6a2.6 2.6 0 0 1 5.2 0V-1.5" stroke="#3a4152" stroke-width="1.6" fill="none"/></g>':'';
  const done=st==='cleared'?'<g transform="translate(9,-9)"><circle r="5.5" fill="#2f8a55" stroke="#fff" stroke-width="1.2"/><path d="M-2.5 0L-.6 2L2.6-1.8" stroke="#fff" stroke-width="1.5" fill="none"/></g>':'';
  return `<g class="mlb ${st}${up?" cloud":""}" data-r="${r.id}" data-x="${x}" data-y="${y}" transform="translate(${x},${y})"><g class="ms">${next}
    <circle r="11" fill="${mapCol(r)}" stroke="#fff" stroke-width="2"/><text class="mn" y="4">${r.sc?num:'?'}</text>${lock}${done}
    <text class="mt1" y="${ty[0]}">${esc(r.n)}</text><text class="mt2" y="${ty[1]}">Lv ${r.lv[0]}–${r.lv[1]}</text></g></g>`}

function renderMap(m){
  const lead=S.crea.find(c=>c.id===S.party[0])||act();
  m.innerHTML=`<div class="sectionh"><h2>Trials</h2><span class="muted">Lead: ${esc(lead.name)} · Lv ${lead.lv}</span></div>
   <div class="mapbox" id="mapbox">${mapSvg()}
    <div class="mapctl"><button class="btn sm" data-z="in" aria-label="Zoom in">+</button><button class="btn sm" data-z="out" aria-label="Zoom out">−</button><button class="btn sm" data-z="fit" aria-label="Show the whole map">⤢</button></div></div>
   <p class="muted" style="font-size:12.5px;margin:6px 2px 0">Tap a region to wander or challenge. Pinch, double tap or use + and − to zoom.</p>
   <div class="sectionh" style="margin-top:16px"><h3 style="font-size:17px">Regions</h3><span class="muted mono" style="font-size:12px">${REGIONS.filter(r=>S.cleared[r.id]).length}/${REGIONS.filter(r=>!r.locked).length} cleared</span></div>
   <div class="list" id="rlist">${REGIONS.map(r=>mapRow(r)).join('')}</div>
   <p class="muted" style="font-size:13px;margin-top:14px">Every school is strong against two schools and weak to two: see the <button class="btn sm ghost" data-web style="padding:2px 8px">School web</button>. Your party is chosen in the Den. Health restores after every fight, so nothing is lost but dignity.</p>`;
  m.onclick=e=>{if(e.target.closest('[data-web]')){showSchools(act()&&SP[act().sp].sc);return}
    const o=e.target.closest('[data-open]');if(o)openRegion(o.dataset.open);
    const z=e.target.closest('[data-z]');if(z){const b=$('#mapbox').getBoundingClientRect();z.dataset.z==='fit'?mapFit(true):mapZoomAt(z.dataset.z==='in'?1.6:1/1.6,b.width/2,b.height/2,true)}};
  mapInit()}
function mapRow(r){const st=mapState(r),lbl={open:'Open',cleared:'Cleared',locked:'Locked',sealed:'Sealed'}[st];
  return `<button class="item mrow ${st}" data-open="${r.id}"><span class="ic mono" style="background:${mapCol(r)};color:#fff;font-weight:700">${r.ord||'?'}</span><span class="grow"><div class="nm">${esc(r.n)}</div><div class="ds">${r.sc?SC[r.sc].n+' · ':''}Lv ${r.lv[0]}–${r.lv[1]}</div></span><span class="tag mtag ${st}">${lbl}</span></button>`}

/* ---- region sheet ---- */
function openRegion(id){const r=REGIONS.find(x=>x.id===id);if(!r)return;
  const st=mapState(r),z=mapZone(r),zi=mapZi(r),boss=mapBossOf(r),subs=mapSubsOf(r),p=mapPrev(r);
  const head=`<div class="mhead" style="background:linear-gradient(135deg,${mapCol(r)}55,transparent 70%)"><div class="row" style="gap:8px;align-items:center"><span class="mnum" style="background:${mapCol(r)}">${r.ord||'?'}</span><h3 style="margin:0">${esc(r.n)}</h3></div>
    <div class="row" style="gap:6px;margin-top:6px">${r.sc?scTag(r.sc):'<span class="tag" style="background:#6b7280">No school</span>'}<span class="mono muted" style="font-size:12.5px">Lv ${r.lv[0]}–${r.lv[1]}</span>${st==='cleared'?'<span class="tag" style="background:var(--good)">Cleared</span>':''}</div>
    <p class="muted" style="margin:8px 0 0">${esc(r.d||'')}</p></div>`;
  let body='';
  if(st==='sealed')body=`<p style="margin:12px 0">Sealed. The clouds don't part for anyone yet.</p>`;
  else if(st==='locked'){const pb=mapBossOf(p);body=`<p style="margin:12px 0">Fog over everything. Beat ${pb?esc(pb.n):'the boss of '+esc(p.n)} in ${esc(p.n)} to open this.</p>
    <div class="muted" style="font-size:13px">${r.subLv.length} sub-boss${r.subLv.length>1?'es':''} and a boss wait here.</div>`}
  else{
    const tw=z&&(isNight()?z.night:z.day);
    body=`<div style="margin:12px 0 4px">${zi>=0?`<button class="btn pri" style="width:100%" data-wander>Wander</button>`:`<button class="btn" style="width:100%" disabled>Wander</button><div class="muted" style="font-size:12.5px;margin-top:4px">Wild creatures arrive here with the region update.</div>`}
      ${tw?`<div class="muted" style="font-size:12.5px;margin-top:6px">${isNight()?'After dark':'By day'}: more ${[...new Set(tw)].map(i=>S.seen[i]?SP[i].n:'???').join(', ')}</div>`:''}</div>
     <div class="mh">Sub-bosses</div><div class="list">${r.subLv.map((lv,j)=>{const s=subs&&subs[j];return `<div class="item mfoe"><span class="ic">⚔️</span><span class="grow"><div class="nm">${s&&s.n?esc(s.n):'Sub-boss '+(j+1)}</div><div class="ds">Lead Lv ${lv}${s&&s.n?'':' · arrives with the boss update'}</div></span></div>`}).join('')}</div>
     <div class="mh">Boss</div><div class="list"><div class="item mfoe"><span class="ic">👑</span><span class="grow"><div class="nm">${boss?esc(boss.n):'Region boss'}</div><div class="ds">Lead Lv ${r.lv[1]}${boss?'':' · arrives with the boss update'}</div></span>${boss&&zi>=0?`<button class="btn sm" data-boss>${S.cleared[r.id]?'Rematch':'Challenge'}</button>`:''}</div></div>`}
  let disc='';
  if(st==='open'||st==='cleared'){const pool=mapPool(r),seen=pool.filter(i=>S.seen[i]);
    disc=`<div class="mh">Discovered here <span class="mono muted" style="font-weight:400">${seen.length}/${pool.length}</span></div>
     <div class="mdisc">${pool.map(i=>S.seen[i]?`<div class="md" title="${esc(SP[i].n)}"><div class="pic">${draw(i,'ok')}</div><span>${esc(SP[i].n)}</span></div>`:'<div class="md unk"><div class="pic">?</div><span>???</span></div>').join('')}</div>`}
  const el=openSheet(head+body+disc+'<div class="row" style="justify-content:center;margin-top:14px"><button class="btn" data-close>Close</button></div>');
  el.addEventListener('click',e=>{if(e.target.closest('[data-close]')){el.close();return}
    if(e.target.closest('[data-wander]')){el.remove();startWild(zi);return}
    if(e.target.closest('[data-boss]')){el.remove();startBoss(zi)}})}

/* ---- pan and zoom ---- */
function mapK0(){return Math.min(MAPV.W/MAP_SVG.w,MAPV.H/MAP_SVG.h)}
function mapClamp(){const k0=mapK0();MAPV.k=Math.max(k0,Math.min(k0*MAP_ZMAX,MAPV.k));
  const cw=MAP_SVG.w*MAPV.k,ch=MAP_SVG.h*MAPV.k,pad=24;
  MAPV.tx=cw<=MAPV.W?(MAPV.W-cw)/2:Math.min(pad,Math.max(MAPV.W-cw-pad,MAPV.tx));
  MAPV.ty=ch<=MAPV.H?(MAPV.H-ch)/2:Math.min(pad,Math.max(MAPV.H-ch-pad,MAPV.ty))}
let mapRaf=0;
function mapApply(anim){const w=$('#mw');if(!w)return;mapClamp();
  const svg=$('#msvg');svg.classList.toggle('anim',!!anim);
  if(mapRaf)return;mapRaf=requestAnimationFrame(()=>{mapRaf=0;const w=$('#mw');if(!w)return;
    w.setAttribute('transform',`translate(${MAPV.tx.toFixed(1)},${MAPV.ty.toFixed(1)}) scale(${MAPV.k.toFixed(4)})`);
    const rel=MAPV.k/mapK0(),s=Math.min(1.25,.85+.1*rel)/MAPV.k;
    $('#msvg').classList.toggle('near',rel>=MAP_NEAR);
    w.querySelectorAll('.ms').forEach(g=>g.setAttribute('transform',`scale(${s.toFixed(4)})`))})}
function mapFit(anim){MAPV.k=mapK0();MAPV.tx=MAPV.ty=0;mapApply(anim)}
function mapZoomAt(f,x,y,anim){const k=MAPV.k,k0=mapK0(),nk=Math.max(k0,Math.min(k0*MAP_ZMAX,k*f));
  MAPV.tx=x-(x-MAPV.tx)*nk/k;MAPV.ty=y-(y-MAPV.ty)*nk/k;MAPV.k=nk;mapApply(anim)}
function mapInit(){const box=$('#mapbox');if(!box)return;const b=box.getBoundingClientRect();
  const first=!MAPV.k||Math.abs(b.width-MAPV.W)>2;
  MAPV.W=b.width;MAPV.H=b.height;if(first)MAPV.k=0;mapApply(false);mapGestures(box)}
window.addEventListener('resize',()=>{if(view==='trials'&&$('#mapbox')){MAPV.k=0;mapInit()}});
function mapGestures(box){
  const pts=new Map();let start=null,pinch=null,lastTap=null,tapTimer=0;
  const loc=e=>{const b=box.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top]};
  box.addEventListener('pointerdown',e=>{if(e.target.closest('.mapctl'))return;box.setPointerCapture(e.pointerId);
    const p=loc(e);pts.set(e.pointerId,p);
    if(pts.size===1)start={p,t:Date.now(),tx:MAPV.tx,ty:MAPV.ty,moved:false,r:(e.target.closest('[data-r]')||{}).dataset};
    if(pts.size===2){const [a,c]=[...pts.values()];pinch={d:Math.hypot(a[0]-c[0],a[1]-c[1]),k:MAPV.k,m:[(a[0]+c[0])/2,(a[1]+c[1])/2],tx:MAPV.tx,ty:MAPV.ty};if(start)start.moved=true}});
  box.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;const p=loc(e);pts.set(e.pointerId,p);
    if(pinch&&pts.size>=2){const [a,c]=[...pts.values()],d=Math.hypot(a[0]-c[0],a[1]-c[1]),m=[(a[0]+c[0])/2,(a[1]+c[1])/2];
      const nk=Math.max(mapK0(),Math.min(mapK0()*MAP_ZMAX,pinch.k*d/pinch.d));
      MAPV.tx=m[0]-(pinch.m[0]-pinch.tx)*nk/pinch.k;MAPV.ty=m[1]-(pinch.m[1]-pinch.ty)*nk/pinch.k;MAPV.k=nk;mapApply(false);return}
    if(start&&pts.size===1){const dx=p[0]-start.p[0],dy=p[1]-start.p[1];if(!start.moved&&Math.hypot(dx,dy)>8)start.moved=true;
      if(start.moved){MAPV.tx=start.tx+dx;MAPV.ty=start.ty+dy;mapApply(false)}}});
  const up=e=>{if(!pts.has(e.pointerId))return;const p=pts.get(e.pointerId);pts.delete(e.pointerId);
    if(pts.size<2)pinch=null;
    if(pts.size===0&&start&&e.type==='pointerup'&&!start.moved&&Date.now()-start.t<500){
      const now=Date.now();
      if(lastTap&&now-lastTap.t<300&&Math.hypot(p[0]-lastTap.p[0],p[1]-lastTap.p[1])<36){clearTimeout(tapTimer);lastTap=null;
        MAPV.k>=mapK0()*MAP_ZMAX*.98?mapFit(true):mapZoomAt(2,p[0],p[1],true)}
      else{lastTap={t:now,p};const r=start.r&&start.r.r;tapTimer=setTimeout(()=>{lastTap=null;if(r)openRegion(r)},260)}}
    if(pts.size===0)start=null;else if(pts.size===1){const [q]=[...pts.values()];start={p:q,t:0,tx:MAPV.tx,ty:MAPV.ty,moved:true}}};
  box.addEventListener('pointerup',up);box.addEventListener('pointercancel',up);
  box.addEventListener('wheel',e=>{e.preventDefault();const p=loc(e);mapZoomAt(Math.exp(-e.deltaY*.0018),p[0],p[1],false)},{passive:false})}
