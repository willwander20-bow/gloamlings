/* ============ status engine ============
   Statuses live on battle fighters (mkB objects) as b.sts=[{id,left,stacks,fresh,mv}], never on saved creatures.
   Moves apply them with st:{id,ch,self} (ch = percent chance, default 100; self targets the user);
   fx:'cleanse' clears the user's afflictions. Status data is in data/statuses.js. */
const stDef=id=>STATUS[id];
const stHas=(b,id)=>b.sts.find(s=>s.id===id)||null;
const stFlag=(b,k)=>b.sts.some(s=>STATUS[s.id][k]);
const stTxt=(s,k,b)=>{const t=STATUS[s.id].txt[k];return t?t.replace('{n}',b.name).replace('{mv}',s.mv?MV[s.mv].n:'a move'):''};
function stImmune(b,id){const im=STATUS[id].immune||[];return im.includes(b.t)||(b.sc&&im.includes(b.sc))}
function stMul(b,k){let v=1;for(const s of b.sts){const m=STATUS[s.id].mod;if(m&&m[k])v*=m[k]}return v}
const stTrapped=b=>stFlag(b,'trap');
const stSealed=(b,mk)=>b.sts.some(s=>STATUS[s.id].seal&&s.mv===mk);
const stBad=b=>b.sts.filter(s=>STATUS[s.id].bad&&!STATUS[s.id].care);
// What applying would do: 'immune', 'ignored' (already on and does not stack further), or 'ok'
function stWould(b,id){if(b.hp<=0)return 'ignored';if(stImmune(b,id))return 'immune';const d=STATUS[id],s=stHas(b,id);if(!s)return 'ok';
  if(d.stack==='ignore')return 'ignored';if(d.stack==='stack'&&s.stacks>=(d.max||1))return 'ignored';if(d.stack==='extend'&&s.left>=(d.max||d.dur[1]))return 'ignored';return 'ok'}
function stStrip(b){let n=0;if(b.st.atk>0){b.st.atk=0;n++}if(b.st.def>0){b.st.def=0;n++}if(b.guard){b.guard=false;n++}const keep=b.sts.filter(s=>STATUS[s.id].bad||STATUS[s.id].care);n+=b.sts.length-keep.length;b.sts=keep;return n}
async function stApply(b,id){const d=STATUS[id];const w=stWould(b,id);
  if(w==='immune'){await say(`${b.name} shrugs off ${d.n}.`,650);return false}
  if(w==='ignored'){await say(`${b.name} is already ${d.lbl.toLowerCase()}.`,600);return false}
  let s=stHas(b,id);const turns=rnd(d.dur[0],d.dur[1]);
  if(!s){s={id,left:turns,stacks:1,fresh:true};
    if(d.seal){const ok=b.moves.filter(k=>!stSealed(b,k));s.mv=ok.includes(b.last)?b.last:pick(ok)}
    b.sts.push(s)}
  else if(d.stack==='stack'){s.stacks++;s.left=turns;s.fresh=true}
  else if(d.stack==='extend'){s.left=Math.min(d.max||d.dur[1],s.left+turns)}
  else{s.left=turns;s.fresh=true}
  SFX.weak();if(paintHud&&B)paintHud();await say(stTxt(s,'on',b)+(s.stacks>1?` (×${s.stacks})`:''),750);
  if(d.onApply==='strip'){const n=stStrip(b);paintHud();if(n)await say(`${b.name} loses its edge.`,650)}
  return true}
async function stRemove(b,s){b.sts=b.sts.filter(x=>x!==s);paintHud();const t=stTxt(s,'off',b);if(t)await say(t,650)}
async function stCleanse(b){const bad=stBad(b);if(!bad.length){await say(`${b.name} had nothing to shake off.`,600);return 0}b.sts=b.sts.filter(s=>!bad.includes(s));paintHud();SFX.buff();await say(`${b.name} shakes everything off.`,700);return bad.length}
// Before a fighter acts: may lose the turn or ignore orders. Returns {skip} or {mv} (a replacement move) or {}.
async function stBefore(b,mk){
  for(const s of b.sts){const d=STATUS[s.id];if(d.skip&&Math.random()<d.skip){await say(stTxt(s,'skip',b),750);return {skip:true}}}
  for(const s of b.sts){const d=STATUS[s.id];const ig=s.ig??d.ignore;if(ig&&Math.random()<ig){const ok=b.moves.filter(k=>k!==mk&&!stSealed(b,k));if(ok.length){await say(stTxt(s,'ignore',b),650);return {mv:pick(ok)}}}}
  return {}}
// End of round for the fighter that is out: damage over time, then turns count down.
async function stTick(b){if(b.hp<=0)return;
  for(const s of b.sts.slice()){const d=STATUS[s.id];if(!d.tick||b.hp<=0)continue;const amt=Math.max(1,Math.round(b.maxHp*Math.abs(d.tick)*s.stacks));
    if(d.tick>0){b.hp=Math.max(0,b.hp-amt);fx($(b.isP?'#fme':'#ffoe'),'shake');floatDmg(b.isP?'me':'foe','-'+amt)}else{b.hp=Math.min(b.maxHp,b.hp+amt);floatDmg(b.isP?'me':'foe','+'+amt)}
    paintHud();await say(stTxt(s,'tick',b)||`${b.name} feels ${d.lbl.toLowerCase()}.`,600)}
  if(b.hp<=0)return;
  for(const s of b.sts.slice()){if(STATUS[s.id].care)continue;if(s.fresh){s.fresh=false;continue}if(--s.left<=0)await stRemove(b,s)}
  paintHud()}
function stChips(b){if(!b.sts.length)return '';return `<div class="sts">${b.sts.map(s=>{const d=STATUS[s.id];return `<span class="stc${d.bad?'':' good'}" title="${esc(d.n)}${s.mv?': '+esc(MV[s.mv].n):''}${d.care?'':`, ${s.left} turn${s.left===1?'':'s'}`}"><i aria-hidden="true">${d.i}</i>${esc(d.lbl)}${s.stacks>1?' ×'+s.stacks:''}${d.care?'':`<small class="mono">${s.left}</small>`}</span>`}).join('')}</div>`}
// Debug hook, from the browser console during a battle: dbgStatus('foe','bleed') or dbgStatus('me','sleep')
async function dbgStatus(side,id){if(!B||!STATUS[id])return 'no battle or unknown status';const b=side==='me'?cur():foe();const busy=B.busy;B.busy=true;const r=await stApply(b,id);paintHud();B.busy=busy;if(!busy)mainMenu();return r}
// A move's status rider, after it hits (or, for a status-only move, after it lands)
async function stFromMove(a,d,m){const t=m.st.self?a:d;if(t.hp<=0)return;if(Math.random()*100<(m.st.ch??100))await stApply(t,m.st.id)}
// Foe AI: how much a move is worth given statuses on both sides; v is the base weight
function stWeigh(f,p,v,x){
  if(v.fx==='cleanse')return stBad(f).length?2.5:.05;
  if((v.fx==='focus'||v.fx==='guard')&&stFlag(f,'noBuff'))return .05;
  if(!v.st)return x;const tg=v.st.self?f:p,w=stWould(tg,v.st.id),sd=STATUS[v.st.id];
  if(w!=='ok')return v.p?x:.02;
  let y=v.p?x*(1+.4*(v.st.ch??100)/100):1.2;
  if(sd.onApply==='strip'){const gain=Math.max(0,tg.st.atk)+Math.max(0,tg.st.def)+(tg.guard?1:0)+tg.sts.filter(s=>!STATUS[s.id].bad).length;y*=gain?1+gain:.6}
  return y}
/* ============ care in battle ============
   careOf(c) lists the care statuses a saved creature would bring into a fight right now (used by the Trials warning too).
   careApply(b) puts them on a party fighter at the start of a fight. Numbers live in CARE (data/statuses.js). */
const groggyDue=c=>!!(c.wokeAt&&!c.sleeping&&Date.now()-c.wokeAt<CARE.groggyMin*6e4);
function careOf(c){const o=[];if(c.sleeping)return o;
  if(c.belly<CARE.hungry.belly)o.push('hungry');if(c.energy<CARE.tired.energy)o.push('tired');if(c.joy<CARE.sulky.joy)o.push('sulky');
  if(!o.length&&Math.min(c.belly,c.joy,c.energy)>=CARE.radiant.all)o.push('radiant');
  if(groggyDue(c))o.push('groggy');return o}
const sulkyChance=c=>CARE.sulky.cap*(1-clamp(c.bond,0,100)/100*CARE.sulky.bondCut);
function careApply(b){const c=b.ref;for(const id of careOf(c)){const d=STATUS[id],s={id,left:0,stacks:1,fresh:false};
    if(id==='sulky')s.ig=sulkyChance(c);if(!d.care){s.left=rnd(d.dur[0],d.dur[1]);s.fresh=true}b.sts.push(s)}}
// "Mossbun is hungry and tired." for the battle log; '' when nothing is on
function careLine(b){const ls=b.sts.filter(s=>STATUS[s.id].care||s.id==='groggy').map(s=>STATUS[s.id].lbl.toLowerCase());if(!ls.length)return '';
  return `${b.name} is ${ls.length>1?ls.slice(0,-1).join(', ')+' and '+ls[ls.length-1]:ls[0]}.`}
