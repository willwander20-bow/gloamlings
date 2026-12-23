/* ============ Rune: new creatures (2.0) ============ */
/* 2 lines, 3 creatures, designs approved by Justin on 2026-12-02.
   Fields beyond species.js: rar (Common, Uncommon, Rare) and the draw flags float, blank and fade (see art.js).
   Moves come from SC_LEARN.rune (data/moves/rune.js); evolution conditions from EVO_COND. */
const GLYPH=[
  (x,y,s)=>`M${x},${y-s} L${x},${y+s} M${x},${y-s*.3} L${x+s*.6},${y-s*.9} M${x},${y+s*.15} L${x-s*.6},${y-s*.4}`,
  (x,y,s)=>`M${x},${y-s} L${x+s*.55},${y} L${x},${y+s*.4} L${x-s*.55},${y}Z M${x},${y+s*.4} L${x},${y+s}`,
  (x,y,s)=>`M${x-s*.55},${y+s} L${x-s*.55},${y-s} L${x+s*.55},${y-s*.35} M${x+s*.55},${y-s*.35} L${x+s*.55},${y+s}`,
  (x,y,s)=>`M${x-s*.6},${y-s} L${x+s*.6},${y+s*.1} L${x-s*.6},${y+s} M${x+s*.2},${y-s} L${x+s*.2},${y-s*.35}`,
  (x,y,s)=>`M${x-s*.6},${y-s*.6} L${x+s*.6},${y-s*.6} M${x},${y-s} L${x},${y+s} M${x-s*.5},${y+s*.5} L${x+s*.5},${y+s*.2}`
];
if(typeof FX!=='undefined')Object.assign(FX,{ // art parts; skipped when tools load only the data files
  /* glowing glyphs inscribed on the body; arg 1 = a few, 2 = covered */
  runes(c,a){const k=+a||1,g=c.p[2],pts=[[-.74,-.52,0],[.7,.58,1],[0,.74,2]].concat(k>1?[[.66,-.58,3],[-.72,.56,4],[-.34,.88,1],[.36,.88,0]]:[]);let d='';
    for(const[x,y,i]of pts)d+=GLYPH[i](c.cx+x*c.rx,c.cy+y*c.ry,c.s===1?6:7);
    return ['',`<g clip-path="url(#${c.id}c)" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${d}" stroke="${g}" stroke-width="6" opacity=".22"/><path d="${d}" stroke="${g}" stroke-width="2.4"><animate attributeName="opacity" values=".7;1;.7" dur="3.2s" repeatCount="indefinite"/></path></g>`]},
  /* a tail that ends in a pen nib, still writing on the ground */
  nibtail(c){const x0=c.cx+c.rx*.62,y0=c.cy+c.ry*.45,ex=c.cx+c.rx*1.18,ey=Math.min(c.cy+c.ry+2,186),m=c.p[0],st=shade(m,-.35),nib=shade(c.p[2],-.15),ink=shade(m,-.55);
    const tail=`M${x0},${y0} C${c.cx+c.rx*1.45},${c.cy} ${c.cx+c.rx*1.5},${ey-30} ${ex},${ey-12}`;
    const n=`M${ex-7},${ey-15} L${ex+5},${ey-10} L${ex-4},${ey+2}Z`;
    const script=`M${ex-3},${ey+2} q4,-7 7,0 q3,6 6,-1 q2,-6 5,0 q3,7 7,-2 q3,-6 5,1`;
    return [`<path d="${script}" stroke="${ink}" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-dasharray="60" stroke-dashoffset="60"><animate attributeName="stroke-dashoffset" values="0;0;60;0" keyTimes="0;.6;.62;1" dur="4s" repeatCount="indefinite"/></path><path d="${tail}" stroke="${st}" stroke-width="12" fill="none" stroke-linecap="round"/><path d="${tail}" stroke="${m}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="${n}" fill="${nib}" stroke="${shade(nib,-.45)}" stroke-width="2" stroke-linejoin="round"/><path d="M${ex-1},${ey-11} L${ex-3},${ey-3}" stroke="${shade(nib,-.5)}" stroke-width="1.6"/>`,'']},
  /* a written ward circling behind it, turning slowly */
  wardring(c){const g=c.p[2],dk=shade(c.p[0],-.25),x=c.cx,y=c.cy-c.ry*.05,r=Math.max(c.rx,c.ry)+16;let t='';for(let i=0;i<12;i++){const a=i/12*Math.PI*2,gx=x+Math.cos(a)*(r-6),gy=y+Math.sin(a)*(r-6);t+=`<path transform="rotate(${i*30+90} ${gx.toFixed(1)} ${gy.toFixed(1)})" d="${GLYPH[i%5](+gx.toFixed(1),+gy.toFixed(1),3.6)}"/>`}
    const ring=(col,w)=>`<circle cx="${x}" cy="${y}" r="${r}" stroke="${col}" stroke-width="${2.4+w}"/><circle cx="${x}" cy="${y}" r="${r-12}" stroke="${col}" stroke-width="${1.6+w}"/><g stroke="${col}" stroke-width="${2+w}">${t}</g>`;
    return [`<g fill="none" stroke-linecap="round" stroke-linejoin="round"><animateTransform attributeName="transform" type="rotate" from="0 ${x} ${y}" to="360 ${x} ${y}" dur="40s" repeatCount="indefinite"/>${ring(dk,3)}${ring(g,0)}</g>`,'']},
  /* ---- the Quirelet line: an antelope whose coat grows in as writing ---- */
  /* long ears with ink-dark tips */
  inkears(c,a){const k=+a||1,g=c.p[0],st=shade(g,-.45),ink=c.x.ink||c.p[2];let o='';for(const s of[-1,1]){const x=c.cx+s*c.rx*(c.s===3?.62:.5),y=c.cy-c.ry*(c.s===3?.66:.74);
    o+=`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s*k} ${k}) rotate(${c.s===3?52:30})"><path d="M-10,8 C-17,-14 -9,-32 3,-43 C13,-30 16,-12 10,8Z" fill="${g}" stroke="${st}" stroke-width="2.8" stroke-linejoin="round"/><path d="M-4,4 C-8,-10 -4,-20 2,-28 C7,-18 8,-8 5,4Z" fill="${c.p[1]}"/><path d="M-8.5,-25 C-5,-33 -1,-39 3,-43 C7,-38 10,-32 11.6,-26 C7,-30 5,-23 2,-28 C-1,-23 -4,-30 -8.5,-25Z" fill="${ink}" stroke="${st}" stroke-width="2" stroke-linejoin="round"/></g>`}return [o,'']},
  /* a mane of thick pointed locks, dipped in ink, two of them always stirring; arg = how many */
  inkmane(c,a){const n=+a||9,g=shade(c.p[1],.02),st=shade(c.p[0],-.5),ink=c.x.ink||c.p[2],R=Math.max(c.rx,c.ry);let o='';
    const lock=(deg,l,w,f,an)=>{const y=c.cy-l,x=c.cx,b=c.cy-R*.7;o+=`<g transform="rotate(${deg.toFixed(1)} ${x} ${c.cy})">${an}<path d="M${x-w},${b} C${x-w*1.25},${y+R*.32} ${x-w*.3},${y+R*.16} ${x+w*.35},${y} C${x+w*1.15},${y+R*.2} ${x+w*1.2},${y+R*.36} ${x+w},${b}Z" fill="${f}" stroke="${st}" stroke-width="2.6" stroke-linejoin="round"/><path d="M${x-w*.42},${y+R*.17} Q${x},${y+R*.1} ${x+w*.35},${y} Q${x+w*.8},${y+R*.1} ${x+w*.92},${y+R*.19} Q${x+w*.5},${y+R*.13} ${x+w*.3},${y+R*.24} Q${x+w*.05},${y+R*.15} ${x-w*.42},${y+R*.17}Z" fill="${ink}"/></g>`};
    for(let i=0;i<n;i++){const u=i/(n-1)*2-1,deg=u*108,an=i===1||i===n-3?`<animateTransform attributeName="transform" type="rotate" values="${deg} ${c.cx} ${c.cy};${deg+6} ${c.cx} ${c.cy};${deg} ${c.cx} ${c.cy}" dur="${i===1?3.1:4.3}s" repeatCount="indefinite"/>`:'';lock(deg,R*(i%2?1.36:1.5),R*.25,i%2?shade(g,-.12):g,an)}
    return [o,'']},
  /* rows of small glyphs down the belly, writing themselves; arg = rows */
  script(c,a){const n=+a||2,g=c.x.ink||c.p[2];let o='';for(let r=0;r<n;r++){const y=c.cy+c.ry*(.54+.15*r),w=c.rx*(.46-.09*r),k=Math.max(3,Math.round(w/7)),sz=c.s===1?3.1:4;let d='';
      for(let i=0;i<k;i++)d+=GLYPH[(i*2+r*3)%5](+(c.cx-w+2*w*i/(k-1)).toFixed(1),+y.toFixed(1),sz);
      o+=`<path d="${d}" pathLength="100" stroke-dasharray="100" stroke-dashoffset="0"><animate attributeName="stroke-dashoffset" values="100;0;0;0" keyTimes="0;.3;.96;1" dur="9s" begin="${r*1.6}s" repeatCount="indefinite"/></path>`}
    return ['',`<g clip-path="url(#${c.id}c)" fill="none" stroke="${g}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${o}</g>`]},
  /* a thin tail with a tuft like a loaded brush, grown that way; arg = size */
  inktail(c,a){const k=+a||1,g=c.p[0],st=shade(g,-.5),ink=c.x.ink||c.p[2],x=Math.min(c.cx+c.rx*.8,152),y=c.cy+c.ry*.45;
    return [`<g transform="translate(${x} ${y}) scale(${k})"><animateTransform attributeName="transform" type="rotate" additive="sum" values="0;6;0;-4;0" dur="4.4s" repeatCount="indefinite"/><path d="M-6,4 C14,10 28,2 28,-14" stroke="${st}" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M-6,4 C14,10 28,2 28,-14" stroke="${g}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M21,-12 C14,-24 22,-34 32,-46 C33,-36 44,-28 36,-12 C32,-7 25,-7 21,-12Z" fill="${ink}" stroke="${st}" stroke-width="2.6" stroke-linejoin="round"/><path d="M27,-17 C25,-24 28,-29 31,-34" stroke="${shade(ink,.4)}" stroke-width="2" fill="none" stroke-linecap="round" opacity=".7"/></g>`,'']},
  /* gold glyphs growing in the fur of its brow */
  goldbrow(c){const g=c.p[2],x=c.cx,y=c.cy-c.ry*.6;let d='';for(let i=-2;i<=2;i++)d+=GLYPH[(i+7)%5](x+i*c.rx*.22,y+Math.abs(i)*Math.abs(i)*2.6,i?6:8);
    return ['',`<path d="${d}" fill="none" stroke="${g}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><animate attributeName="opacity" values=".65;1;.65" dur="3.4s" repeatCount="indefinite"/></path>`]},
  /* long ringed horns, nearly straight */
  oryxhorns(c){const g=c.p[2],st=shade(g,-.5);let o='';for(const s of[-1,1]){const x=c.cx+s*c.rx*.2,y=c.cy-c.ry*.9,p=t=>[x+s*(17*t),y-42*t];
      const pt=t=>p(t).map(v=>v.toFixed(1)).join(','),d=`M${pt(0)} L${pt(1)}`;let r='';for(let i=0;i<5;i++){const[q,z]=p(.12+i*.14);r+=`<path d="M${(q-6).toFixed(1)},${(z+s*1.5).toFixed(1)} L${(q+6).toFixed(1)},${(z-s*1.5).toFixed(1)}"/>`}
      o+=`<path d="${d}" stroke="${st}" stroke-width="13" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${g}" stroke-width="8" fill="none" stroke-linecap="round"/><g stroke="${st}" stroke-width="2" stroke-linecap="round" opacity=".75">${r}</g>`}return [o,'']},
  /* a wax seal pressed into the belly, stamped with a glyph */
  waxseal(c){const g=c.x.wax||'#b8322a',x=c.cx,y=c.cy+c.ry*.66,r=Math.min(c.rx,c.ry)*.25;let d='';for(let i=0;i<16;i++){const a=i/16*Math.PI*2,rr=r*(i%2?1:1.1);d+=(i?'L':'M')+(x+Math.cos(a)*rr).toFixed(1)+','+(y+Math.sin(a)*rr).toFixed(1)}
    return ['',`<path d="${d}Z" fill="${g}" stroke="${shade(g,-.4)}" stroke-width="2" stroke-linejoin="round"/><circle cx="${x}" cy="${y}" r="${r*.68}" fill="none" stroke="${shade(g,-.3)}" stroke-width="1.8"/><path d="${GLYPH[1](x,y,r*.42)}" stroke="${shade(g,-.38)}" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="${x-r*.35}" cy="${y-r*.4}" rx="${r*.25}" ry="${r*.14}" fill="#fff" opacity=".35"/>`]}
});
Object.assign(SP,{
 scrivlet:{n:'Scrivlet',t:'dusk',sc:'rune',s:1,evo:'marginalia',evoLv:47,evoBond:35,rar:'Uncommon',arch:'spd',body:'tiny',pal:['#3a2c6b','#a99fd6','#ffcf6b'],iris:['#efe9ff','#efe9ff'],feat:['earsRound','nibtail','runes:1'],lore:'Hatched with a nib for a tail and nothing in particular to say. Writes it down anyway, then reads it back, impressed.'},
 marginalia:{n:'Marginalia',t:'dusk',sc:'rune',s:2,rar:'Uncommon',arch:'spd',body:'tall',pal:['#2f2360','#9a8fd0','#ffd98a'],iris:['#efe9ff','#efe9ff'],feat:['wardring','ears','nibtail','runes:2'],lore:'Draws a ward around itself every morning and checks each stroke twice. Also writes notes in the margins of your books. They mostly say no.'},
 signet:{n:'Signet',t:'tide',sc:'rune',s:2,rar:'Rare',arch:'str',body:'squat',pal:['#5d5a78','#cfcbe0','#4b4868'],feat:['fins','spots','whiskers','waxseal'],lore:'A seal, in both senses. Presses its belly onto anything it approves of, which so far is one letter and a biscuit.'},
 quirelet:{n:'Quirelet',t:'spark',sc:'rune',s:1,evo:'vellumane',evoLv:34,evoBond:30,rar:'Common',arch:'bal',body:'tiny',pal:['#dcc48e','#fdf5df','#5a3fa6'],feat:['inktail:.8','inkears:.85','script:1'],lore:'Its fur is coming in as handwriting. Has grown its first word and will not say which one, only that you have been spelling it wrong.'},
 vellumane:{n:'Vellumane',t:'spark',sc:'rune',s:2,evo:'grimoryx',evoLv:66,evoBond:60,rar:'Common',arch:'bal',body:'blob',pal:['#c9a868','#fbf0d2','#4b348d'],feat:['inkmane:9','inktail','inkears:.9','script:2'],lore:'Sheds twice a year, and the new coat always says something different. You may read it. Reading it aloud before it has finished growing is not allowed.'},
 grimoryx:{n:'Grimoryx',t:'spark',sc:'rune',s:3,rar:'Common',arch:'bal',body:'big',pal:['#8a4334','#f8eac6','#e9be55'],x:{ink:'#4b2a78'},feat:['inkmane:11','inktail:1.1','oryxhorns','inkears:1','goldbrow','script:3'],lore:'Every spell it has ever heard has grown into its hide somewhere, in order. It knows them all by heart, and by shoulder, and by left knee.'}
});
ORDER.push('scrivlet','marginalia','signet','quirelet','vellumane','grimoryx');
