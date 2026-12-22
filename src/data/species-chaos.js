/* ============ Chaos: new creatures (2.0) ============ */
/* 1 line, 3 creatures: the slow, heavy one. The rest of the school is in species.js.
   Moves come from SC_LEARN.chaos (data/moves/chaos.js); evolution conditions from EVO_COND. */
if(typeof FX!=='undefined')Object.assign(FX,{ // art parts; skipped when tools load only the data files
  /* its own hide: rows of grown scutes across the back and brow, no two neighbours sure of their colour; arg = rows */
  scutes(c,a){const n=+a||2,x=c.cx,g=shade(c.p[0],-.16),st=shade(c.p[0],-.5),hot=[c.p[2],c.x.b2,c.x.b3],R=[8,10,11][c.s-1];let bk='',fr='';
    const m=[7,9,11][c.s-1];for(let i=0;i<m;i++){const t=(i/(m-1)*2-1)*1.45,px=x+c.rx*Math.sin(t),py=c.cy-c.ry*Math.cos(t);bk+=`<path transform="translate(${px.toFixed(1)} ${py.toFixed(1)}) rotate(${(t*180/Math.PI).toFixed(1)})" d="M${-R},5 Q${-R*.7},${-R*1.05} 0,${-R*1.1} Q${R*.7},${-R*1.05} ${R},5Z" fill="${g}" stroke="${st}" stroke-width="2.8" stroke-linejoin="round"/>`}
    let q=c.s*3;for(let r=0;r<n;r++){const k=[4,6,7][c.s-1]+(r%2),dy=c.ry*(.8-r*.21);for(let i=0;i<k;i++){const u=(i-(k-1)/2)*R*1.95,px=x+u,py=c.cy-dy+c.ry*.24*Math.pow(u/c.rx,2);q=(q*7+5)%17;const h=q%5<2?hot[q%3]:null;
      fr+=`<path transform="translate(${px.toFixed(1)} ${py.toFixed(1)})" d="M${-R*.86},${-R*.45} Q0,${-R*1.05} ${R*.86},${-R*.45} Q${R},${R*.45} 0,${R*.85} Q${-R},${R*.45} ${-R*.86},${-R*.45}Z" fill="${h||shade(c.p[0],q%2?-.1:.08)}" stroke="${st}" stroke-width="2" stroke-linejoin="round">${h?`<animate attributeName="fill" values="${h};${hot[(q+1)%3]};${h}" keyTimes="0;.5;1" calcMode="discrete" dur="${6+q%5}s" repeatCount="indefinite"/>`:''}</path>`}}
    return [bk,`<g clip-path="url(#${c.id}c)">${fr}</g>`]},
  /* a tail with a knobbly bone club grown on the end; it keeps changing colour; arg = size */
  clubtail(c,a){const k=+a||1,x0=c.cx+c.rx*.8,y0=c.cy+c.ry*.5,x=Math.min(c.cx+c.rx+20*k,196-19.5*k),y=Math.max(c.cy-c.ry*.3,24*k),d=`M${x0},${y0} C${x+14*k},${y0+8} ${x+13*k},${y+30*k} ${x},${y+6}`,st=shade(c.p[0],-.5),cols=[c.p[2],c.x.b2,c.x.b3];
    let kn='';for(const[dx,dy,r]of[[-9,4,9.5],[9,5,9.5],[1,-7,12]])kn+=`<circle cx="${(x+dx*k).toFixed(1)}" cy="${(y+dy*k).toFixed(1)}" r="${(r*k).toFixed(1)}" stroke="${st}" stroke-width="2.8"/>`;
    kn=`<g fill="${cols[0]}">${kn}<animate attributeName="fill" values="${cols[0]};${cols[1]};${cols[2]};${cols[1]}" keyTimes="0;.4;.55;.85" calcMode="discrete" dur="9s" repeatCount="indefinite"/></g><path d="M${x-5*k},${y-12*k} Q${x},${y-16*k} ${x+5*k},${y-13*k}" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".5"/>`;
    return [`<path d="${d}" stroke="${st}" stroke-width="${15*k}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${c.p[0]}" stroke-width="${9.5*k}" fill="none" stroke-linecap="round"/>`,kn]},
  /* the ground under it, reconsidering: cracks and hopping pebbles */
  tremor(c){const y=Math.min(c.cy+c.ry+2,182),g=shade(c.p[0],-.3),st=shade(c.p[0],-.6);let o=`<path d="M${c.cx-88},${y+4} l14,-5 l8,7 l13,-6 M${c.cx+88},${y+4} l-14,-5 l-8,7 l-13,-6 M${c.cx-20},${y+10} l12,-5 l10,6 l14,-6" stroke="${st}" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/>`;
    for(const[dx,r,h,t]of[[-86,6,15,1.7],[-72,4,24,2.3],[74,4.5,20,1.9],[88,6.5,12,2.6]])o+=`<path d="M${c.cx+dx-r},${y} l${r*.5},${-r*1.3} l${r*1.1},${r*.1} l${r*.5},${r*1.1}Z" fill="${g}" stroke="${st}" stroke-width="2" stroke-linejoin="round"><animateTransform attributeName="transform" type="translate" values="0 0;0 ${-h};0 0;0 0" keyTimes="0;.22;.44;1" dur="${t}s" repeatCount="indefinite"/></path>`;return [o,'']}
});
Object.assign(SP,{
 haplet:{n:'Haplet',t:'moss',sc:'chaos',s:1,evo:'hazardillo',evoLv:39,evoBond:30,rar:'Common',arch:'tank',body:'tiny',pal:['#6d8f9c','#e6efe9','#e0692e'],x:{b2:'#f0b44a',b3:'#8a5a9e'},feat:['clubtail:.8','scutes:2'],lore:'Rolls everywhere, decides nothing. Asked which way it was going, it waited to see what colour its tail went.'},
 hazardillo:{n:'Hazardillo',t:'moss',sc:'chaos',s:2,evo:'cataclodon',evoLv:92,evoBond:60,rar:'Common',arch:'tank',body:'wide',pal:['#567a88','#dbe8e2','#d95d24'],x:{b2:'#f0b44a',b3:'#7d4c94'},feat:['clubtail:1','earsRound','scutes:2'],lore:'Hard to move and harder to predict. Has been the same boulder in the same field for a week, and then on Thursday it was not.'},
 cataclodon:{n:'Cataclodon',t:'moss',sc:'chaos',s:3,rar:'Common',arch:'tank',body:'chunk',pal:['#43636f','#d2e0da','#cc4f1c'],x:{b2:'#eeae3f',b3:'#6c3f86'},feat:['tremor','clubtail:1.25','scutes:3','hornnub'],lore:'The size of a landslide and about as open to discussion. Takes one step a day. Nobody knows which direction, including the hills.'}
});
ORDER.push('haplet','hazardillo','cataclodon');
