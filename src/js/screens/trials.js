/* ============ TRIALS ============ */
function zoneOpen(i){return regionOpen(ZONES[i],S.cleared)}
function renderTrials(m){renderMap(m)} /* the continent map (screens/map.js) replaces the zone list */
const isNight=()=>{const p=dayPhase();return p==='dusk'||p==='night'};
function wildSpec(z){return spawnWild(z,{time:new Date(),cleared:S.cleared})} /* odds, gates and levels: js/spawn.js */
function legendChance(){const n=S.streak?S.streak.n:0;return Math.min(2.5,.5+.2*Math.max(0,n-1))}
function startWild(i){fightGate('wild',()=>startWildNow(i))}
/* Legendaries you have in the Den don't turn up again (release one and it can come back); with both, none do. */
const legendsLeft=()=>ORDER.filter(id=>SP[id].legend&&!S.crea.some(c=>c.sp===id)); /* what a hound does when it turns up: js/story.js */
function startWildNow(i){const z=ZONES[i],all=legendsLeft(),story=storyWild(z,all),ls=all.filter(houndLoose);if(story)return beginBattle(Object.assign({kind:'wild',zone:z},story));
  const leg=ls.length&&Math.random()*100<legendChance(),old=leg?null:elderWild(z);if(old)return beginBattle(Object.assign({kind:'wild',zone:z},old));
  const spec=leg?{sp:pick(ls),lv:legendLv(z)}:wildSpec(z);beginBattle({kind:'wild',zone:z,foes:[spec]})}
const LEGEND_SILAS={ashmere:'Silas, from somewhere behind you: "Do not move. Do not blink. That is not a wild thing. That is a story, and it has noticed you."',jaxen:'Silas, from somewhere behind you: "Ah. The dark one. Do not offer it anything. It will assume the whole pantry was always its idea."'};
function startBoss(i){bossChallenge(ZONES[i].id,-1)} /* bosses and sub-bosses: js/bosses.js */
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
    <div class="foot">${awake.length?`<button class="btn pri grow" data-go>${verb} anyway</button>`:''}<button class="btn grow" data-ed>Edit party</button></div>`);
  el.addEventListener('click',e=>{if(e.target.closest('[data-close]')){el.close();return}
    if(e.target.closest('[data-ed]')){el.close();partyEditor();return}
    if(e.target.closest('[data-go]')){el.remove();go()}})}
