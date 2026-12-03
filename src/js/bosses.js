/* ============ bosses and sub-bosses (2.0) ============ */
/* Each region has sub-bosses and a boss (data in src/data/bosses/<id>.js). Every sub-boss must be beaten before
   the boss can be challenged. Everyone can be rematched for 40 percent of the glints. Beating a boss sets
   S.cleared[region id], the one flag that opens the next region (zoneOpen) and that region's evolution gate
   (the spawn engine reads the same map). Sub-boss wins live in S.subWins[region id][index]; that field is filled
   in lazily, so it needs no save step, and a region cleared before sub-bosses existed counts them all as beaten. */
const BOSS_REMATCH=.4;
const bossRegions=()=>typeof REGIONS!=='undefined'?REGIONS:ZONES;
const bossData=z=>BOSSES[z.id]||{boss:z.boss||{},subs:[]};
const bossSubCount=z=>(bossData(z).subs||[]).length;
/* Sub-boss lead levels: the region's subLv when the region model provides it, else spread evenly through the band */
function bossSubLv(z,k){if(z.subLv&&z.subLv[k]!=null)return z.subLv[k];const n=bossSubCount(z);return z.lv[0]+Math.round((z.lv[1]-z.lv[0])*(k+1)/(n+1))}
/* Pool a team is drawn from. Boss: its region's school only. Sub-boss: the region's wild list, or its school and its neighbours' schools. */
const bossSchool=z=>{if(z.sc)return z.sc;const t=bossData(z).boss.team;return t&&t[0]&&SP[t[0][0]]?SP[t[0][0]].sc:null};/* until the region model adds sc */
function bossPool(z,isBoss){const sc=bossSchool(z);
  if(isBoss)return ORDER.filter(id=>SP[id].sc===sc&&!SP[id].legend);
  if(z.sp&&z.sp.length)return z.sp.filter(id=>SP[id]&&!SP[id].legend);
  const nbSc=(z.nb||[]).map(id=>(bossRegions().find(r=>r.id===id)||{}).sc).filter(Boolean),scs=new Set([sc,...nbSc]);
  return ORDER.filter(id=>scs.has(SP[id].sc)&&!SP[id].legend)}
/* A creature never sits below the level its line evolves into it: an evolved form under that level steps back to its earlier form.
   This is what made the old bosses near-unbeatable (a Lv 8 Mossback has Mossback's stats against a Lv 8 party). */
function bossFit(id,lv){let k=id;while(SP[k]&&SP[k].s>1&&wildFloor(k)>lv){const p=prevoOf(k);if(!p)break;k=p}return k}
/* Placeholder team: lead level, then one and two below; prefers the most evolved form allowed at each level (a pool creature
   too evolved for the level is fielded as its earlier form). Deterministic per character. */
function bossAutoTeam(z,lead,isBoss,seed){const r=ptRng(seed+':team'),pool=bossPool(z,isBoss),n=isBoss||lead>=20?3:2,out=[],used=new Set();
  for(let i=0;i<n;i++){const lv=Math.max(1,lead-i),ok=[...new Set(pool.map(id=>bossFit(id,lv)))].filter(id=>!used.has(id)&&wildFloor(id)<=lv);if(!ok.length)break;
    const top=Math.max(...ok.map(id=>SP[id].s)),best=ok.filter(id=>SP[id].s===top),id=best[Math.floor(r()*best.length)];used.add(id);out.push([id,lv])}
  return out}
/* Resolve a character. k = -1 for the boss, else the sub-boss index. Returns everything the screens and the battle need. */
function bossChar(z,k){const d=bossData(z),isBoss=k<0,c=(isBoss?d.boss:(d.subs||[])[k])||{},lead=isBoss?z.lv[1]:bossSubLv(z,k);
  const seed=c.portrait&&c.portrait.seed?c.portrait.seed:z.id+(isBoss?'-boss':'-sub-'+k);
  const team=(c.team&&c.team.length?c.team:bossAutoTeam(z,lead,isBoss,seed)).map(([sp,lv])=>[bossFit(sp,lv),lv]);
  return {z,k,isBoss,n:c.n||(isBoss?'Warden of '+z.n:z.n+' challenger'+(bossSubCount(z)>1?' '+(k+1):'')),
    title:c.title||'',rank:c.rank||(isBoss?'Region boss':'Sub-boss'),seed,parts:(c.portrait&&c.portrait.parts)||{},school:bossSchool(z),
    team,lead,edge:c.edge||1,line:c.line||'',gift:isBoss?c.gift||null:null,glints:c.glints||(isBoss?Math.round(lead*11):10+Math.round(lead*4)),stub:!!c.stub||!c.n}}
/* progress */
function subBeaten(z,k){return !!(S.cleared[z.id]||(S.subWins&&S.subWins[z.id]&&S.subWins[z.id][k]))}
const subsLeft=z=>Array.from({length:bossSubCount(z)},(_,k)=>k).filter(k=>!subBeaten(z,k));
const bossBeaten=(z,k)=>k<0?!!S.cleared[z.id]:subBeaten(z,k);
const bossName=z=>bossChar(z,-1).n;
/* Is the evolution gate for a creature that evolves at level L open? Gate = the boss of the region whose band holds L. */
function evoGateOpen(L){const r=bossRegions().find(r=>!r.locked&&r.lv[0]<=L&&L<=r.lv[1]);return !r||!!S.cleared[r.id]}

/* ---- battle hooks (one line each in battle.js) ---- */
const bossIntro=cfg=>cfg.who?`${cfg.who.n} wants a word. With creatures.`:`${bossName(cfg.zone)} wants a word. With creatures.`;
const bossFoeName=b=>b.who?b.who.n:bossName(b.zone);
function bossPay(b){const w=b.who||bossChar(b.zone,-1);return w.glints*(bossBeaten(b.zone,w.k)?BOSS_REMATCH:1)}
/* Records the win. Returns the gift creature id on a first boss clear that carries one (the gift stays one-time), else ''. */
function bossWin(b){const z=b.zone,w=b.who||bossChar(z,-1);
  if(!w.isBoss){S.subWins=S.subWins||{};const m=S.subWins[z.id]=S.subWins[z.id]||{};if(!m[w.k])m[w.k]=Date.now();return ''}
  if(S.cleared[z.id])return '';S.cleared[z.id]=Date.now();
  if(w.gift&&!S.owned[w.gift]){const g=newCreature(w.gift,8);S.crea.push(g);if(S.party.length<3)S.party.push(g.id);return g.id}return ''}

/* ---- screens ---- */
const bossRegion=id=>bossRegions().find(r=>r.id===id);
function bossFight(id,k){const z=bossRegion(id),w=bossChar(z,k);beginBattle({kind:'boss',zone:z,who:w,foes:w.team.map(([sp,lv])=>({sp,lv,edge:w.edge}))})}
function bossStatus(z,k){if(bossBeaten(z,k))return {t:'Beaten · rematch',ok:true};if(k<0&&subsLeft(z).length)return {t:`Beat ${subsLeft(z).length===1?'the sub-boss':'all sub-bosses'} first`,ok:false};return {t:'Ready',ok:true}}
/* Sub-boss and boss rows for the region sheet on the map (screens/map.js). playable: the region can be fought in today
   (it has wild creatures); otherwise the rows show without buttons. Tapping a row opens the challenge screen. */
function bossRowsHtml(z,playable){ptCSS();const n=bossSubCount(z);
  const row=k=>{const w=bossChar(z,k),st=bossStatus(z,k),can=playable&&st.ok;return `<button class="item mfoe" data-bk="${k}" ${can?'':'disabled'} style="text-align:left;width:100%"><span class="ic" style="width:46px;height:55px;padding:0;overflow:hidden;border-radius:8px;flex:none">${portrait(w)}</span><span class="grow"><div class="ds" style="text-transform:uppercase;letter-spacing:.06em;font-size:11px">${esc(w.rank)}</div><div class="nm">${esc(w.n)} <span class="mono muted" style="font-size:12px">Lv ${w.lead}</span></div><div class="ds">${bossBeaten(z,k)?'✓ ':''}${playable?st.t:'Opens with the region'}</div></span></button>`};
  return `<div class="mh">Sub-boss${n>1?'es':''} <span class="mono muted" style="font-weight:400">${n-subsLeft(z).length}/${n}</span></div><div class="list">${Array.from({length:n},(_,k)=>row(k)).join('')}</div>
    <div class="mh">Boss</div><div class="list">${row(-1)}</div><p class="muted" style="font-size:12.5px;margin:6px 0 0">Beat every sub-boss to reach the boss. Rematches pay ${Math.round(BOSS_REMATCH*100)} percent.</p>`}
/* Click handler for those rows; returns true when it handled the click */
function bossRowClick(e,z,sheet){const b=e.target.closest('[data-bk]');if(!b)return false;if(!b.disabled){sheet.remove();bossChallenge(z.id,+b.dataset.bk)}return true}
/* Challenge screen: portrait, name, title, rank, their team, the pay, and the party's care warnings */
function bossChallenge(id,k){const z=bossRegion(id),w=bossChar(z,k),again=bossBeaten(z,k),pay=Math.round(w.glints*(again?BOSS_REMATCH:1));
  const ps=S.party.map(byId).filter(Boolean),awake=ps.filter(c=>!c.sleeping);
  const warn=c=>c.sleeping?'Asleep, sits this one out':(careOf(c).filter(id=>STATUS[id].bad).map(id=>STATUS[id].i+' '+STATUS[id].lbl).join(' · ')||'Ready');
  const bad=ps.filter(c=>c.sleeping||careOf(c).some(id=>STATUS[id].bad)).length;
  const foe=([sp,lv])=>`<span style="display:inline-flex;flex-direction:column;align-items:center;width:64px"><span class="ic pic" style="width:52px;height:52px">${S.seen[sp]?draw(sp,'fierce'):'<span class="muted" style="font-size:24px">?</span>'}</span><span class="mono" style="font-size:11.5px">${S.seen[sp]?esc(SP[sp].n):'???'} · Lv ${lv}</span></span>`;
  const el=openSheet(`<div style="max-width:150px;margin:0 auto 6px">${portraitCard(w)}</div>
    ${w.line?`<p style="margin:4px 0 8px;text-align:center"><i>"${esc(w.line)}"</i></p>`:''}
    <div class="row" style="justify-content:center;gap:6px;margin-bottom:8px">${w.team.map(foe).join('')}</div>
    ${w.edge>1?`<p class="center" style="margin:0 0 6px;font-size:13px">Trained: their creatures have ${Math.round((w.edge-1)*100)} percent more HP, Attack and Defence.</p>`:''}
    <p class="muted center" style="margin:0 0 10px;font-size:13px">${again?`Rematch pays ${pay} glints (${Math.round(BOSS_REMATCH*100)} percent).`:`Pays ${pay} glints.`}${w.isBoss&&!again?' Opens the next region.':''}</p>
    <div class="ds" style="font-weight:600;margin-bottom:4px">${bad?'Your party: check before you go':'Your party'}</div>
    <div class="list" style="margin-bottom:12px">${ps.map(c=>`<div class="item"><span class="ic pic">${draw(c.sp,c.sleeping?'sleep':moodOf(c).k)}</span><span class="grow"><div class="nm">${esc(c.name)} <span class="mono muted" style="font-size:12px">Lv ${c.lv}</span></div><div class="ds">${warn(c)}</div></span></div>`).join('')||'<div class="muted">Your party is empty.</div>'}</div>
    <div class="row">${awake.length?`<button class="btn pri grow" data-go>${bad?'Challenge anyway':'Challenge'}</button>`:''}<button class="btn grow" data-ed>Edit party</button><button class="btn" data-close>Not now</button></div>`);
  el.addEventListener('click',e=>{if(e.target.closest('[data-close]')){el.close();return}
    if(e.target.closest('[data-ed]')){el.close();partyEditor();return}
    if(e.target.closest('[data-go]')){el.remove();bossFight(id,k)}})}
