/* ============ Chaos: new creatures (2.0) ============ */
/* 1 line, 3 creatures: the slow, heavy one. The rest of the school is in species.js.
   Moves come from SC_LEARN.chaos (data/moves/chaos.js); evolution conditions from EVO_COND. */
/* a die, corner on, that rolls itself: the pips change every couple of seconds */
const PIPS={1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[1,-1],[-1,1],[1,1]],5:[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],6:[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]};
function dieSvg(x,y,r,col,ink,rot){const st=shade(col,-.5),roll=[5,2,6,1,4,3];let o='';
  roll.forEach((n,i)=>{const v=roll.map((_,j)=>j===i?1:0).join(';');o+=`<g opacity="${i?0:1}">${PIPS[n].map(([a,b])=>`<circle cx="${a*r*.48}" cy="${b*r*.48}" r="${(r*.17).toFixed(1)}"/>`).join('')}<animate attributeName="opacity" values="${v}" calcMode="discrete" dur="10.8s" repeatCount="indefinite"/></g>`});
  return `<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="${-r}" y="${-r}" width="${2*r}" height="${2*r}" rx="${r*.3}" fill="${col}" stroke="${st}" stroke-width="3"/><path d="M${-r*.62},${-r*.8} H${r*.3}" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".6"/><g fill="${ink}">${o}</g></g>`}
if(typeof FX!=='undefined')Object.assign(FX,{ // art parts; skipped when tools load only the data files
  /* banded shell over the back and brow, no two bands from the same animal; arg = bands */
  bands(c,a){const n=+a||2,cols=[c.p[2],c.x.b2||shade(c.p[2],.35),c.x.b3||shade(c.p[0],-.25)],x=c.cx,w=c.s===3?1.07:1.12,rx=c.rx*w,ry=c.ry*w,cy=c.cy-c.ry*.08;let bk='',fr='';
    const st=shade(c.p[2],-.5);let sc='';const m=[7,9,13][c.s-1];for(let i=0;i<m;i++){const t=-1.62+3.24*i/(m-1),px=x+rx*Math.sin(t),py=cy-ry*Math.cos(t);sc+=`<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${(c.rx*(c.s===3?.13:.17)).toFixed(1)}" fill="${shade(c.p[2],-.12)}" stroke="${st}" stroke-width="2.8"/>`}
    bk=`${sc}<ellipse cx="${x}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${cols[0]}" stroke="${st}" stroke-width="3"/>`;
    const top=c.cy-c.ry,h=c.ry*.52/n;for(let i=n-1;i>=0;i--){const y=top+h*(i+1);fr+=`<path d="M${x-c.rx-4},${top-20} H${x+c.rx+4} V${y+c.ry*.2} Q${x},${y-c.ry*.24} ${x-c.rx-4},${y+c.ry*.2}Z" fill="${cols[i%3]}" stroke="${st}" stroke-width="2.6"/>`}
    return [bk,`<g clip-path="url(#${c.id}c)">${fr}</g>`+(c.B.path?`<path d="${c.B.path(c)}" fill="none" stroke="${shade(c.p[0],-.35)}" stroke-width="3.5"/>`:`<ellipse cx="${x}" cy="${c.cy}" rx="${c.rx}" ry="${c.ry}" fill="none" stroke="${shade(c.p[0],-.35)}" stroke-width="3.5"/>`)]},
  /* a tail ending in a die it can't stop rolling; arg = size */
  dietail(c,a){const k=+a||1,x0=c.cx+c.rx*.8,y0=c.cy+c.ry*.5,x=Math.min(c.cx+c.rx+22*k,200-17*k),y=Math.max(c.cy-c.ry*.62,20*k),d=`M${x0},${y0} C${x+16*k},${y0+6} ${x+12*k},${y+34*k} ${x},${y+8}`,st=shade(c.p[0],-.45);
    return [`<path d="${d}" stroke="${st}" stroke-width="${15*k}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${c.p[0]}" stroke-width="${9.5*k}" fill="none" stroke-linecap="round"/>`,dieSvg(x,y,13*k,'#fbf4e4','#3a2430',14)]},
  /* the ground under it, reconsidering: cracks and hopping pebbles */
  tremor(c){const y=Math.min(c.cy+c.ry+2,182),g=shade(c.p[0],-.3),st=shade(c.p[0],-.6);let o=`<path d="M${c.cx-88},${y+4} l14,-5 l8,7 l13,-6 M${c.cx+88},${y+4} l-14,-5 l-8,7 l-13,-6 M${c.cx-20},${y+10} l12,-5 l10,6 l14,-6" stroke="${st}" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/>`;
    for(const[dx,r,h,t]of[[-86,6,15,1.7],[-72,4,24,2.3],[74,4.5,20,1.9],[88,6.5,12,2.6]])o+=`<path d="M${c.cx+dx-r},${y} l${r*.5},${-r*1.3} l${r*1.1},${r*.1} l${r*.5},${r*1.1}Z" fill="${g}" stroke="${st}" stroke-width="2" stroke-linejoin="round"><animateTransform attributeName="transform" type="translate" values="0 0;0 ${-h};0 0;0 0" keyTimes="0;.22;.44;1" dur="${t}s" repeatCount="indefinite"/></path>`;return [o,'']}
});
Object.assign(SP,{
 haplet:{n:'Haplet',t:'moss',sc:'chaos',s:1,evo:'hazardillo',evoLv:39,evoBond:30,rar:'Common',arch:'tank',body:'tiny',pal:['#6d8f9c','#e6efe9','#e0692e'],x:{b2:'#f0b44a',b3:'#8a5a9e'},feat:['dietail:.72','bands:1'],lore:'Rolls everywhere, decides nothing. Asked which way it was going, it checked its tail and said four.'},
 hazardillo:{n:'Hazardillo',t:'moss',sc:'chaos',s:2,evo:'cataclodon',evoLv:92,evoBond:60,rar:'Common',arch:'tank',body:'wide',pal:['#567a88','#dbe8e2','#d95d24'],x:{b2:'#f0b44a',b3:'#7d4c94'},feat:['dietail:.95','earsRound','bands:2'],lore:'Hard to move and harder to predict. Has been the same boulder in the same field for a week, and then on Thursday it was not.'},
 cataclodon:{n:'Cataclodon',t:'moss',sc:'chaos',s:3,rar:'Common',arch:'tank',body:'chunk',pal:['#43636f','#d2e0da','#cc4f1c'],x:{b2:'#eeae3f',b3:'#6c3f86'},feat:['tremor','dietail:1.2','bands:3','hornnub'],lore:'The size of a landslide and about as open to discussion. Takes one step a day. Nobody knows which direction, including the hills.'}
});
ORDER.push('haplet','hazardillo','cataclodon');
