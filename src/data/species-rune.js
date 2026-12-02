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
  /* a wax seal pressed into the belly, stamped with a glyph */
  waxseal(c){const g=c.x.wax||'#b8322a',x=c.cx,y=c.cy+c.ry*.66,r=Math.min(c.rx,c.ry)*.25;let d='';for(let i=0;i<16;i++){const a=i/16*Math.PI*2,rr=r*(i%2?1:1.1);d+=(i?'L':'M')+(x+Math.cos(a)*rr).toFixed(1)+','+(y+Math.sin(a)*rr).toFixed(1)}
    return ['',`<path d="${d}Z" fill="${g}" stroke="${shade(g,-.4)}" stroke-width="2" stroke-linejoin="round"/><circle cx="${x}" cy="${y}" r="${r*.68}" fill="none" stroke="${shade(g,-.3)}" stroke-width="1.8"/><path d="${GLYPH[1](x,y,r*.42)}" stroke="${shade(g,-.38)}" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="${x-r*.35}" cy="${y-r*.4}" rx="${r*.25}" ry="${r*.14}" fill="#fff" opacity=".35"/>`]}
});
Object.assign(SP,{
 scrivlet:{n:'Scrivlet',t:'dusk',sc:'rune',s:1,evo:'marginalia',evoLv:47,evoBond:35,rar:'Uncommon',arch:'spd',body:'tiny',pal:['#3a2c6b','#a99fd6','#ffcf6b'],iris:['#efe9ff','#efe9ff'],feat:['earsRound','nibtail','runes:1'],lore:'Hatched with a nib for a tail and nothing in particular to say. Writes it down anyway, then reads it back, impressed.'},
 marginalia:{n:'Marginalia',t:'dusk',sc:'rune',s:2,rar:'Uncommon',arch:'spd',body:'tall',pal:['#2f2360','#9a8fd0','#ffd98a'],iris:['#efe9ff','#efe9ff'],feat:['wardring','ears','nibtail','runes:2'],lore:'Draws a ward around itself every morning and checks each stroke twice. Also writes notes in the margins of your books. They mostly say no.'},
 signet:{n:'Signet',t:'tide',sc:'rune',s:2,rar:'Rare',arch:'str',body:'squat',pal:['#5d5a78','#cfcbe0','#4b4868'],feat:['fins','spots','whiskers','waxseal'],lore:'A seal, in both senses. Presses its belly onto anything it approves of, which so far is one letter and a biscuit.'}
});
ORDER.push('scrivlet','marginalia','signet');
