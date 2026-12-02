/* ============ Ancestral: new creatures (2.0) ============ */
/* 3 lines, 6 creatures, designs approved by Justin on 2026-12-02.
   Fields beyond species.js: rar (Common, Uncommon, Rare) and the draw flags float, blank and fade (see art.js).
   Moves come from SC_LEARN.ancestral (data/moves/ancestral.js); evolution conditions from EVO_COND. */
/* ===== Ancestral school: new parts ===== */
if(typeof FX!=='undefined')Object.assign(FX,{ // art parts; skipped when tools load only the data files
  /* carved notch bands across the lower body, rubbed with ochre: a family's marks cut in wood. arg = number of bands */
  carving(c,a){const n=+a||1,g=c.p[2],gr=shade(c.p[0],-.45);let o=`<g clip-path="url(#${c.id}c)" fill="none" stroke-linejoin="round" stroke-linecap="round">`;
    for(let b=0;b<n;b++){const y=c.cy+c.ry*(.62+.14*b),w=c.rx*1.1,k=10;let d='';for(let i=0;i<=Math.ceil(2*w/k);i++){const x=c.cx-w+i*k;d+=(i?'L':'M')+x.toFixed(1)+','+(y+(i%2?-5:5)).toFixed(1)}
      o+=`<path d="M${c.cx-w},${y-9} L${c.cx+w},${y-9} M${c.cx-w},${y+9} L${c.cx+w},${y+9}" stroke="${gr}" stroke-width="2.4" opacity=".7"/><path d="${d}" stroke="${g}" stroke-width="3.2"/>`}
    if(n>1)for(const s of[-1,1])o+=`<path d="M${c.cx+s*c.rx*.86},${c.cy-c.ry*.5} l${-s*7},6 l${s*7},6 l${-s*7},6" stroke="${g}" stroke-width="3"/>`;
    return ['',o+'</g>']},
  /* tines: branching antlers, pale as old bone */
  tines(c){const col=shade(c.p[1],-.08),st=shade(c.p[1],-.5);let o='';for(const s of[-1,1]){const x=c.cx+s*c.rx*.36,y=c.cy-c.ry*.88,
      d=`M${x},${y} Q${x+s*8},${y-18} ${x+s*24},${y-32} M${x+s*7},${y-15} Q${x+s*1},${y-26} ${x+s*4},${y-36} M${x+s*16},${y-26} Q${x+s*28},${y-28} ${x+s*36},${y-22} M${x+s*21},${y-30} Q${x+s*19},${y-40} ${x+s*25},${y-46}`;
      o+=`<path d="${d}" stroke="${st}" stroke-width="10" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${col}" stroke-width="5.5" fill="none" stroke-linecap="round"/>`}return [o,'']},
  /* a stone hearth set into the belly, with a fire that never quite goes out. arg = scale */
  hearth(c,a){const k=+a||1,x=c.cx,y=c.cy+c.ry*.76,w=c.rx*.3*k,h=c.ry*.17*(1+(k-1)*.5),st=shade(c.p[1],-.25),sk=shade(c.p[1],-.55),inner='#2a1a14';
    let stones='';const N=7;for(let i=0;i<N;i++){const t=Math.PI*(i/(N-1));const sx=x-Math.cos(t)*(w+4),sy=y-Math.sin(t)*(h+4);stones+=`<ellipse cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" rx="${(5.5*k).toFixed(1)}" ry="4" fill="${i%2?st:shade(st,.12)}" stroke="${sk}" stroke-width="1.8"/>`}
    const f=`M${x-w*.5},${y+h*.55} Q${x-w*.62},${y-h*.15} ${x-w*.1},${y-h*.75} Q${x+w*.05},${y-h*.2} ${x+w*.2},${y-h*.45} Q${x+w*.62},${y-h*.05} ${x+w*.5},${y+h*.55}Z`;
    return ['',`<g clip-path="url(#${c.id}c)"><path d="M${x-w},${y+h*.7} L${x-w},${y} A${w} ${h} 0 0 1 ${x+w},${y} L${x+w},${y+h*.7}Z" fill="${inner}"/><ellipse cx="${x}" cy="${y+h*.3}" rx="${w*.9}" ry="${h*.7}" fill="${c.p[2]}" opacity=".25"><animate attributeName="opacity" values=".18;.38;.18" dur="2.2s" repeatCount="indefinite"/></ellipse><path d="${f}" fill="${c.p[2]}"><animate attributeName="opacity" values=".85;1;.85" dur="1.3s" repeatCount="indefinite"/></path><path d="M${x-w*.22},${y+h*.55} Q${x-w*.28},${y+h*.05} ${x},${y-h*.3} Q${x+w*.26},${y+h*.05} ${x+w*.22},${y+h*.55}Z" fill="#ffe08a"/>${stones}<rect x="${x-w-8}" y="${y+h*.62}" width="${2*w+16}" height="5" rx="2" fill="${st}" stroke="${sk}" stroke-width="1.8"/></g>`]},
  /* a little stack of stones on the head; every generation adds one. arg = number of stones */
  cairn(c,a){const n=+a||3,base=c.cy-c.ry*.86;let o='',y=base;for(let i=0;i<n;i++){const rx=21-i*4.5,ry=7.5-i*.8;const col=i%2?shade(c.p[1],-.1):shade(c.p[0],.15),x=c.cx+(i%2?3:-2)*(i?1:0);y-=ry*(i?1.6:.6);
      o+=`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${col}" stroke="${shade(col,-.45)}" stroke-width="2.4"/>`;if(i===n-1)o+=`<path d="M${x-4},${y-1} l4,-3 l4,3" stroke="${c.p[2]}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;y-=ry*.6}
    return [o,'']}
});
Object.assign(SP,{
 whittlin:{n:'Whittlin',t:'moss',sc:'ancestral',s:1,evo:'kinpost',evoLv:33,evoBond:30,rar:'Common',arch:'str',body:'tiny',pal:['#9a6a3c','#dcb98c','#c4492c'],feat:['woodgrain','carving:1','sprout'],lore:'Carved by someone who meant to finish it. Has been adding its own notches ever since, one per birthday, including several that were not its own.'},
 kinpost:{n:'Kinpost',t:'moss',sc:'ancestral',s:2,evo:'totemarch',evoLv:118,evoBond:60,rar:'Common',arch:'str',body:'tall',pal:['#8d5e34','#d6b183','#c4492c'],feat:['woodgrain','carving:2','hornnub','sprout'],lore:'Every notch on it is a relative. It can recite all of them, in order, and will, the moment anyone says the word family.'},
 totemarch:{n:'Totemarch',t:'moss',sc:'ancestral',s:3,rar:'Common',arch:'str',body:'big',pal:['#7a4e2a','#d2a978','#c4492c'],feat:['woodgrain','carving:3','tines'],lore:'Head of the family by virtue of being the tallest thing in it. Settles arguments by standing still until everyone else gets tired.'},
 hoblet:{n:'Hoblet',t:'ember',sc:'ancestral',s:1,evo:'ingleward',evoLv:47,evoBond:35,rar:'Uncommon',arch:'bal',body:'pear',pal:['#86766a','#e2d2bc','#ff8a3c'],feat:['earsRound','hearth:.9','freckles'],lore:'Has a small fire in its middle that somebody lit generations ago. Nobody has let it go out. Nobody is entirely sure what happens if they do.'},
 ingleward:{n:'Ingleward',t:'ember',sc:'ancestral',s:2,rar:'Uncommon',arch:'bal',body:'big',pal:['#776557','#dccab2','#ff8a3c'],feat:['earsRound','mane','hearth:1.25','freckles'],lore:'Keeps the hearth for a house that is no longer there. Still sets out a place for everyone, and still notices who is late.'},
 cairnold:{n:'Cairnold',t:'dusk',sc:'ancestral',s:3,rar:'Rare',arch:'tank',body:'lumpy',pal:['#7c8377','#c9cbbb','#8d5e34'],feat:['cairn:4','spots','kintsugi'],lore:'Each visitor leaves a stone, and it keeps every one. Very slow, very old, and has outlived three families that each assumed it was theirs.'}
});
ORDER.push('whittlin','kinpost','totemarch','hoblet','ingleward','cairnold');
