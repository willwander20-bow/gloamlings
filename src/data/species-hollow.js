/* ============ Hollow: new creatures (2.0) ============ */
/* 3 lines, 6 creatures, designs approved by Justin on 2026-12-02.
   Fields beyond species.js: rar (Common, Uncommon, Rare) and the draw flags float, blank and fade (see art.js).
   Moves come from SC_LEARN.hollow (data/moves/hollow.js); evolution conditions from EVO_COND. */
/* Hollow: four new parts */
if(typeof FX!=='undefined')Object.assign(FX,{ // art parts; skipped when tools load only the data files
  /* a ragged hem where the legs should be: for float bodies */
  tatters(c,a){const k=+a||1,m=shade(c.p[0],-.08),st=shade(c.p[0],-.35),top=c.cy+c.ry*.15,bot=Math.min(c.cy+c.ry+22*k,197),n=5;let d=`M${c.cx-c.rx*.96},${top}`;
    for(let i=0;i<=n;i++){const u=i/n,x=c.cx-c.rx*.92+u*c.rx*1.84,y=bot-(i%2?0:9*k)-(i===0||i===n?6:0);d+=` L${(x-c.rx*.16).toFixed(1)},${(y-10*k).toFixed(1)} L${x.toFixed(1)},${y.toFixed(1)}`}
    d+=` L${c.cx+c.rx*.96},${top}Z`;
    return [`<g><animateTransform attributeName="transform" type="translate" values="0 0;2.5 0;0 0;-2.5 0;0 0" dur="3.6s" repeatCount="indefinite"/><path d="${d}" fill="${m}" stroke="${st}" stroke-width="3" stroke-linejoin="round"/></g>`,'']},
  /* a seedling that has given up: stem bent over, leaves hanging */
  wilt(c){const x=c.cx+4,y=c.cy-c.ry+4,st='#6b5a3e',lf=c.p[2],ls=shade(lf,-.35),k=c.s===1?1.15:1.4;
    return [`<g transform="translate(${x} ${y}) scale(${k})"><path d="M0,0 Q-2,-22 14,-28 Q26,-30 28,-14" stroke="${st}" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M28,-14 Q42,-6 36,12 Q22,2 28,-14Z" fill="${lf}" stroke="${ls}" stroke-width="2" stroke-linejoin="round"/><path d="M12,-27 Q0,-12 8,2 Q20,-12 12,-27Z" fill="${shade(lf,.12)}" stroke="${ls}" stroke-width="2" stroke-linejoin="round"/></g>`,'']},
  /* roots reaching out along the ground and up the body */
  roots(c){const col=c.p[2],st=shade(col,-.35),g=Math.min(c.cy+c.ry+4,190);let back='',front='';
    for(const s of[-1,1]){const x0=c.cx+s*c.rx*.55,y0=c.cy+c.ry*.6;
      back+=`<path d="M${x0},${y0} Q${x0+s*c.rx*.45},${g-6} ${c.cx+s*(c.rx+26)},${g}" stroke="${st}" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M${x0},${y0} Q${x0+s*c.rx*.45},${g-6} ${c.cx+s*(c.rx+26)},${g}" stroke="${col}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M${c.cx+s*(c.rx+4)},${g-4} q${s*8},-12 ${s*18},-14" stroke="${col}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
      front+=`<path d="M${c.cx+s*c.rx*.9},${c.cy+c.ry} Q${c.cx+s*c.rx*.75},${c.cy+c.ry*.55} ${c.cx+s*c.rx*.9},${c.cy+c.ry*.15} M${c.cx+s*c.rx*.78},${c.cy+c.ry*.55} q${-s*8},-6 ${-s*10},-16" stroke="${col}" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".85"/>`}
    return [back,`<g clip-path="url(#${c.id}c)">${front}</g>`]},
  /* a flame that gives light and no heat */
  coldflame(c,a){const k=+a||1,x=c.cx,y=c.cy-c.ry+6,g=c.p[2];
    return [`<g transform="translate(${x} ${y}) scale(${k})"><circle cx="0" cy="-20" r="24" fill="${g}" opacity=".18"><animate attributeName="opacity" values=".12;.28;.12" dur="2.9s" repeatCount="indefinite"/></circle><path d="M-11,4 Q-15,-12 -2,-34 Q0,-24 6,-30 Q15,-14 11,4Z" fill="${g}" stroke="${shade(g,-.35)}" stroke-width="2.2" stroke-linejoin="round"><animateTransform attributeName="transform" type="skewX" values="0;4;-3;0" dur="2.2s" repeatCount="indefinite"/></path><path d="M-5,3 Q-7,-8 0,-18 Q7,-8 5,3Z" fill="#effffb"/></g>`,c.x.wax?`<g clip-path="url(#${c.id}c)">${[[-.55,26],[-.18,14],[.3,34],[.62,18]].map(([dx,h])=>{const wx=c.cx+dx*c.rx,wy=c.cy-c.ry*(1-Math.abs(dx)*.45)-4;return `<path d="M${wx-7},${wy} L${wx-7},${wy+h} a7,7 0 0,0 14,0 L${wx+7},${wy}Z" fill="${shade(c.p[0],.2)}" stroke="${shade(c.p[0],-.25)}" stroke-width="2"/>`}).join('')}</g>`:'']}
});
Object.assign(SP,{
 shivlet:{n:'Shivlet',t:'tide',sc:'hollow',s:1,evo:'rimewraith',evoLv:38,evoBond:30,rar:'Common',arch:'sneak',body:'tiny',float:true,pal:['#a9d3cc','#e8f6f3','#8fdcec'],feat:['tatters:.8'],lore:'Small, chilly, and drawn to anything warm. Takes your seat the moment you stand up, and looks wounded when you want it back.'},
 rimewraith:{n:'Rimewraith',t:'tide',sc:'hollow',s:2,evo:'hoarmourn',evoLv:114,evoBond:60,rar:'Common',arch:'sneak',body:'tall',float:true,pal:['#7fbcb3','#dcf0ec','#a6e6f2'],feat:['crystals','tatters:1'],lore:'Leaves frost on the inside of windows. Drifts up to fires, sighs at them, and they go out. It only wanted to sit closer.'},
 hoarmourn:{n:'Hoarmourn',t:'tide',sc:'hollow',s:3,rar:'Common',arch:'sneak',body:'big',float:true,pal:['#4f938a','#c4e3dd','#b4eef6'],iris:['#e6fbff','#e6fbff'],feat:['crystals','floppy','tatters:1.25'],lore:'Grieves loudly, mostly about the temperature. The air goes still and white around it, and the kettle will not boil for a week.'},
 droopkin:{n:'Droopkin',t:'moss',sc:'hollow',s:1,evo:'barrowroot',evoLv:47,evoBond:35,rar:'Uncommon',arch:'tank',body:'squat',pal:['#9a977a','#d6d2b8','#9c8a5a'],feat:['wilt'],lore:'A seedling that gave up halfway and made it everyone else\'s problem. Plants near it start drooping out of sympathy.'},
 barrowroot:{n:'Barrowroot',t:'moss',sc:'hollow',s:2,rar:'Uncommon',arch:'tank',body:'lumpy',pal:['#6f7a5e','#b9b79c','#7a6244'],feat:['wilt','roots','hornnub'],lore:'An old burial mound that got up and wandered off. Nothing grows within a stone\'s throw of it. It calls this a lawn.'},
 gutterglim:{n:'Gutterglim',t:'ember',sc:'hollow',s:2,rar:'Rare',arch:'str',body:'tall',pal:['#e4ddc8','#f8f4e8','#5fd8c0'],x:{wax:1},feat:['coldflame:1.15'],lore:'A candle that burns cold. Gives light and takes heat, which it considers a fair trade. Nobody else was consulted.'}
});
ORDER.push('shivlet','rimewraith','hoarmourn','droopkin','barrowroot','gutterglim');
