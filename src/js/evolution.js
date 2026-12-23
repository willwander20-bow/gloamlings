/* ============ evolution ============ */
/* Requirements per species (evoLv, evoBond) plus the school's condition from EVO_COND.
   Progress sits on the creature as c.ev and is reset when it evolves. */
function evNew(){return {sleep:0,wins:0,care:0,careBest:0,careDay:0,night:0,luck:0,home:Date.now(),awayBest:0,homeB:0,roam:{},exact:0,famish:0,seen:{},grand:false}}
/* A creature without c.ev comes from a save made before evolution requirements existed.
   If it had already met the 1.x rule for its stage, it keeps the right to evolve (grand).
   Fields added later are filled in so older c.ev objects keep working. */
function evT(c){if(!c.ev||typeof c.ev!=='object'){const sp=SP[c.sp],o=sp&&EVO_OLD[sp.s];c.ev=evNew();c.ev.grand=!!(sp&&sp.evo&&o&&c.lv>=o.lv&&c.bond>=o.bond)}
  else{const n=evNew();for(const k in n)if(c.ev[k]==null)c.ev[k]=n[k]}return c.ev}
function evCond(sp){const k=EVO_COND[sp.sc];if(!k)return null;return {k:k.k,need:sp.evoN??k.need[sp.s]??k.need[1]}}
const prevoOf=id=>ORDER.find(k=>SP[k].evo===id);
/* the lowest level a wild one of this species turns up at: the level its line evolves into it */
function wildFloor(id){const sp=SP[id];if(sp.s<2)return 1;const p=prevoOf(id);return p&&SP[p].evoLv?SP[p].evoLv:EVO_WILD_MIN[sp.s]||1}
const atHome=c=>S.party.includes(c.id)||c.id===S.active;
/* best Den stretch in days. t.home is reset on every tick while it is home, so now-home is the current
   stretch (or the one that just ended, if it was brought home since the last tick). */
function awayDays(c){const t=evT(c);return Math.max(t.awayBest,(Date.now()-t.home)/864e5)}
const isDaylight=()=>dayPhase()==='day';
/* regions: the region list is REGIONS once the region data model lands, ZONES until then */
const evRegions=()=>REGIONS;
/* home region of a school: the region whose sc matches it, else the approved page's mapping */
function homeRegion(sc){const r=evRegions().find(z=>z.sc===sc);return r?r.id:(EVO_HOME[sc]||[])[0]||null}
function regionName(id){const r=evRegions().find(z=>z.id===id);return r?r.n:(Object.values(EVO_HOME).find(h=>h[0]===id)||[,id])[1]}
/* The school condition: [requirement text, progress text, met, progress worth noticing].
   lvOk/bdOk are whether level and bond are already met. */
function condRow(c,cd,L,lvOk,bdOk){const t=evT(c),N=cd.need,f1=x=>Math.floor(x*10)/10;
  switch(cd.k){
   case 'sleep':return [N+' hours of real sleep',f1(t.sleep)+' so far',t.sleep>=N,t.sleep>=1];
   case 'wins':return [N+' battle wins',t.wins+' so far',t.wins>=N,t.wins>=1];
   case 'care':return ['Fed or played with '+N+' days running','best run '+t.careBest,t.careBest>=N,t.careBest>=2];
   case 'night':return [(N===1?'A level-up':N+' level-ups')+' after dark, at level '+L+' or above',t.night+' so far',t.night>=N,t.night>=1];
   case 'luck':return ['Something unpredictable, after a win','not yet',t.luck>=1,lvOk&&bdOk];
   case 'away':{const d=awayDays(c);return [N+' days in a row left alone in the Den',f1(d)+' days at best',d>=N,d>=1]}
   case 'homeb':{const h=regionName(homeRegion(SP[c.sp].sc));return [N+' wins in '+h+', its home ground, with it in the party',t.homeB+' so far',t.homeB>=N,t.homeB>=1]}
   case 'roam':{const ks=Object.keys(t.roam),n=ks.length;return ['Wild encounters in '+N+' different regions, with it in the party'+(n&&n<N?' (so far: '+ks.map(regionName).join(', ')+')':''),n+' so far',n>=N,n>=1]}
   case 'exact':return [N+' battle wins with four moves set, every one of them '+SC[SP[c.sp].sc].n,t.exact+' so far',t.exact>=N,t.exact>=1];
   case 'famish':return [N+' battle wins while Hungry',t.famish+' so far',t.famish>=N,t.famish>=1];
   case 'light':{const ok=!!c.favKnown,day=isDaylight();return ['Its favourite food found, then evolve in daylight (8 am to 5 pm)',!ok?'favourite unknown':day?'':'wait for daylight',ok&&day,ok]}
  }
  return ['','',true,false]}
/* Every requirement for the next stage: what it is, what the creature has, whether it is met,
   and whether Silas has noticed it yet. Noticed stays noticed (c.ev.seen). */
function evoReqs(c){const sp=SP[c.sp];if(!sp||!sp.evo)return null;const t=evT(c),L=sp.evoLv||MAX_LV,Bd=sp.evoBond||0,rows=[];
  const lvOk=c.lv>=L,bdOk=c.bond>=Bd;
  rows.push({id:'lv',n:'Level '+L,have:'Lv '+c.lv,met:lvOk,see:lvOk||c.lv>=Math.ceil(L*EVO_SEE.lv)});
  rows.push({id:'bond',n:'Bond '+Bd,have:'now '+Math.floor(c.bond),met:bdOk,see:bdOk||c.bond>=Bd*EVO_SEE.bond});
  const cd=evCond(sp);
  if(cd){const [n,have,met,prog]=condRow(c,cd,L,lvOk,bdOk);rows.push({id:'cond',n,have,met,see:met||prog||(lvOk&&bdOk)})}
  for(const r of rows){if(r.see)t.seen[r.id]=1;r.see=!!t.seen[r.id]}
  return rows}
function canEvolve(c){const sp=SP[c.sp];if(!sp||!sp.evo||c.trip||nestAway(c)||moodOf(c).label==='Sulking')return false;if(evT(c).grand)return true;return evoReqs(c).every(r=>r.met)}
/* one line for Home: only what has been discovered */
function evoHint(c){const rows=evoReqs(c);if(!rows)return null;
  if(evT(c).grand||rows.every(r=>r.met))return 'Ready, but it needs to be in a good mood';
  const open=rows.filter(r=>r.see&&!r.met),hid=rows.some(r=>!r.see);
  if(!open.length)return hid?'Too early to tell what it will take to evolve. Silas is watching':null;
  return 'To evolve it still needs: '+open.map(r=>r.n.charAt(0).toLowerCase()+r.n.slice(1)).join('; ')+(hid?'; and something Silas has not worked out yet':'')}
/* the Den detail block: discovered requirements with progress */
function evoBlock(c){const rows=evoReqs(c);if(!rows)return '';const t=evT(c);
  let body;
  if(canEvolve(c))body=`<div><b>Ready to evolve.</b> ${c.id===S.active?'Do it from Home.':'Bring it home to do it.'}</div>`;
  else if(t.grand)body='<div>It met the old rules before they changed, so it can evolve once it is in a better mood.</div>';
  else{const seen=rows.filter(r=>r.see),hid=rows.length-seen.length;
    body=seen.map(r=>`<div class="er${r.met?' ok':''}"><span class="ck" aria-hidden="true">${r.met?'✓':'○'}</span><span class="grow">${r.n}</span><span class="mono muted">${r.met?'met':r.have}</span></div>`).join('')
      +(hid?`<div class="muted">${seen.length?'Silas has not worked out the rest yet.':'Too early to tell what it will take. Silas is watching.'}</div>`:'')}
  return `<div class="evreq" aria-label="Evolution requirements"><div class="eh">Evolution</div>${body}</div>`}
/* ---- progress hooks ---- */
function evoSlept(c,h){if(h>0)evT(c).sleep+=h}
/* a battle win it fought in; for Rune, also whether its four moves were all its school's; for Hollow, whether it was Hungry
   (call before the win's own belly cost); for Chaos, once level and bond are met, a 1 in N roll */
function evoWon(c){const t=evT(c),sp=SP[c.sp];t.wins++;
  const mv=(c.moves||[]).filter(k=>MV[k]);if(sp&&mv.length===4&&mv.every(k=>MV[k].sc===sp.sc))t.exact++;
  if(c.belly<CARE.hungry.belly)t.famish++;
  const cd=sp&&sp.evo&&evCond(sp);
  if(cd&&cd.k==='luck'&&!t.luck&&c.lv>=(sp.evoLv||MAX_LV)&&c.bond>=(sp.evoBond||0)&&Math.random()<1/cd.need)t.luck=1}
function evoCared(c){const t=evT(c),d=dayNum(todayKey());if(t.careDay===d)return;t.care=t.careDay===d-1?t.care+1:1;t.careDay=d;t.careBest=Math.max(t.careBest,t.care)}
function evoLevelled(c){const sp=SP[c.sp];if(sp&&sp.evo&&isNight()&&c.lv>=(sp.evoLv||MAX_LV))evT(c).night++}
/* A battle won in region rid: party members whose home it is count one (Ancestral). Called from victory only:
   losses and fleeing don't count, so it can't be farmed by losing (battle stakes, 2026-12-03). */
function evoBattled(party,rid){for(const c of party){if(!c)continue;const sp=SP[c.sp],cd=sp&&sp.evo&&evCond(sp);if(cd&&cd.k==='homeb'&&homeRegion(sp.sc)===rid)evT(c).homeB++}}
/* A wild encounter in region rid: every party member notes the region (Wild). */
function evoEncounter(party,rid){if(!rid)return;for(const c of party){if(!c)continue;const sp=SP[c.sp],cd=sp&&sp.evo&&evCond(sp);if(cd&&cd.k==='roam')evT(c).roam[rid]=1}}
/* called from tick: while in the party or at home, close any Den stretch and restart the clock */
function evoAway(c){if(!atHome(c))return;const t=evT(c),now=Date.now();t.awayBest=Math.max(t.awayBest,(now-t.home)/864e5);t.home=now}
function evoReset(c){c.ev=evNew()}
