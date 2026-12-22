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
  /* ---- the Decimite line: a mantis that keeps count ---- */
  /* folded, hooked forearms with a row of spines, every gap the same; arg = size */
  scythes(c,a){const k=+a||1,g=shade(c.p[0],.14),st=shade(c.p[0],-.5);let bk='',fr='';
    for(const s of[-1,1]){const sx=c.cx+s*c.rx*.78,sy=c.cy+c.ry*.5,ex=c.cx+s*(c.rx+20*k),ey=c.cy-c.ry*.16-6*k,d=`M${sx},${sy} Q${ex+s*8*k},${sy} ${ex},${ey}`;
      bk+=`<path d="${d}" stroke="${st}" stroke-width="${15*k}" stroke-linecap="round" fill="none"/><path d="${d}" stroke="${g}" stroke-width="${9.5*k}" stroke-linecap="round" fill="none"/>`;
      let t='';for(let i=0;i<6;i++){const u=.14+i*.13,q=1-u,bx=2*q*u*13+u*u*-9-7*(1-u*.8),by=2*q*u*26+u*u*62;t+=`<path d="M${(bx+2).toFixed(1)},${(by-3.6).toFixed(1)} L${(bx-13+u*4).toFixed(1)},${(by+2).toFixed(1)} L${(bx+2).toFixed(1)},${(by+3.6).toFixed(1)}Z"/>`}
      fr+=`<g transform="translate(${ex.toFixed(1)} ${ey.toFixed(1)}) scale(${(s*k).toFixed(3)} ${k})"><g fill="${c.p[2]}" stroke="${st}" stroke-width="1.8" stroke-linejoin="round">${t}</g><path d="M-8,-3 C-7,-12 8,-12 10,-2 C15,18 8,44 -9,62 C-3,42 -4,20 -8,-3Z" fill="${g}" stroke="${st}" stroke-width="2.8" stroke-linejoin="round"/><path d="M5,0 C8,14 5,28 0,40" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".4"/></g>`}
    return [bk,fr]},
  /* clear insect wings, the veins evenly spaced; arg = size */
  veinwings(c,a){const k=+a||1,g=shade(c.p[1],.15),st=shade(c.p[0],-.35);let o='';for(const s of[-1,1])for(const[r,l,w,op]of[[86,64,15,.75],[54,86,17,.92]]){const x=c.cx+s*c.rx*.45,y=c.cy-c.ry*.3;let d='';for(let i=1;i<7;i++){const u=i/7.4,h=w*Math.sin(Math.PI*Math.pow(u,.75))*.92;d+=`M${(-h).toFixed(1)},${(-l*u+3).toFixed(1)} Q0,${(-l*u-3).toFixed(1)} ${h.toFixed(1)},${(-l*u+3).toFixed(1)} `}
      o+=`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${s*r}) scale(${k})"><path d="M0,0 C${-w*1.2},${-l*.3} ${-w*1.3},${-l*.8} 0,${-l} C${w*1.3},${-l*.8} ${w*1.2},${-l*.3} 0,0Z" fill="${g}" fill-opacity="${op}" stroke="${st}" stroke-width="2.6" stroke-linejoin="round"/><path d="${d}M0,-3 V${-l+3}" stroke="${st}" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".5"/></g>`}return [o,'']},
  /* even stripes over the crown; arg = how many */
  rungs(c,a){const n=+a||3,g=shade(c.p[0],-.26);let o='';for(let i=0;i<n;i++){const y=c.cy-c.ry*(.8-i*.17),w=c.rx*(.2+i*.12);o+=`<path d="M${c.cx-w},${y+3} Q${c.cx},${y-5} ${c.cx+w},${y+3}" stroke="${g}" stroke-width="${c.s===1?4.5:5.5}" fill="none" stroke-linecap="round"/>`}return ['',`<g clip-path="url(#${c.id}c)">${o}</g>`]},
  /* the wedge at the top of the arch that holds the rest up */
  keystone(c){const x=c.cx,y=c.cy-c.ry,g=c.p[2],st=shade(g,-.4);
    return ['',`<path d="M${x-21},${y-14} L${x+21},${y-14} L${x+12},${y+24} L${x-12},${y+24}Z" fill="${g}" stroke="${st}" stroke-width="3" stroke-linejoin="round"/><path d="M${x-15},${y-8} L${x+15},${y-8}" stroke="${shade(g,.35)}" stroke-width="2.5" stroke-linecap="round"/>`]}
});
Object.assign(SP,{
 tocklet:{n:'Tocklet',t:'spark',sc:'order',s:1,evo:'mainspring',evoLv:40,evoBond:35,rar:'Uncommon',arch:'bal',body:'blob',pal:['#3d6296','#b9c6dc','#d4a84a'],iris:['#f3ead2','#f3ead2'],feat:['earsRound','clockface'],lore:'Ticks. Not loudly, but always, and always on time. If you are late it will not say anything. It will just tick a little more pointedly.'},
 mainspring:{n:'Mainspring',t:'spark',sc:'order',s:2,rar:'Uncommon',arch:'bal',body:'chunk',pal:['#2f5185','#a9b9d4','#d9ac46'],iris:['#f3ead2','#f3ead2'],feat:['cogs:1.1','earsRound','antennae','clockface:1.2'],lore:'Wound tight and has been since the day it evolved. Has never once run slow, and keeps a quiet list of everyone who has.'},
 tallywall:{n:'Tallywall',t:'ember',sc:'order',s:2,rar:'Rare',arch:'tank',body:'wide',pal:['#b0644a','#e3c6ac','#3f6aa8'],feat:['keystone','masonry'],lore:'Built itself one brick at a time and has counted every one. Will happily tell you the total. Will then tell you again, in case you were not listening.'},
 decimite:{n:'Decimite',t:'moss',sc:'order',s:1,evo:'mantissa',evoLv:50,evoBond:35,rar:'Uncommon',arch:'spd',body:'tiny',pal:['#7db596','#f3f7e4','#c8433a'],feat:['veinwings:.5','antennae','rungs:2','scythes:.66'],lore:'One tenth the size it intends to be, and it has the figures to prove it. Counts you on arrival. Counts you again when you leave.'},
 mantissa:{n:'Mantissa',t:'moss',sc:'order',s:2,rar:'Uncommon',arch:'spd',body:'tall',pal:['#4f9474','#e9f2d2','#c8433a'],feat:['veinwings','antennae','rungs:3','scythes:1.05'],lore:'Looks like it is praying. It is counting. When it gets to the number it had in mind you will be the last to know, and only by a hair.'}
});
ORDER.push('tocklet','mainspring','tallywall','decimite','mantissa');
