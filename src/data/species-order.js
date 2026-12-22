/* ============ Order: new creatures (2.0) ============ */
/* 2 lines, 3 creatures, designs approved by Justin on 2026-12-02.
   Fields beyond species.js: rar (Common, Uncommon, Rare) and the draw flags float, blank and fade (see art.js).
   Moves come from SC_LEARN.order (data/moves/order.js); evolution conditions from EVO_COND. */
/* a gear wheel: n teeth, outer radius r, slow turn (dir 1 or -1) */
function gearSvg(x,y,r,n,col,dur,dir){const st=shade(col,-.4),ri=r*.78;let d='';for(let i=0;i<n*2;i++){const a0=i*Math.PI/n,a1=(i+1)*Math.PI/n,R=i%2?ri:r;d+=(i?'L':'M')+(x+R*Math.cos(a0+.08)).toFixed(1)+','+(y+R*Math.sin(a0+.08)).toFixed(1)+'L'+(x+R*Math.cos(a1-.08)).toFixed(1)+','+(y+R*Math.sin(a1-.08)).toFixed(1)}
  return `<g><animateTransform attributeName="transform" type="rotate" from="0 ${x} ${y}" to="${360*dir} ${x} ${y}" dur="${dur}s" repeatCount="indefinite"/><path d="${d}Z" fill="${col}" stroke="${st}" stroke-width="2.5" stroke-linejoin="round"/><circle cx="${x}" cy="${y}" r="${r*.42}" fill="none" stroke="${st}" stroke-width="2.5"/><circle cx="${x}" cy="${y}" r="${r*.14}" fill="${st}"/></g>`}
if(typeof FX!=='undefined')Object.assign(FX,{ // art parts; skipped when tools load only the data files
  /* a clock face on the belly: twelve ticks, two hands that keep time */
  clockface(c,a){const k=+a||1,x=c.cx,y=c.cy+c.ry*.66,r=Math.min(c.rx,c.ry)*.25*k,g=c.p[2],ink=shade(c.p[0],-.55);let t='';
    for(let i=0;i<12;i++){const u=i*Math.PI/6,l=i%3?.14:.26;t+=`<line x1="${(x+r*.92*Math.sin(u)).toFixed(1)}" y1="${(y-r*.92*Math.cos(u)).toFixed(1)}" x2="${(x+r*(.92-l)*Math.sin(u)).toFixed(1)}" y2="${(y-r*(.92-l)*Math.cos(u)).toFixed(1)}" stroke="${ink}" stroke-width="${i%3?1.4:2.4}" stroke-linecap="round"/>`}
    return ['',`<g clip-path="url(#${c.id}c)"><circle cx="${x}" cy="${y}" r="${r+3}" fill="${g}" stroke="${shade(g,-.35)}" stroke-width="2"/><circle cx="${x}" cy="${y}" r="${r}" fill="${shade(c.p[1],.35)}"/>${t}
    <line x1="${x}" y1="${y}" x2="${x}" y2="${y-r*.5}" stroke="${ink}" stroke-width="3" stroke-linecap="round"><animateTransform attributeName="transform" type="rotate" from="300 ${x} ${y}" to="660 ${x} ${y}" dur="120s" repeatCount="indefinite"/></line>
    <line x1="${x}" y1="${y}" x2="${x}" y2="${y-r*.78}" stroke="${ink}" stroke-width="2" stroke-linecap="round"><animateTransform attributeName="transform" type="rotate" from="0 ${x} ${y}" to="360 ${x} ${y}" dur="10s" calcMode="discrete" values="${Array.from({length:60},(_,i)=>`${i*6} ${x} ${y}`).join(';')}" repeatCount="indefinite"/></line>
    <circle cx="${x}" cy="${y}" r="2.6" fill="${g}" stroke="${ink}" stroke-width="1.2"/></g>`]},
  /* gears behind the body, turning against each other */
  cogs(c,a){const k=+a||1,g=c.p[2];return [
    gearSvg(c.cx+c.rx*.86,c.cy-c.ry*.62,22*k,10,g,14,1)+gearSvg(c.cx+c.rx*1.12,c.cy-c.ry*.02,14*k,8,shade(g,-.12),9,-1)+gearSvg(c.cx-c.rx*.95,c.cy-c.ry*.45,17*k,9,shade(g,-.06),11,-1),'']},
  /* mortar courses: the body is laid like a brick wall */
  masonry(c){const m=shade(c.p[1],.15),st=shade(c.p[0],-.25);let o='';const top=c.cy-c.ry,h=15;let row=0;
    for(let y=top+h;y<c.cy+c.ry;y+=h,row++){o+=`<line x1="${c.cx-c.rx-4}" y1="${y}" x2="${c.cx+c.rx+4}" y2="${y}" stroke="${m}" stroke-width="2.2"/>`;
      for(let x=c.cx-c.rx+(row%2?18:0);x<c.cx+c.rx;x+=36)o+=`<line x1="${x}" y1="${y}" x2="${x}" y2="${y+h}" stroke="${m}" stroke-width="2.2"/>`;
      o+=`<line x1="${c.cx-c.rx}" y1="${y+1.6}" x2="${c.cx+c.rx}" y2="${y+1.6}" stroke="${st}" stroke-width="1" opacity=".35"/>`}
    return ['',`<g clip-path="url(#${c.id}c)" opacity=".55">${o}</g>`]},
  /* ---- the Decimite line: a mantis that measures twice ---- */
  /* folded forearms, straight as a ruler and marked like one; arg = size */
  rulers(c,a){const k=+a||1,g=shade(c.p[0],.1),st=shade(c.p[0],-.5),w=c.p[1];let bk='',fr='';
    for(const s of[-1,1]){const sx=c.cx+s*c.rx*.8,sy=c.cy+c.ry*.42,ex=c.cx+s*(c.rx+20*k),ey=c.cy-c.ry*.2-4*k,L=66*k;
      bk+=`<path d="M${sx},${sy} L${ex},${ey}" stroke="${st}" stroke-width="${12*k}" stroke-linecap="round"/><path d="M${sx},${sy} L${ex},${ey}" stroke="${g}" stroke-width="${7*k}" stroke-linecap="round"/>`;
      let t='';for(let i=1;i<9;i++){const u=i/9.6*L;t+=`M${(-7*k*(1-u/L*.75)).toFixed(1)},${u.toFixed(1)} l${(i%2?4:7)*k*(1-u/L*.5)},0`}
      fr+=`<g transform="translate(${ex.toFixed(1)} ${ey.toFixed(1)}) scale(${s} 1) rotate(24)"><path d="M${-8*k},-2 L${8*k},-2 L${5*k},${L*.72} L${-2*k},${L}Z" fill="${w}" stroke="${st}" stroke-width="2.8" stroke-linejoin="round"/><path d="${t}" stroke="${c.p[2]}" stroke-width="1.8" stroke-linecap="round"/><circle cx="0" cy="0" r="${6.5*k}" fill="${g}" stroke="${st}" stroke-width="2.6"/></g>`}
    return [bk,fr]},
  /* long straight wings ruled into squares */
  gridwings(c){const g=shade(c.p[1],.1),st=shade(c.p[0],-.4);let o='';for(const s of[-1,1])for(const[r,l,op]of[[52,86,.95],[84,70,.8]]){const x=c.cx+s*c.rx*.4,y=c.cy-c.ry*.3;let d='';for(let i=1;i<7;i++)d+=`M${-9},${-l*i/7} H9 `;
      o+=`<g transform="translate(${x} ${y}) rotate(${s*r})"><path d="M-6,0 L-10,${-l+10} L-4,${-l} L8,${-l+4} L10,-10 L5,0Z" fill="${g}" fill-opacity="${op}" stroke="${st}" stroke-width="2.6" stroke-linejoin="round"/><path d="${d}M0,-3 V${-l+4}" stroke="${st}" stroke-width="1.4" opacity=".55"/></g>`}return [o,'']},
  /* the wedge at the top of the arch that holds the rest up */
  keystone(c){const x=c.cx,y=c.cy-c.ry,g=c.p[2],st=shade(g,-.4);
    return ['',`<path d="M${x-21},${y-14} L${x+21},${y-14} L${x+12},${y+24} L${x-12},${y+24}Z" fill="${g}" stroke="${st}" stroke-width="3" stroke-linejoin="round"/><path d="M${x-15},${y-8} L${x+15},${y-8}" stroke="${shade(g,.35)}" stroke-width="2.5" stroke-linecap="round"/>`]}
});
Object.assign(SP,{
 tocklet:{n:'Tocklet',t:'spark',sc:'order',s:1,evo:'mainspring',evoLv:40,evoBond:35,rar:'Uncommon',arch:'bal',body:'blob',pal:['#3d6296','#b9c6dc','#d4a84a'],iris:['#f3ead2','#f3ead2'],feat:['earsRound','clockface'],lore:'Ticks. Not loudly, but always, and always on time. If you are late it will not say anything. It will just tick a little more pointedly.'},
 mainspring:{n:'Mainspring',t:'spark',sc:'order',s:2,rar:'Uncommon',arch:'bal',body:'chunk',pal:['#2f5185','#a9b9d4','#d9ac46'],iris:['#f3ead2','#f3ead2'],feat:['cogs:1.1','earsRound','antennae','clockface:1.2'],lore:'Wound tight and has been since the day it evolved. Has never once run slow, and keeps a quiet list of everyone who has.'},
 tallywall:{n:'Tallywall',t:'ember',sc:'order',s:2,rar:'Rare',arch:'tank',body:'wide',pal:['#b0644a','#e3c6ac','#3f6aa8'],feat:['keystone','masonry'],lore:'Built itself one brick at a time and has counted every one. Will happily tell you the total. Will then tell you again, in case you were not listening.'},
 decimite:{n:'Decimite',t:'moss',sc:'order',s:1,evo:'mantissa',evoLv:50,evoBond:35,rar:'Uncommon',arch:'spd',body:'tiny',pal:['#7db596','#f3f7e4','#c8433a'],feat:['antennae','rulers:.62'],lore:'One tenth the size it intends to be, and it has the figures to prove it. Measures you on arrival. Measures you again when you leave.'},
 mantissa:{n:'Mantissa',t:'moss',sc:'order',s:2,rar:'Uncommon',arch:'spd',body:'tall',pal:['#4f9474','#e9f2d2','#c8433a'],feat:['gridwings','antennae','rulers:1'],lore:'Looks like it is praying. It is counting. When it gets to the number it had in mind you will be the last to know, and only by a hair.'}
});
ORDER.push('tocklet','mainspring','tallywall','decimite','mantissa');
