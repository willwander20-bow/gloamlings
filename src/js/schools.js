/* School matchups: the caster's school against the target's school. Neutral moves ignore schools. */
function effSc(a,d){if(!a||!d)return 1;for(const b of SC_BEATS){if(b[0]===a&&b[1]===d)return 1.5;if(b[0]===d&&b[1]===a)return .67}return 1}
function moveEff(m,a,d){return !m||m.t==='neutral'?1:effSc(a.sc,d.sc)}
// Round school symbol. label:true names the school for screen readers; leave it off where the name is printed beside it.
function scBadge(k,label){const s=SC[k];return s?`<svg class="scb" viewBox="0 0 24 24" ${label?`role="img" aria-label="${s.n} school"`:'aria-hidden="true"'}><circle cx="12" cy="12" r="12" fill="${s.c}"/><circle cx="12" cy="12" r="11.4" fill="none" stroke="${scInk(k)}" stroke-opacity=".4" stroke-width="1.2"/>${SC_SYM[k].replace(/"W"/g,`"${scInk(k)}"`).replace(/"K"/g,`"${s.c}"`)}</svg>`:''}
// Text and glyph colour that reads on the school's colour
function scInk(k){return SC[k]&&SC[k].ink||'#fff'}
function scTag(k){const s=SC[k];return s?`<span class="tag sct" style="background:${s.c};color:${scInk(k)}">${scBadge(k)}${s.n}</span>`:''}
function showSchools(start){
  let cur=SC[start]?start:null;const R=52;
  const el=openSheet(`<h3 class="center">School web</h3><svg id="scw" viewBox="0 0 900 780" role="img" aria-label="Eleven schools of magic. Arrows point at the school being beaten." style="width:100%;display:block;margin:0 auto"></svg><div id="scp" style="margin-top:8px"></div><div class="row" style="justify-content:center;margin-top:10px"><button class="btn" data-close>Close</button></div>`);
  el.style.zIndex=80;
  function paint(){
    const edges=SC_BEATS.map(([w,l,,bow])=>{const [x1,y1]=SC_POS[w],[x2,y2]=SC_POS[l],dx=x2-x1,dy=y2-y1,bw=bow||0;
      const mx=(x1+x2)/2+dy*bw,my=(y1+y2)/2-dx*bw,a1=Math.hypot(mx-x1,my-y1),a2=Math.hypot(x2-mx,y2-my);
      const sx=x1+(mx-x1)/a1*(R+4),sy=y1+(my-y1)/a1*(R+4),ex=x2-(x2-mx)/a2*(R+12),ey=y2-(y2-my)/a2*(R+12);
      const on=cur&&(w===cur||l===cur),col=!cur?'#7d8a85':w===cur?'var(--good,#2f8f5b)':l===cur?'#c0432b':'#7d8a85';
      return `<path d="M${sx},${sy} Q${mx},${my} ${ex},${ey}" fill="none" stroke-linecap="round" stroke="${col}" stroke-width="${on?7:4}" opacity="${!cur||on?1:.15}" ${l===cur?'stroke-dasharray="14 10"':''} marker-end="url(#scA${w===cur?'w':l===cur?'l':''})"/>`}).join('');
    const rel=k=>!cur||k===cur||SC_BEATS.some(b=>(b[0]===cur&&b[1]===k)||(b[1]===cur&&b[0]===k));
    const nodes=SC_ORDER.map(k=>{const [x,y]=SC_POS[k],s=SC[k];return `<g data-sc="${k}" style="cursor:pointer" opacity="${rel(k)?1:.3}"><circle cx="${x}" cy="${y}" r="${R+8}" fill="none" stroke="${k===cur?'currentColor':'none'}" stroke-width="5"/><circle cx="${x}" cy="${y}" r="${R}" fill="${s.c}"/><text x="${x}" y="${y+8}" text-anchor="middle" font-size="${s.n.length>7?19:23}" font-weight="700" fill="${scInk(k)}">${s.n}</text></g>`}).join('');
    const mk=(id,c)=>`<marker id="scA${id}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0,0 L10,5 L0,10Z" fill="${c}"/></marker>`;
    $('#scw',el).innerHTML=`<defs>${mk('','#7d8a85')}${mk('w','var(--good,#2f8f5b)')}${mk('l','#c0432b')}</defs>${edges}${nodes}`;
    const p=$('#scp',el);
    if(!cur){p.innerHTML='<p class="center muted" style="margin:0">Each school is strong against two schools and weak to two. Strong hits do 1.5 times damage, resisted hits about two thirds. Neutral moves ignore schools. Tap a school.</p>';return}
    const s=SC[cur],w=SC_BEATS.filter(b=>b[0]===cur),l=SC_BEATS.filter(b=>b[1]===cur);
    const neu=SC_ORDER.filter(k=>k!==cur&&!w.some(b=>b[1]===k)&&!l.some(b=>b[0]===k)).map(k=>SC[k].n);
    p.innerHTML=`<div class="card pad" style="display:grid;gap:8px"><div class="row" style="gap:8px">${scTag(cur)}<span class="muted" style="font-size:13px">${s.g}</span></div><div style="font-size:14px">${s.d}</div>
      <div style="font-size:13.5px"><b>Strong against</b>${w.map(b=>`<div><b>${SC[b[1]].n}</b>: <span class="muted">${b[2]}</span></div>`).join('')}</div>
      <div style="font-size:13.5px"><b>Weak to</b>${l.map(b=>`<div><b>${SC[b[0]].n}</b>: <span class="muted">${b[2]}</span></div>`).join('')}</div>
      <div class="muted" style="font-size:13px">Neutral with ${neu.join(', ')}.</div></div>`}
  el.addEventListener('click',e=>{if(e.target.closest('[data-close]')){el.close();return}const g=e.target.closest('[data-sc]');if(g){cur=cur===g.dataset.sc?null:g.dataset.sc;paint()}});
  paint();return el}
