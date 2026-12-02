/* ============ evolution ============ */
/* Requirements per species (evoLv, evoBond) plus the school's condition from EVO_COND.
   Progress sits on the creature as c.ev and is reset when it evolves. */
function evNew(){return {sleep:0,wins:0,care:0,careBest:0,careDay:0,night:0,seen:{},grand:false}}
/* A creature without c.ev comes from a save made before evolution requirements existed.
   If it had already met the 1.x rule for its stage, it keeps the right to evolve (grand). */
function evT(c){if(!c.ev||typeof c.ev!=='object'){const sp=SP[c.sp],o=sp&&EVO_OLD[sp.s];c.ev=evNew();c.ev.grand=!!(sp&&sp.evo&&o&&c.lv>=o.lv&&c.bond>=o.bond)}return c.ev}
function evCond(sp){const k=EVO_COND[sp.sc];if(!k)return null;return {k:k.k,n:k.n,need:sp.evoN??k.need[sp.s]??k.need[1]}}
const prevoOf=id=>ORDER.find(k=>SP[k].evo===id);
/* the lowest level a wild one of this species turns up at: the level its line evolves into it */
function wildFloor(id){const sp=SP[id];if(sp.s<2)return 1;const p=prevoOf(id);return p&&SP[p].evoLv?SP[p].evoLv:EVO_WILD_MIN[sp.s]||1}
/* Every requirement for the next stage: what it is, what the creature has, whether it is met,
   and whether Silas has noticed it yet. Noticed stays noticed (c.ev.seen). */
function evoReqs(c){const sp=SP[c.sp];if(!sp||!sp.evo)return null;const t=evT(c),L=sp.evoLv||MAX_LV,Bd=sp.evoBond||0,rows=[];
  const lvOk=c.lv>=L,bdOk=c.bond>=Bd;
  rows.push({id:'lv',n:'Level '+L,have:'Lv '+c.lv,met:lvOk,see:lvOk||c.lv>=Math.ceil(L*EVO_SEE.lv)});
  rows.push({id:'bond',n:'Bond '+Bd,have:'now '+Math.floor(c.bond),met:bdOk,see:bdOk||c.bond>=Bd*EVO_SEE.bond});
  const cd=evCond(sp);
  if(cd){const h=cd.k==='sleep'?t.sleep:cd.k==='wins'?t.wins:cd.k==='care'?t.careBest:t.night,met=h>=cd.need;
    const txt={sleep:[cd.need+' hours of real sleep',Math.floor(h*10)/10+' so far'],
      wins:[cd.need+' battle wins',h+' so far'],
      care:['Fed or played with '+cd.need+' days running','best run '+h],
      night:['A level-up after dark, at level '+L+' or above',met?'done':'not yet']}[cd.k];
    rows.push({id:'cond',n:txt[0],have:txt[1],met,see:met||(lvOk&&bdOk)||(cd.k==='night'?lvOk:cd.k==='care'?h>=2:h>=1)})}
  for(const r of rows){if(r.see)t.seen[r.id]=1;r.see=!!t.seen[r.id]}
  return rows}
function canEvolve(c){const sp=SP[c.sp];if(!sp||!sp.evo||moodOf(c).label==='Sulking')return false;if(evT(c).grand)return true;return evoReqs(c).every(r=>r.met)}
/* one line for Home: only what has been discovered */
function evoHint(c){const rows=evoReqs(c);if(!rows)return null;
  if(evT(c).grand||rows.every(r=>r.met))return 'Ready, but it needs to be in a good mood';
  const open=rows.filter(r=>r.see&&!r.met),hid=rows.some(r=>!r.see);
  if(!open.length)return hid?'Too early to tell what it will take to evolve. Silas is watching':null;
  return 'To evolve it still needs: '+open.map(r=>r.id==='cond'?r.n.charAt(0).toLowerCase()+r.n.slice(1):r.n.toLowerCase()).join(', ')+(hid?', and something Silas has not worked out yet':'')}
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
function evoWon(c){evT(c).wins++}
function evoCared(c){const t=evT(c),d=dayNum(todayKey());if(t.careDay===d)return;t.care=t.careDay===d-1?t.care+1:1;t.careDay=d;t.careBest=Math.max(t.careBest,t.care)}
function evoLevelled(c){const sp=SP[c.sp];if(sp&&sp.evo&&isNight()&&c.lv>=(sp.evoLv||MAX_LV))evT(c).night=1}
function evoReset(c){c.ev=evNew()}
