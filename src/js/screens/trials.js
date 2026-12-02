/* ============ TRIALS ============ */
function zoneOpen(i){return i===0||S.cleared[ZONES[i-1].id]}
function renderTrials(m){
  const lead=S.crea.find(c=>c.id===S.party[0])||act();
  m.innerHTML=`<div class="sectionh"><h2>Trials</h2><span class="muted">Lead: ${esc(lead.name)} · Lv ${lead.lv}</span></div><div class="zones">${ZONES.map((z,i)=>{const open=zoneOpen(i);const done=S.cleared[z.id];return `<div class="card zone ${open?'':'locked'}" style="background:linear-gradient(135deg,${z.bg[0]}33,var(--panel) 60%)"><div class="zt"><h3>${z.n}</h3><span class="mono muted">Lv ${z.lv[0]}–${z.lv[1]}</span></div><div class="muted">${z.d}</div>
    <div class="row" style="gap:6px">${[...new Set(z.sp.slice(0,6).map(s=>SP[s].sc))].map(scTag).join('')}${done?'<span class="tag" style="background:var(--good)">Cleared</span>':''}</div>
    ${(isNight()?z.night:z.day)?`<div class="muted" style="font-size:12.5px">${isNight()?'After dark':'By day'}: more ${[...new Set(isNight()?z.night:z.day)].map(id=>S.seen[id]?SP[id].n:'???').join(', ')}</div>`:''}
    ${open?`<div class="row"><button class="btn pri grow" data-wander="${i}">Wander</button><button class="btn grow" data-boss="${i}">${done?'Rematch':'Challenge'} ${z.boss.n}</button></div>`:`<div class="muted">Beat ${ZONES[i-1].boss.n} to open this.</div>`}</div>`}).join('')}</div>
   <p class="muted" style="font-size:13px;margin-top:14px">Every school is strong against two schools and weak to two: see the <button class="btn sm ghost" data-web style="padding:2px 8px">School web</button>. Your party is chosen in the Den. Health restores after every fight, so nothing is lost but dignity.</p>`;
  m.onclick=e=>{if(e.target.closest('[data-web]')){showSchools(act()&&SP[act().sp].sc);return}const w=e.target.closest('[data-wander]'),b=e.target.closest('[data-boss]');if(w)startWild(+w.dataset.wander);if(b)startBoss(+b.dataset.boss)}}
const isNight=()=>{const p=dayPhase();return p==='dusk'||p==='night'};
function wildPool(z){return z.sp.concat((isNight()?z.night:z.day)||[])}
function wildSpec(z){const id=pick(wildPool(z)),sp=SP[id];let lv=rnd(z.lv[0],z.lv[1]);lv=Math.max(lv,Math.min(wildFloor(id),z.lv[1]));/* evolved forms sit no lower than their line evolves, capped at the zone's top until zones move to the 155 scale */return {sp:id,lv:Math.min(lv,MAX_LV)}}
function legendChance(){const n=S.streak?S.streak.n:0;return Math.min(2.5,.5+.2*Math.max(0,n-1))}
function startWild(i){fightGate('wild',()=>startWildNow(i))}
function startWildNow(i){const z=ZONES[i];const spec=Math.random()*100<legendChance()?{sp:pick(['ashmere','jaxen']),lv:Math.min(MAX_LV,Math.max(z.lv[1]+4,22))}:wildSpec(z);beginBattle({kind:'wild',zone:z,foes:[spec]})}
const LEGEND_SILAS={ashmere:'Silas, from somewhere behind you: "Do not move. Do not blink. That is not a wild thing. That is a story, and it has noticed you."',jaxen:'Silas, from somewhere behind you: "Ah. The dark one. Do not offer it anything. It will assume the whole pantry was always its idea."'};
function startBoss(i){fightGate('boss',()=>startBossNow(i))}
function startBossNow(i){const z=ZONES[i];beginBattle({kind:'boss',zone:z,foes:z.boss.team.map(([sp,lv])=>({sp,lv}))})}
/* Pre-fight check for wild fights, sub-bosses and bosses: sleeping members sit out, and care problems
   (hungry, tired, sulky, groggy; see careOf) get a warning first. A party with nothing wrong goes straight in. */
const andList=a=>a.length>1?a.slice(0,-1).join(', ')+' and '+a[a.length-1]:a[0]||'';
function fightGate(kind,go){const ps=S.party.map(byId).filter(Boolean);if(!ps.length)return go();
  const asleep=ps.filter(c=>c.sleeping),awake=ps.filter(c=>!c.sleeping);
  const rows=awake.map(c=>({c,ids:careOf(c).filter(id=>STATUS[id].bad)})).filter(r=>r.ids.length);
  if(awake.length&&!rows.length&&!asleep.length)return go();
  const verb=kind==='boss'?'Challenge':'Wander',needs=[...new Set(rows.flatMap(r=>r.ids))].map(id=>STATUS[id].lbl.toLowerCase());
  const head=!awake.length?'Your whole party is asleep.':rows.length?`${rows.length===1?esc(rows[0].c.name):'Your party'} is ${andList(needs)}. ${verb} anyway?`:`${esc(andList(asleep.map(c=>c.name)))} ${asleep.length>1?'are':'is'} asleep and will sit this one out. ${verb} anyway?`;
  const line=c=>c.sleeping?'Asleep, sits this one out':(careOf(c).filter(id=>STATUS[id].bad).map(id=>STATUS[id].i+' '+STATUS[id].lbl).join(' · ')||'Ready');
  const el=openSheet(`<h3>Before you go</h3><p style="margin:-2px 0 10px">${head}</p>
    <div class="list" style="margin-bottom:12px">${ps.map(c=>`<div class="item"><span class="ic pic">${draw(c.sp,c.sleeping?'sleep':moodOf(c).k)}</span><span class="grow"><div class="nm">${esc(c.name)} <span class="mono muted" style="font-size:12px">Lv ${c.lv}</span></div><div class="ds">${line(c)}</div></span></div>`).join('')}</div>
    ${awake.length?'':'<p class="muted" style="font-size:13px;margin:0 0 10px">Nobody fights in their sleep. Wake someone in the party editor; they\'ll start the fight groggy.</p>'}
    <div class="row">${awake.length?`<button class="btn pri grow" data-go>${verb} anyway</button>`:''}<button class="btn grow" data-ed>Edit party</button><button class="btn" data-close>Not now</button></div>`);
  el.addEventListener('click',e=>{if(e.target.closest('[data-close]')){el.close();return}
    if(e.target.closest('[data-ed]')){el.close();partyEditor();return}
    if(e.target.closest('[data-go]')){el.remove();go()}})}
