/* ============ Void: new creatures (2.0) ============ */
/* 4 lines, 8 creatures, designs approved by Justin on 2026-12-02.
   Fields beyond species.js: rar (Common, Uncommon, Rare) and the draw flags float, blank and fade (see art.js).
   Moves come from SC_LEARN.void (data/moves/void.js); evolution conditions from EVO_COND. */
const VOIDK='#07070d';
/* where a void hole sits, so orbit can spiral into it */
const holeAt=c=>c.vc||{x:c.cx,y:c.cy+c.ry*.6,r:c.ry*.2};
if(typeof FX!=='undefined')Object.assign(FX,{ // art parts; skipped when tools load only the data files
  /* a hole in the belly: pure black, faint event-horizon rim */
  voidcore(c,a){const k=+a||1,x=c.cx,y=c.cy+c.ry*.6,rx=c.rx*.24*k,ry=c.ry*.2*k;c.vc={x,y,r:Math.min(rx,ry)};const g=c.p[2];
    return ['',`<g clip-path="url(#${c.id}c)"><ellipse cx="${x}" cy="${y}" rx="${rx+7}" ry="${ry+7}" fill="none" stroke="${g}" stroke-width="7" opacity=".18"/><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${VOIDK}"/><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="none" stroke="${g}" stroke-width="2.2" opacity=".85"><animate attributeName="opacity" values=".55;.95;.55" dur="3.8s" repeatCount="indefinite"/></ellipse></g>`]},
  /* a mouth that goes nowhere */
  voidmaw(c){const x=c.cx,y=c.cy+c.ry*.34,rx=c.rx*.42,ry=c.ry*.3;c.vc={x,y,r:Math.min(rx,ry)};const lip=shade(c.p[0],-.5),g=c.p[2];
    return ['',`<g clip-path="url(#${c.id}c)"><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${VOIDK}" stroke="${lip}" stroke-width="3.5"/><path d="M${x-rx*.55},${y+ry*.15} Q${x},${y-ry*.55} ${x+rx*.5},${y+ry*.05}" stroke="${g}" stroke-width="2" fill="none" opacity=".45"/><path d="M${x-rx*.3},${y-ry*.95} l4,8 l4,-8Z M${x+rx*.22},${y-ry*.95} l4,8 l4,-8Z" fill="#f4f2ff" stroke="${lip}" stroke-width="1.5" stroke-linejoin="round"/></g>`]},
  /* motes being pulled into the hole */
  orbit(c){const h=holeAt(c),g=c.p[2];let o='';for(let i=0;i<7;i++){const u=i/6,t=-.6+u*4.2,r=h.r+8+(1-u)*c.rx*.62;o+=`<circle cx="${(h.x+r*Math.cos(t)).toFixed(1)}" cy="${(h.y+r*.62*Math.sin(t)).toFixed(1)}" r="${(4.2-u*2.6).toFixed(1)}" fill="${g}" opacity="${(.95-u*.6).toFixed(2)}"/>`}return ['',o]},
  /* bits of the body coming loose and leaving */
  shards(c){const col=c.p[0],st=shade(col,-.4);let o='';for(const[x,y,s,r]of[[.98,-.55,9,20],[1.18,-.82,6,-15],[-1.06,-.2,7,40],[1.3,-.18,4,10]]){const px=c.cx+x*c.rx,py=c.cy+y*c.ry;o+=`<path transform="rotate(${r} ${px} ${py})" d="M${px-s},${py+s*.6} L${px-s*.2},${py-s} L${px+s},${py-s*.2} L${px+s*.4},${py+s}Z" fill="${col}" stroke="${st}" stroke-width="2" stroke-linejoin="round" opacity="${s>6?1:.6}"/>`}return [o,'']},
  /* a dark disc behind it with a thin corona: it is in front of something that is not there */
  eclipse(c){const g=c.p[2],y=c.cy-c.ry*.1,r=c.ry*.92;return [`<circle cx="${c.cx}" cy="${y}" r="${r+16}" fill="${g}" opacity=".14"><animate attributeName="opacity" values=".08;.22;.08" dur="4.2s" repeatCount="indefinite"/></circle><circle cx="${c.cx}" cy="${y}" r="${r+5}" fill="none" stroke="${g}" stroke-width="3" opacity=".7"/><circle cx="${c.cx}" cy="${y}" r="${r+3}" fill="${VOIDK}"/>`,'']}
});
Object.assign(SP,{
 nought:{n:'Nought',t:'dusk',sc:'void',s:1,evo:'lacuna',evoLv:36,evoBond:30,rar:'Common',arch:'sneak',body:'blob',pal:['#4a4a62','#8d8da8','#b8b0ff'],iris:['#e4e0ff','#e4e0ff'],feat:['earsRound','voidcore:.8'],lore:'Round, quiet, and missing its middle. Things dropped near it are not lost, exactly. They are just not anywhere.'},
 lacuna:{n:'Lacuna',t:'dusk',sc:'void',s:2,evo:'nadirax',evoLv:108,evoBond:60,rar:'Common',arch:'sneak',body:'tall',fade:true,pal:['#3c3c55','#7d7d9c','#b8b0ff'],iris:['#e4e0ff','#e4e0ff'],feat:['ears','tail','shards','voidcore:1'],lore:'Has stopped bothering with its lower half. Walks anyway. Nobody knows how, and it would rather you did not ask.'},
 nadirax:{n:'Nadirax',t:'dusk',sc:'void',s:3,rar:'Common',arch:'sneak',body:'big',fade:true,pal:['#2b2b40','#6a6a8c','#c9b8ff'],iris:['#e4e0ff','#e4e0ff'],feat:['mane','horns','shards','voidcore:1.25','orbit'],lore:'The lowest point of anything, with horns. Small objects drift toward it and do not come back, which it regards as tidying.'},
 mawkin:{n:'Mawkin',t:'tide',sc:'void',s:1,evo:'gulfmaw',evoLv:44,evoBond:35,rar:'Uncommon',arch:'tank',body:'squat',pal:['#53566e','#a3a6bd','#9fd0ff'],feat:['earsRound','voidmaw'],lore:'Opens its mouth and the room gets slightly larger. Nobody has found the bottom. Nobody has volunteered a coin to check.'},
 gulfmaw:{n:'Gulfmaw',t:'tide',sc:'void',s:2,rar:'Uncommon',arch:'tank',body:'wide',pal:['#3f4259','#8e91ab','#9fd0ff'],feat:['spikes','fins','voidmaw','orbit'],lore:'Yawns, and the weather changes. Eats nothing, swallows everything, and has never once been full.'},
 blank:{n:'Blank',t:'spark',sc:'void',s:1,evo:'erasure',evoLv:52,evoBond:35,rar:'Uncommon',arch:'spd',body:'bean',blank:true,pal:['#55556d','#c9c9dc','#b8b0ff'],feat:['antennae'],lore:'An outline with nothing filled in. Not empty, it insists. Pending.'},
 erasure:{n:'Erasure',t:'spark',sc:'void',s:2,rar:'Uncommon',arch:'spd',body:'pear',blank:'dashed',pal:['#55556d','#c9c9dc','#b8b0ff'],feat:['antennae','shards'],lore:'Rubs itself out at the edges when nervous, which is often. What is left is fast, because there is less of it to carry.'},
 absentee:{n:'Absentee',t:'dusk',sc:'void',s:2,rar:'Rare',arch:'bal',body:'teardrop',float:true,fade:true,pal:['#3a3a58','#6e6e92','#e2d8ff'],iris:['#e4e0ff','#e4e0ff'],feat:['eclipse','voidcore:.9'],lore:'Present on the register, absent from the room. Has been marked down as both every morning for years and sees no problem.'}
});
ORDER.push('nought','lacuna','nadirax','mawkin','gulfmaw','blank','erasure','absentee');
