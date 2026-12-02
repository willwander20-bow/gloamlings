/* ============ Blood: new creatures (2.0) ============ */
/* 3 lines, 6 creatures, designs approved by Justin on 2026-12-02.
   Fields beyond species.js: rar (Common, Uncommon, Rare) and the draw flags float, blank and fade (see art.js).
   Moves come from SC_LEARN.blood (data/moves/blood.js); evolution conditions from EVO_COND. */
/* where the heart sits, so pulse and veins can start from it */
const heartAt=c=>c.hc||{x:c.cx,y:c.cy+c.ry*.56,s:c.rx*.17};
const BEAT='values="1;1.2;1;1.12;1;1" keyTimes="0;.1;.2;.3;.42;1" dur="1.15s" repeatCount="indefinite"';
if(typeof FX!=='undefined')Object.assign(FX,{ // art parts; skipped when tools load only the data files
  /* a heart on the chest that beats: lub, dub, rest */
  heart(c,a){const k=+a||1,x=c.cx,y=c.cy+c.ry*.56,s=Math.min(c.rx*.17,c.ry*.22)*k;c.hc={x,y,s};const col=c.p[2],st=shade(col,-.45);
    const d=`M0,${s*.95} C${-s*1.35},${s*.05} ${-s*1.05},${-s*1.05} 0,${-s*.38} C${s*1.05},${-s*1.05} ${s*1.35},${s*.05} 0,${s*.95}Z`;
    return ['',`<g transform="translate(${x} ${y})"><g><animateTransform attributeName="transform" type="scale" ${BEAT}/><path d="${d}" fill="${col}" stroke="${st}" stroke-width="2.4" stroke-linejoin="round"/><ellipse cx="${-s*.45}" cy="${-s*.4}" rx="${s*.22}" ry="${s*.14}" fill="#fff" opacity=".55" transform="rotate(-30 ${-s*.45} ${-s*.4})"/></g></g>`]},
  /* rings that go out from the heart on every beat */
  pulse(c){const h=heartAt(c),g=c.p[2];let o=`<g clip-path="url(#${c.id}c)" fill="none" stroke="${g}" stroke-width="2.5">`;for(const b of[0,.18])o+=`<circle cx="${h.x}" cy="${h.y}" r="${h.s}" opacity="0"><animate attributeName="r" values="${h.s};${h.s*2.7}" dur="1.15s" begin="${b}s" repeatCount="indefinite"/><animate attributeName="opacity" values=".55;0" dur="1.15s" begin="${b}s" repeatCount="indefinite"/></circle>`;return ['',o+'</g>']},
  /* warm lines running out from the heart, brightening on the beat */
  veins(c){const h=heartAt(c),g=c.p[2],X=c.cx,R=c.rx,Y=c.cy,RY=c.ry;let d='';for(const s of[-1,1]){d+=`M${h.x+s*h.s*.6},${h.y-h.s*.3} Q${X+s*R*.38},${h.y-RY*.12} ${X+s*R*.62},${Y-RY*.02} Q${X+s*R*.8},${Y-RY*.12} ${X+s*R*.92},${Y-RY*.38} M${X+s*R*.62},${Y-RY*.02} Q${X+s*R*.78},${Y+RY*.18} ${X+s*R*.98},${Y+RY*.12} M${h.x+s*h.s*.5},${h.y+h.s*.5} Q${X+s*R*.3},${Y+RY*.82} ${X+s*R*.46},${Y+RY*.98} `}
    return ['',`<g clip-path="url(#${c.id}c)"><path d="${d}" stroke="${g}" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".5"><animate attributeName="opacity" values=".4;.85;.45;.7;.4;.4" keyTimes="0;.1;.2;.3;.42;1" dur="1.15s" repeatCount="indefinite"/></path></g>`]},
  /* a pact sealed with a thumbprint, on the forehead */
  pactmark(c){const x=c.cx,y=c.cy-c.ry*(c.s===1?.74:.66),r=c.s===1?Math.min(7,c.ry*.17):10,col=c.p[2],ln=shade(col,.55);let w='';for(const k of[.25,.5,.75])w+=`<path d="M${x-r*k},${y+r*.25} A${r*k} ${r*k*.95} 0 1 1 ${x+r*k},${y+r*.2}" stroke="${ln}" stroke-width="1.5" fill="none" stroke-linecap="round"/>`;
    return ['',`<g clip-path="url(#${c.id}c)"><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*1.12}" fill="${col}" stroke="${shade(col,-.4)}" stroke-width="1.8"/>${w}</g>`]}
});
Object.assign(SP,{
 lubdub:{n:'Lubdub',t:'ember',sc:'blood',s:1,evo:'thrummox',evoLv:40,evoBond:30,rar:'Common',arch:'tank',body:'blob',pal:['#c0675a','#f6dccd','#d8283c'],feat:['earsRound','heart:.85'],lore:'Named for the only thing it says. It says it about seventy times a minute, and louder when you pick it up.'},
 thrummox:{n:'Thrummox',t:'ember',sc:'blood',s:2,evo:'cardiarch',evoLv:118,evoBond:60,rar:'Common',arch:'tank',body:'wide',pal:['#a9524a','#f1d2c1','#e0283d'],feat:['hornnub','heart:1','pulse'],lore:'You can feel it coming through the floor before you see it. Slow, steady and in no hurry, because it has never once lost a pushing match.'},
 cardiarch:{n:'Cardiarch',t:'ember',sc:'blood',s:3,rar:'Common',arch:'tank',body:'chunk',pal:['#8d3c34','#ecc6b3','#e8324a'],feat:['mane','hornnub','heart:1.25','pulse','veins'],lore:'Has a heart the size of a kettle and keeps it on the outside so everyone can check. Rules a hillside by out-living every argument.'},
 swornet:{n:'Swornet',t:'dusk',sc:'blood',s:1,evo:'tithewing',evoLv:50,evoBond:35,rar:'Uncommon',arch:'spd',body:'tiny',pal:['#5c3a4d','#dcc4cb','#cf3540'],iris:['#ffe0e3','#ffe0e3'],feat:['wings','pactmark'],lore:'Small, fast, and bound by a promise it made before it hatched. It cannot remember the terms. It is keeping them anyway.'},
 tithewing:{n:'Tithewing',t:'dusk',sc:'blood',s:2,rar:'Uncommon',arch:'spd',body:'pear',pal:['#4a2d3d','#cfb2bc','#d83a46'],iris:['#ffe0e3','#ffe0e3'],feat:['wings','tufts','pactmark','veins'],lore:'Takes one tenth of whatever you have, flies off with it, and comes back faster. It calls this an arrangement. Nobody remembers agreeing to it.'},
 ichorn:{n:'Ichorn',t:'moss',sc:'blood',s:2,rar:'Rare',arch:'bal',body:'tall',pal:['#7a3a33','#ead0b4','#e6ad3c'],iris:['#ffe9c2','#ffe9c2'],feat:['horns','heart:.9','veins'],lore:'Its horns run warm to the tip. It will lend you that warmth on a cold night and send an itemised bill in the morning.'}
});
ORDER.push('lubdub','thrummox','cardiarch','swornet','tithewing','ichorn');
