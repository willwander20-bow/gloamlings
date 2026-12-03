/* ============ debug: spawn odds ============ */
/* debugOdds('gloam') opens the spawn odds for a region (id or chain index; default the first).
   Pick a region, day or night, and which bosses count as beaten (your save, none, or all).
   Not reachable from the game UI; tap Close to leave. */
function debugOdds(r=0,time,clr='save'){const regs=spRegions().filter(x=>x.ord&&!x.locked);
  let id=typeof r==='number'?(regs[r]||regs[0]).id:r,night=time?time==='night':spNight(new Date()),mode=clr;
  const el=document.createElement('div');el.id='oddsView';el.style.cssText='position:fixed;inset:0;z-index:99;overflow:auto;background:var(--bg);color:var(--ink);padding:12px 12px 40px;font-size:13px';
  const clearedFor=m=>m==='none'?{}:m==='all'?Object.fromEntries(spRegions().map(x=>[x.id,1])):(S.cleared||{});
  const pct=p=>(p*100).toFixed(p<.01?2:1)+'%';
  const chip=(k,v,on,lab)=>`<button class="btn sm ${on?'pri':''}" data-${k}="${v}" style="padding:3px 8px">${lab}</button>`;
  const paint=()=>{const reg=spRegion(ZONES.find(z=>z.id===id)||id),odds=spawnOdds(reg,{time:night?'night':'day',cleared:clearedFor(mode)});
    const grp={};odds.forEach(x=>grp[x.grp]=(grp[x.grp]||0)+x.p);
    const bySc={};odds.forEach(x=>bySc[x.sc]=(bySc[x.sc]||0)+x.p);
    const gated=Object.keys(SP).filter(k=>spWildable(k)&&!odds.some(x=>x.id===k)&&spGateRegion(spEvoLv(k)));
    el.innerHTML=`<div class="row" style="justify-content:space-between;margin-bottom:8px"><h3 style="margin:0">Spawn odds</h3><button class="btn sm" data-x>Close</button></div>
    <div class="row" style="gap:4px;flex-wrap:wrap;margin-bottom:6px">${regs.map(x=>chip('r',x.id,x.id===id,x.ord+' '+x.id)).join('')}</div>
    <div class="row" style="gap:4px;flex-wrap:wrap;margin-bottom:10px">${chip('t','day',!night,'Day')}${chip('t','night',night,'Night')}<span style="width:8px"></span>${['save','none','all'].map(m=>chip('c',m,mode===m,{save:'Bosses: my save',none:'Bosses: none',all:'Bosses: all'}[m])).join('')}</div>
    <div class="muted" style="margin-bottom:8px">${reg.sc?SC[reg.sc].n:'No school'} · Lv ${reg.lv[0]}–${reg.lv[1]} · groups: ${Object.entries(grp).map(([g,p])=>g+' '+pct(p)).join(', ')}</div>
    <div class="muted" style="margin-bottom:10px">By school: ${Object.entries(bySc).sort((a,b)=>b[1]-a[1]).map(([s,p])=>SC[s].n+' '+pct(p)).join(' · ')}</div>
    <table style="width:100%;border-collapse:collapse"><tr style="text-align:left" class="muted"><th>Creature</th><th>School</th><th>Grp</th><th style="text-align:right">Odds</th><th style="text-align:right">Lv</th></tr>
    ${odds.map(x=>`<tr style="border-top:1px solid var(--line)"><td>${SP[x.id].n}<span class="muted"> s${SP[x.id].s} ${SP[x.id].rar||''}</span>${x.gate?` <span class="muted">⛓${x.gate}</span>`:''}</td><td>${SC[x.sc].n}</td><td>${x.grp}</td><td class="mono" style="text-align:right">${pct(x.p)}</td><td class="mono" style="text-align:right">${x.lv[0]}–${x.lv[1]}</td></tr>`).join('')}</table>
    <p class="muted" style="margin-top:10px">Gated out (boss not beaten): ${gated.map(k=>SP[k].n+' ('+spGateRegion(spEvoLv(k)).id+')').join(', ')||'none'}</p>`};
  el.onclick=e=>{const b=e.target.closest('button');if(!b)return;if('x' in b.dataset){el.remove();return}
    if(b.dataset.r)id=b.dataset.r;if(b.dataset.t)night=b.dataset.t==='night';if(b.dataset.c)mode=b.dataset.c;paint()};
  paint();document.body.appendChild(el);return id}
