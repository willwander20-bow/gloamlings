// Checks the spawn engine (src/js/spawn.js) against the B3 acceptance lines, with the game's own data.
//   node tools/spawn-check.js          prints a summary per region and fails on any broken rule
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm');
const SRC=path.join(__dirname,'..','src');
const man=JSON.parse(fs.readFileSync(path.join(SRC,'manifest.json'),'utf8'));
const files=man.script.filter(f=>f.startsWith('data/')).concat(['js/rules.js','js/spawn.js']);
const ctx=vm.createContext({console});
vm.runInContext(files.map(f=>fs.readFileSync(path.join(SRC,f),'utf8')).join('\n;\n'),ctx);
const G=k=>vm.runInContext(k,ctx);
const SP=G('SP'),odds=G('spawnOdds'),wild=G('spawnWild'),egg=G('spawnEgg'),regs=G('spRegions()'),gateOf=G('spGateRegion'),evoLv=G('spEvoLv');
let fail=0;const bad=m=>{fail++;console.log('FAIL',m)};
let seed=7;const rng=()=>(seed=(seed*16807)%2147483647)/2147483647;
const all=Object.fromEntries(regs.map(r=>[r.id,1]));
for(const r of regs.filter(r=>r.ord)){
  for(const t of ['day','night'])for(const [cn,cl] of [['none',{}],['all',all]]){
    const o=odds(r.id,{time:t,cleared:cl}),sum=o.reduce((a,x)=>a+x.p,0);
    if(Math.abs(sum-1)>1e-9)bad(`${r.id} odds sum ${sum}`);
    for(const x of o){const g=gateOf(evoLv(x.id));
      if(g&&!cl[g.id])bad(`${r.id}: ${x.id} spawns before ${g.id} is beaten`);
      if(g&&x.lv[0]<evoLv(x.id))bad(`${r.id}: ${x.id} can spawn at ${x.lv[0]}, below its evolution level ${evoLv(x.id)}`);
      if(SP[x.id].legend||SP[x.id].special)bad(`${r.id}: ${x.id} is legendary/special`)}
    if(cn==='all'){const dom=Object.keys(SP).filter(k=>SP[k].sc===r.sc&&!SP[k].legend&&!SP[k].special);
      for(const k of dom)if(!o.some(x=>x.id===k))bad(`${r.id}: dominant ${k} missing with all bosses beaten`)}
    if(t==='day'&&cn==='all'){const g={};o.forEach(x=>g[x.grp]=(g[x.grp]||0)+x.p);
      console.log(r.ord,r.id.padEnd(12),r.sc.padEnd(10),Object.entries(g).map(([k,v])=>k+' '+(v*100).toFixed(1)).join('  '))}}
  // night shift: shadow+hollow+dream share up at night, light+wild up by day
  const sh=(t,ss)=>odds(r.id,{time:t,cleared:all}).filter(x=>ss.includes(x.sc)).reduce((a,x)=>a+x.p,0);
  if(!(sh('night',['shadow','hollow','dream'])>sh('day',['shadow','hollow','dream'])))bad(`${r.id}: night does not favour Shadow/Hollow/Dream`);
  if(!(sh('day',['light','wild'])>sh('night',['light','wild'])))bad(`${r.id}: day does not favour Light/Wild`);
  // later stages rarer within each line (all bosses beaten, same region)
  const o=odds(r.id,{time:'day',cleared:all}),p=Object.fromEntries(o.map(x=>[x.id,x.p]));
  for(const k in SP)if(SP[k].evo&&p[k]!=null&&p[SP[k].evo]!=null&&!(p[SP[k].evo]<p[k]))bad(`${r.id}: ${SP[k].evo} not rarer than ${k}`);
  // draws stay in band; eggs first stage only
  for(let i=0;i<400;i++){const w=wild(r.id,{time:'day',cleared:{},rng});const x=o.find(y=>y.id===w.sp);
    if(w.lv<r.lv[0]||w.lv>r.lv[1])bad(`${r.id}: ungated draw ${w.sp} at Lv ${w.lv} outside band`);
    const e=egg(r.id,{time:'night',cleared:all,rng});if(SP[e].s!==1)bad(`${r.id}: egg ${e} is stage ${SP[e].s}`)}
}
// a gated creature at its own level in an early region
const m=odds('reed',{time:'day',cleared:all}).find(x=>x.id==='mossback');
console.log('mossback in reed, all beaten:',m&&m.lv.join('-'));
if(!m||m.lv[0]<36)bad('mossback should spawn at 36+ in Reedbank once Stormcrown is beaten');
// rarity order within a school (first stages): Common above Uncommon above Rare
const rr=odds('reed',{time:'day',cleared:{}}).filter(x=>x.sc==='wild');
console.log('reed wild day, nothing beaten:',rr.map(x=>x.id+' '+(x.p*100).toFixed(1)).join(', '));
console.log(fail?fail+' failures':'all spawn checks pass');process.exit(fail?1:0);
