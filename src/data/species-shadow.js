/* ============ Shadow: new creatures (2.0) ============ */
/* 3 lines, 6 creatures, designs approved by Justin on 2026-12-02.
   Fields beyond species.js: rar (Common, Uncommon, Rare) and the draw flags float, blank and fade (see art.js).
   Moves come from SC_LEARN.shadow (data/moves/shadow.js); evolution conditions from EVO_COND. */
/* Shadow school parts */
if(typeof FX!=='undefined')Object.assign(FX,{ // art parts; skipped when tools load only the data files
  /* its own shadow, cast to one side and not quite matching: pointed ears it does not have. silhouette:2 adds eyes in the shadow */
  silhouette(c,a){const B=Object.values(BODY).find(b=>b.rx===c.rx&&b.ry===c.ry&&b.cy===c.cy),sh=shade(c.p[0],-.62),{cx,cy,rx,ry}=c,dx=Math.min(rx*.5,24),dy=-ry*.22;
    const tf=`translate(${(cx+dx).toFixed(1)} ${(cy+dy).toFixed(1)}) scale(1.08) translate(${-cx} ${-cy})`,top=cy-ry;let ears='';for(const s of[-1,1])ears+=`<path d="M${cx+s*rx*.18},${top+ry*.1} L${cx+s*rx*.62},${top-ry*.42} L${cx+s*rx*.78},${top+ry*.32}Z"/>`;
    let glint='';if(+a>=2)for(const u of[.5,.82])glint+=`<path d="M${cx+u*rx-8},${cy-ry*.5} q8,-7 16,0 q-8,6 -16,0Z" fill="${c.p[2]}"><animate attributeName="opacity" values="1;1;1;0;1;1" dur="5s" repeatCount="indefinite"/></path>`;
    return [`<g transform="${tf}"><g fill="${sh}" opacity=".6">${bodyEl(c,B,'')}${ears}</g>${glint}</g>`,'']},
  /* dappled camouflage: patches of shade and light, like leaves over the sun */
  dapple(c){const dk=shade(c.p[0],-.38),lt=shade(c.p[1],.15);let o=`<g clip-path="url(#${c.id}c)">`;
    for(const[x,y,rx,ry,r,l]of[[-.78,-.5,.26,.16,30,0],[.7,-.62,.22,.14,-20,0],[-.15,-.92,.3,.12,5,0],[.88,.2,.18,.3,10,0],[-.9,.35,.16,.26,-8,0],[.35,-.82,.12,.08,0,1],[-.5,-.78,.1,.07,20,1],[.72,-.15,.08,.1,0,1],[-.66,.62,.22,.12,15,0],[.5,.8,.24,.12,-10,0]]){const px=c.cx+x*c.rx,py=c.cy+y*c.ry;o+=`<ellipse cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" rx="${(rx*c.rx).toFixed(1)}" ry="${(ry*c.ry).toFixed(1)}" transform="rotate(${r} ${px.toFixed(1)} ${py.toFixed(1)})" fill="${l?lt:dk}" opacity="${l?.55:.5}"/>`}
    return ['',o+'</g>']},
  /* wings folded round the front like a closed umbrella, face left showing */
  wrap(c){const m=c.p[2],st=shade(m,-.4),{cx,cy,rx,ry}=c;let o='';
    for(const s of[-1,1]){const X=u=>(cx+s*u*rx).toFixed(1),Y=v=>(cy+v*ry).toFixed(1);
      const d=`M${X(1.1)},${Y(-.12)} C${X(1.22)},${Y(.55)} ${X(.9)},${Y(1.04)} ${X(.06)},${Y(1.04)} Q${X(.16)},${Y(.82)} ${X(.1)},${Y(.6)} Q${X(.36)},${Y(.62)} ${X(.42)},${Y(.42)} Q${X(.7)},${Y(.46)} ${X(.74)},${Y(.24)} Q${X(1)},${Y(.2)} ${X(1.1)},${Y(-.12)}Z`;
      o+=`<path d="${d}" fill="${m}" stroke="${st}" stroke-width="3" stroke-linejoin="round"/><path d="M${X(1.1)},${Y(-.12)} L${X(.42)},${Y(.42)} M${X(1.1)},${Y(-.12)} L${X(.1)},${Y(.6)} M${X(1.1)},${Y(-.12)} L${X(.74)},${Y(.24)}" stroke="${st}" stroke-width="1.6" opacity=".55" fill="none"/><circle cx="${X(1.1)}" cy="${Y(-.12)}" r="4" fill="${st}"/>`}
    return ['',o]}
});
Object.assign(SP,{
 penumbit:{n:'Penumbit',t:'dusk',sc:'shadow',s:1,evo:'furtivore',evoLv:33,evoBond:30,rar:'Common',arch:'str',body:'tiny',pal:['#5c6383','#b9bdd3','#e6f0a8'],iris:['#e6f0a8','#e6f0a8'],feat:['earsRound','silhouette'],lore:'Has round ears. Its shadow has pointed ones. They have agreed not to discuss it.'},
 furtivore:{n:'Furtivore',t:'dusk',sc:'shadow',s:2,evo:'ambushade',evoLv:109,evoBond:60,rar:'Common',arch:'str',body:'tall',pal:['#4f5572','#a9aec6','#e6f0a8'],iris:['#e6f0a8','#e6f0a8'],feat:['silhouette','ears','tail','tabby'],lore:'Eats only what does not see it coming, which is most things. Sits very still in doorways and is mistaken for a coat about twice a week.'},
 ambushade:{n:'Ambushade',t:'dusk',sc:'shadow',s:3,rar:'Common',arch:'str',body:'big',pal:['#3e4460','#959bb7','#e6f0a8'],iris:['#e6f0a8','#e6f0a8'],feat:['silhouette:2','ears','tail','tabby','spikes','fangs'],lore:'The shadow does the watching now. It takes the night shift and reports back, and so far it has never once been wrong about where you are.'},
 mimmock:{n:'Mimmock',t:'moss',sc:'shadow',s:1,evo:'fauxlith',evoLv:47,evoBond:35,rar:'Uncommon',arch:'tank',body:'squat',pal:['#7d8471','#c4c8b0','#5a6b52'],feat:['dapple','hornnub'],lore:'Spends most of the day being a rock, and is honestly better at it than several rocks.'},
 fauxlith:{n:'Fauxlith',t:'moss',sc:'shadow',s:2,rar:'Uncommon',arch:'tank',body:'wide',pal:['#6b7262','#b5baa2','#8a9aa8'],feat:['dapple','crystals','hornnub'],lore:'Has been a landmark on three maps and a boundary stone in one dispute. Moved once, to settle it.'},
 glimpsel:{n:'Glimpsel',t:'tide',sc:'shadow',s:2,rar:'Rare',arch:'spd',body:'teardrop',pal:['#3d4058','#8a8ca6','#6e6a9c'],iris:['#e8e2ff','#e8e2ff'],feat:['ears','wrap'],lore:'Only ever seen out of the corner of the eye. Look straight at it and it is a folded umbrella. Nobody in the house owns an umbrella.'}
});
ORDER.push('penumbit','furtivore','ambushade','mimmock','fauxlith','glimpsel');
