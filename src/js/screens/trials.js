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
function startWild(i){const z=ZONES[i];const spec=Math.random()*100<legendChance()?{sp:pick(['ashmere','jaxen']),lv:Math.min(MAX_LV,Math.max(z.lv[1]+4,22))}:wildSpec(z);beginBattle({kind:'wild',zone:z,foes:[spec]})}
const LEGEND_SILAS={ashmere:'Silas, from somewhere behind you: "Do not move. Do not blink. That is not a wild thing. That is a story, and it has noticed you."',jaxen:'Silas, from somewhere behind you: "Ah. The dark one. Do not offer it anything. It will assume the whole pantry was always its idea."'};
function startBoss(i){const z=ZONES[i];beginBattle({kind:'boss',zone:z,foes:z.boss.team.map(([sp,lv])=>({sp,lv}))})}
