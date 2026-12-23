/* ============ Wild: new creatures (2.0) ============ */
/* 2 lines, 4 creatures, designs approved by Justin on 2026-12-02.
   Fields beyond species.js: rar (Common, Uncommon, Rare) and the draw flags float, blank and fade (see art.js).
   Moves come from SC_LEARN.wild (data/moves/wild.js); evolution conditions from EVO_COND. */
/* ---- Wild school parts (design stage) ---- */
if(typeof FX!=='undefined')Object.assign(FX,{ // art parts; skipped when tools load only the data files
  /* a mushroom cap on the head, spotted, with gills underneath. Arg scales it per stage. */
  cap(c,a){const k=+a||1,x=c.cx,yb=c.cy-c.ry*.55,W=c.rx*1.08*k,H=c.ry*.6*k+10,col=c.p[2],st=shade(col,-.42),gill=shade(c.p[1],-.22),dot=shade(c.p[1],.35);
    const top=`M${x-W},${yb} C${x-W*1.02},${yb-H*1.25} ${x+W*1.02},${yb-H*1.25} ${x+W},${yb} Q${x},${yb+5} ${x-W},${yb}Z`;
    let g='';for(let i=-4;i<=4;i++){const u=i/4.6;g+=`<path d="M${x+u*W*.35},${yb+4} L${x+u*W*.92},${yb+1}" stroke="${shade(gill,-.3)}" stroke-width="1.6" opacity=".6"/>`}
    let s='';for(const[u,v,r]of[[-.48,.42,7],[.12,.72,8.5],[.55,.38,6],[-.12,.3,4.5],[.36,.62,4]])s+=`<ellipse cx="${x+u*W}" cy="${yb-v*H}" rx="${r*k}" ry="${r*k*.78}" fill="${dot}" opacity=".92"/>`;
    return ['',`<path d="M${x-W*.96},${yb} Q${x},${yb+13} ${x+W*.96},${yb} Z" fill="${gill}" stroke="${shade(gill,-.35)}" stroke-width="2"/>${g}<path d="${top}" fill="${col}" stroke="${st}" stroke-width="3.5" stroke-linejoin="round"/><path d="M${x-W*.62},${yb-H*.55} Q${x-W*.3},${yb-H*.86} ${x+W*.05},${yb-H*.9}" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".28"/>${s}`]},
  /* spores puffing up and drifting off */
  spores(c){const col=shade(c.p[2],.38),n=c.s===3?1:0;let o='';for(const[u,v,r,d]of[[-1.05,-.55,4,3.2],[1.1,-.75,3.2,4.1],[-.8,-1.15,2.6,3.7],[.75,-1.25,3.6,2.9],[1.25,-.15,2.4,4.6],[-1.25,-.05,3,3.9]].concat(n?[[-1.15,-.95,3.4,3.4],[1.2,-1.05,2.8,4.3],[0,-1.5,3,3.1]]:[])){const px=(c.cx+u*c.rx).toFixed(1),py=c.cy+v*c.ry;o+=`<circle cx="${px}" cy="${py.toFixed(1)}" r="${r*1.5}" fill="${col}" stroke="${shade(col,-.35)}" stroke-width="1.5" opacity=".9"><animate attributeName="cy" values="${(py+6).toFixed(1)};${(py-10).toFixed(1)}" dur="${d}s" repeatCount="indefinite"/><animate attributeName="opacity" values=".35;.95;.35" dur="${d}s" repeatCount="indefinite"/></circle>`}return ['',o]},
  /* antlers: blossom on the left (spring), frost on the right (winter) */
  antlers(c){const bone=shade(c.p[1],-.18),st=shade(bone,-.42),pet=c.p[2];let o='';
    for(const s of[-1,1]){const x=c.cx+s*c.rx*.34,y=c.cy-c.ry*.9,tx=x+s*30,ty=y-46;
      const beam=`M${x},${y} C${x+s*4},${y-22} ${x+s*20},${y-30} ${tx},${ty}`,t1=`M${x+s*8},${y-22} Q${x-s*4},${y-34} ${x-s*2},${y-44}`,t2=`M${x+s*20},${y-31} Q${x+s*34},${y-34} ${x+s*44},${y-28}`;
      for(const d of[beam,t1,t2])o+=`<path d="${d}" stroke="${st}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${bone}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
      const tips=[[tx,ty],[x-s*2,y-44],[x+s*44,y-28]];
      for(const[px,py]of tips){if(s<0){for(let i=0;i<5;i++){const a=i*1.2566;o+=`<circle cx="${(px+Math.cos(a)*4.6).toFixed(1)}" cy="${(py+Math.sin(a)*4.6).toFixed(1)}" r="3.8" fill="${pet}" stroke="${shade(pet,-.3)}" stroke-width="1"/>`}o+=`<circle cx="${px}" cy="${py}" r="2.6" fill="#ffe27a"/>`}
        else o+=`<path d="M${px-5},${py+1} L${px},${py-6} L${px+5},${py+1} L${px},${py+7}Z" fill="#f4fbff" stroke="#9cc3dc" stroke-width="1.5" stroke-linejoin="round"/>`}}
    return [o,'']},
  /* a coat in two seasons: leaves drift on the warm side, frost creeps over the cold side */
  seasons(c){const x=c.cx,t=c.cy-c.ry-4,b=c.cy+c.ry+4,pet=c.p[2];
    let o=`<g clip-path="url(#${c.id}c)"><path d="M${x+2},${t} Q${x+10},${c.cy-c.ry*.5} ${x},${c.cy} Q${x-10},${c.cy+c.ry*.5} ${x+2},${b} L${x+c.rx+6},${b} L${x+c.rx+6},${t}Z" fill="#eef6ff" opacity=".5"/>`;
    for(const[u,v,r]of[[.3,-.62,3],[.62,-.3,2.4],[.78,.12,3],[.45,.5,2.2],[.2,.78,2.8],[.7,.6,2]])o+=`<circle cx="${x+u*c.rx}" cy="${c.cy+v*c.ry}" r="${r}" fill="#fff" opacity=".95"/>`;
    for(const[u,v,r]of[[-.6,-.45,20],[-.75,.3,-30],[-.35,.62,50]]){const px=x+u*c.rx,py=c.cy+v*c.ry;o+=`<path transform="rotate(${r} ${px} ${py})" d="M${px},${py-7} Q${px+6},${py} ${px},${py+7} Q${px-6},${py} ${px},${py-7}Z" fill="${pet}" opacity=".85"/>`}
    return ['',o+'</g>']}
});
Object.assign(SP,{
 capling:{n:'Capling',t:'dusk',sc:'wild',s:1,evo:'puffgill',evoLv:40,evoBond:30,rar:'Common',arch:'str',body:'tiny',pal:['#e2d3b4','#f6eedc','#b4472f'],feat:['cap:.85','freckles'],lore:'Came up overnight after rain, which is how it does everything. Nobody planted it. It would like that on the record.'},
 puffgill:{n:'Puffgill',t:'dusk',sc:'wild',s:2,evo:'myconarch',evoLv:118,evoBond:60,rar:'Common',arch:'str',body:'pear',pal:['#d7c4a0','#f3e8d0','#a23a2a'],feat:['pom','cap:1','spores'],lore:'Sneezes when startled and is startled by most things. The sneeze is now its whole personality, and also the cloud you are standing in.'},
 myconarch:{n:'Myconarch',t:'dusk',sc:'wild',s:3,rar:'Common',arch:'str',body:'big',pal:['#c9b38a','#efe1c4','#8c2f25'],feat:['pom','whiskers','fangs','cap:1.18','spores'],lore:'Most of it is underground and connected to everything else. Knows what the whole wood is doing. Tells you only what it thinks you can handle.'},
 solstag:{n:'Solstag',t:'moss',sc:'wild',s:2,rar:'Rare',arch:'spd',body:'tall',pal:['#4f9a55','#e8f2d6','#f2a2bf'],feat:['tail','antlers','seasons'],lore:'Blooms on one side, frosts over on the other, and refuses to pick. Runs ahead of the weather and is usually right about it.'}
});
ORDER.push('capling','puffgill','myconarch','solstag');
