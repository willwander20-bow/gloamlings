/* ============ scenery: one drawn place per region ============ */
/* scenery(id,o) returns an SVG string. Drawn on a 400x480 board: the horizon sits near y 290, the far
   platform (where a foe stands) at 300,302 and the near one at 112,430 (o.bare leaves both out). Fights show the whole board anchored to
   its bottom edge; o.band crops a wide strip around the horizon for sheet headers and cards.
   Colours start from the region's own bg in data/regions.js. o.phase overrides the time of day.
   Everything is static SVG with a fixed seed per region, so a place looks the same on every visit. */
const SCENE_W=400,SCENE_H=480;
const scRnd=seed=>{let a=0;for(const ch of seed)a=(a*31+ch.charCodeAt(0))>>>0;return ()=>{a=(a+0x6D2B79F5)>>>0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}};
const scMany=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const scP=(d,f,x='')=>`<path d="${d}" fill="${f}" ${x}/>`;
const scL=(d,s,w=2,x='')=>`<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const scC=(x,y,r,f,o=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" opacity="${o}"/>`;
const scE=(x,y,rx,ry,f,o=1)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" opacity="${o}"/>`;
/* things that shine: drawn again, untinted, over the night */
const scLit=h=>`<g class="lit">${h}</g>`;
const scAt=(x,y,s,h)=>`<g transform="translate(${x},${y}) scale(${s})">${h}</g>`;
/* rolling skyline from x 0 to 400: y is its middle, a its height, n the number of humps */
function scHills(r,y,a,n,f,x=''){const w=400/n;let d=`M-10,480V${y}`,px=-10;for(let i=0;i<=n;i++){const nx=(i+.5)*w,ny=y+(r()-.5)*2*a;d+=` Q${px+(nx-px)/2},${ny-a*.7} ${nx},${ny}`;px=nx}return scP(d+`L410,${y}V480Z`,f,x)}
function scPeaks(r,y,a,n,f,snow){const w=400/n;let d=`M-20,480V${y}`,caps='';for(let i=0;i<n;i++){const x=i*w+w*(.3+r()*.4),h=a*(.55+r()*.45),l=x-w*.62,q=x+w*.62;d+=`L${l},${y} L${x},${y-h} L${q},${y}`;
    if(snow)caps+=scP(`M${x},${y-h} L${x-w*.17},${y-h*.72} L${x-w*.05},${y-h*.78} L${x+w*.04},${y-h*.68} L${x+w*.17},${y-h*.72}Z`,snow)}
  return scP(d+`L420,${y}V480Z`,f)+caps}
let scBare=false; /* true while drawing a band, which has nobody standing in it */
const scPads=(top,edge)=>scBare?'':[[300,303,96,17],[112,432,118,22]].map(([x,y,a,b])=>scE(x,y+6,a,b,edge)+scE(x,y,a,b,top)).join('');
/* After the ending (js/closing.js) no sky in the game has a sun, a moon or stars any more: it is black at every hour, with one
   star left. The ground below still follows the time of day, and so do the rules that depend on it. */
const starsGone=()=>!!(S&&S.ending);
const loneStar=(x,y,s)=>`<g class="lone" transform="translate(${x},${y}) scale(${s})">${scC(0,0,26,'#fff3c8',.08)}${scC(0,0,13,'#fff3c8',.16)}${scP('M0,-15L2.2,-2.2L15,0L2.2,2.2L0,15L-2.2,2.2L-15,0L-2.2,-2.2Z','#fffdf2')}</g>`;
/* whatever hangs in a region's sky by day */
const scSun=h=>starsGone()?'':h;
const scCloud=(x,y,s,f,o)=>scAt(x,y,s,`<g opacity="${starsGone()&&y<200?o*.18:o}">${scE(0,0,46,12,f)}${scE(-18,-8,20,13,f)}${scE(12,-12,25,17,f)}</g>`);
const scReed=(x,y,s,f,h)=>scAt(x,y,s,scL('M0,0Q-3,-34 2,-62M8,0Q10,-26 20,-44M-8,0Q-12,-22 -20,-36',f,2.6)+(h?`<rect x="-1.6" y="-74" width="7" height="20" rx="3.5" fill="${h}"/>`:''));
const scTree=(x,y,s,t,f)=>scAt(x,y,s,`<rect x="-3" y="-22" width="6" height="24" fill="${t}"/>${scC(0,-38,19,f)}${scC(-13,-28,13,f)}${scC(13,-28,13,f)}`);

const SCENES={
 reed(r,a,b){return scSun(scLit(scC(96,120,26,'#fff6cf',.9)))+scCloud(250,100,1,'#fff',.5)+scCloud(110,170,.7,'#fff',.35)
   +scHills(r,268,16,5,shade(b,.28))+scMany(9,i=>scTree(18+i*46+r()*14,276+r()*8,.62+r()*.3,'#28483c',shade(b,.08+r()*.1)))
   +scP('M-10,284H410V480H-10Z','#5fa79b')+scMany(9,()=>{const x=r()*380,y=292+r()*90;return scL(`M${x},${y}h${16+r()*34}`,'#d9f3e6',1.8,'opacity=".4"')})
   +scP('M-10,372Q90,340 210,366T410,392V480H-10Z',shade(b,-.05))+scPads(shade(b,.24),shade(b,-.25))
   +[[186,330],[60,318],[222,352]].map(([x,y],i)=>scE(x,y,17,5,'#3f8a5a')+(i<2?scC(x+3,y-5,4,'#f6c6d8'):'')).join('')
   +scReed(24,330,1,shade(b,-.25),'#6b4a2a')+scReed(380,352,1.25,shade(b,-.3),'#6b4a2a')+scReed(4,478,1.7,shade(b,-.45),'#59401f')+scReed(392,482,1.6,shade(b,-.45),'#59401f')+scReed(252,482,.9,shade(b,-.4))},
 cinder(r,a,b){return scSun(scLit(scC(300,150,34,'#ffe2a6',.85)))+scP('M-10,300L70,176Q88,162 108,176L210,300Z',shade(b,-.12))+scLit(scP('M70,176Q88,162 108,176L99,186L90,180L80,188Z','#ffb04a'))
   +scE(86,150,26,12,shade(b,.35),.55)+scE(104,124,34,15,shade(b,.4),.4)+scE(136,94,44,17,shade(b,.45),.28)
   +scP('M196,300L262,222H318L390,300Z',shade(b,.1))+scP('M262,222H318L330,236H252Z',shade(b,.26))+scHills(r,288,7,4,shade(b,.02))
   +scP('M-10,300H410V480H-10Z',shade(b,-.12))+scMany(13,()=>{const x=r()*400,y=316+r()*150;const d=`M${x},${y}l${10+r()*16},${5+r()*7}l${8+r()*12},${-6+r()*4}l${8+r()*14},${6+r()*8}`,hot=r()<.45,l=scL(d,hot?'#ff8a3c':shade(b,-.42),2.4,'opacity=".85"');return hot?scLit(l):l})
   +scPads(shade(b,.2),shade(b,-.4))+scLit(scMany(16,()=>scC(r()*400,180+r()*250,1.2+r()*1.8,'#ffcf7a',.8)))
   +scP('M-10,480V430Q14,414 38,440L52,480Z',shade(b,-.45))+scP('M410,480V446Q388,436 366,462L358,480Z',shade(b,-.45))},
 gloam(r,a,b){const dead=(x,y,s)=>scAt(x,y,s,scL('M0,0Q-4,-40 4,-86M1,-40Q18,-54 26,-78M2,-56Q-16,-66 -22,-90M4,-70Q12,-84 12,-100',shade(b,-.25),6)),lamp=(x,y)=>scL(`M${x},${y-34}V${y-9}`,shade(b,-.3),1.5)+scLit(scC(x,y,21,'#ffd27a',.16)+scC(x,y,11,'#ffd27a',.3)+`<rect x="${x-5}" y="${y-8}" width="10" height="14" rx="3" fill="#ffe3a0" stroke="${shade(b,-.4)}" stroke-width="1.6"/>`);
   return scSun(scLit(scP('M110,80A30,30 0 1 0 139,118A27,27 0 0 1 110,80Z','#e9e2ff')))+scHills(r,274,14,4,shade(a,-.22))+scE(120,268,220,15,'#d9d2ff',.2)+dead(44,308,1.35)+dead(362,300,1.1)+dead(208,292,.66)+lamp(80,214)+lamp(330,232)
   +scP('M-10,300H410V480H-10Z',shade(b,.1))+scE(210,340,150,14,'#8f84d6',.35)+scE(40,372,90,10,'#8f84d6',.3)+scPads(shade(b,.26),shade(b,-.35))
   +scE(320,284,190,10,'#d9d2ff',.18)+scE(80,392,210,13,'#d9d2ff',.12)+scLit(scMany(9,()=>scC(20+r()*360,210+r()*210,1.8,'#b9ffe0',.9)))
   +scReed(8,480,1.4,shade(b,-.45))+scReed(388,484,1.5,shade(b,-.45),shade(b,-.3))},
 ridge(r,a,b){return scCloud(80,96,1.5,shade(b,.12),.75)+scCloud(290,70,1.9,shade(b,.04),.8)+scCloud(200,130,1.2,shade(b,.22),.6)
   +scLit(scP('M292,86L268,132H284L266,176L310,122H292L306,86Z','#ffe27a'))+scPeaks(r,300,150,4,shade(a,-.12),'#f1f5ff')+scPeaks(r,308,84,6,shade(b,.12),'#d5def2')
   +scP('M-10,306H410V480H-10Z',shade(b,.02))+scMany(10,()=>{const x=r()*390,y=326+r()*140;return scP(`M${x},${y}l8,-9l12,2l6,8Z`,shade(b,.2))})
   +scPads(shade(b,.32),shade(b,-.32))+scMany(8,()=>{const x=r()*380,y=170+r()*220;return scL(`M${x},${y}q14,-6 30,0`,'#fff',1.6,'opacity=".3"')})
   +scP('M-10,480V420L16,404L40,446L60,480Z',shade(b,-.35))+scP('M410,480V426L386,440L364,480Z',shade(b,-.35))},
 tallyholm(r,a,b){const house=(x,w,h,c)=>`<rect x="${x}" y="${284-h}" width="${w}" height="${h}" fill="${c}"/>`+scP(`M${x-4},${284-h}L${x+w/2},${268-h}L${x+w+4},${284-h}Z`,shade(b,-.15))+scLit(scMany(Math.floor(h/18),j=>`<rect x="${x+w/2-9}" y="${290-h+j*18}" width="6" height="8" fill="#ffe9ad"/><rect x="${x+w/2+3}" y="${290-h+j*18}" width="6" height="8" fill="#ffe9ad"/>`)),hedge=(x,y,w,h)=>`<rect x="${x}" y="${y-h}" width="${w}" height="${h}" rx="5" fill="#2e6a4a"/><rect x="${x}" y="${y-h}" width="${w}" height="${h*.35}" rx="5" fill="#47875f"/>`;
   return scSun(scLit(scC(80,110,26,'#fff3cd',.9)))+scCloud(320,90,1,'#fff',.6)+scCloud(60,170,.7,'#fff',.45)+house(12,40,46,'#c9d4ea')+house(60,34,62,'#dfe6f4')+house(236,40,52,'#d3dcee')+house(284,32,68,'#c9d4ea')+house(326,46,44,'#dfe6f4')
   +`<rect x="140" y="150" width="46" height="136" fill="#eef2fa"/>`+scP('M134,150L163,108L192,150Z',shade(b,-.1))+scLit(scC(163,176,15,'#fff')+`<circle cx="163" cy="176" r="15" fill="none" stroke="${b}" stroke-width="3"/>`+scL('M163,176V166M163,176H170',b,2.4))
   +scP('M-10,282H410V480H-10Z','#7fb08a')+scMany(5,i=>hedge(6+i*82,300,60,17))+scP('M176,300H226L330,480H70Z','#e4dcc6',' opacity=".75"')+scPads('#a9cfa6','#467a5b')+hedge(-14,384,74,30)+hedge(346,398,74,32)
   +scMany(3,i=>scAt(214+i*26,140,.8,scP('M0,0Q8,-9 14,-1Q20,-9 28,0Q19,-3 14,4Q9,-3 0,0Z','#33415c')))+hedge(-20,484,78,36)+hedge(350,484,78,34)},
 inkfells(r,a,b){const g=['M-5,-52H5M0,-52V-34M-5,-42L5,-36','M-5,-54L5,-46L-5,-38M0,-34V-28','M0,-54V-30M0,-48L6,-42M0,-40L-6,-34'],st=(x,y,s,i)=>scAt(x,y,s,scP('M-16,4L-13,-62Q0,-76 13,-60L16,4Z',shade(b,-.12))+scP('M4,-70Q13,-64 13,-60L16,4H6Z',shade(b,-.3))+scLit(scL(g[i%3],'#d9ccff',2.6)));
   return scSun(scLit(scC(318,112,24,'#fdf4ff',.85)))+scCloud(120,110,1.1,'#fff',.3)+scHills(r,250,24,3,shade(a,-.12))+scHills(r,276,14,4,shade(b,.24))+st(40,296,.9,0)+st(88,290,.62,1)+st(196,294,.8,2)+st(372,300,1,1)
   +scP('M-10,296H410V480H-10Z',shade(b,.06))+scMany(24,()=>{const x=r()*400,y=312+r()*150;return scL(`M${x},${y}q3,-8 0,-12M${x+5},${y}q4,-6 5,-9`,shade(b,.34),1.6)})+scPads(shade(b,.28),shade(b,-.3))
   +scLit(scMany(7,i=>scAt(20+r()*360,170+r()*170,.42,scL(g[i%3],'#e8deff',4,'opacity=".6"'))))+st(2,486,1.3,2)+st(396,492,1.2,0)},
 lullmere(r,a,b){const isle=(x,y,s)=>scAt(x,y,s,scP('M-40,0Q-26,34 0,40Q26,32 40,0Z',shade(b,-.05))+scE(0,0,40,9,'#cfe6c9')+scTree(-6,0,.8,'#6b4a5a','#f3b9dc')+scTree(16,2,.5,'#6b4a5a','#e59acb'));
   return scSun(scLit(scC(204,122,42,'#fff6e6',.95))+scC(204,122,62,'#fff6e6',.18))+scCloud(70,96,1.2,'#fff',.55)+scCloud(330,148,1.1,'#fff',.5)+isle(76,196,.8)+isle(342,214,.62)
   +scHills(r,284,10,5,shade(b,.3))+scP('M-10,288H410V480H-10Z',shade(b,.12))+scSun(scLit(scMany(8,i=>scE(204+(r()-.5)*14,300+i*13,34-i*2+r()*10,2.4,'#fff3dc',.5))))
   +scMany(10,()=>{const x=r()*380,y=300+r()*170;return scL(`M${x},${y}q8,-5 16,0t16,0`,'#f3d9ff',1.8,'opacity=".45"')})+scPads('#b9d8b8',shade(b,-.25))
   +scMany(starsGone()?0:11,()=>scP('M0,-5L1.4,-1.4L5,0L1.4,1.4L0,5L-1.4,1.4L-5,0L-1.4,-1.4Z','#fff',`opacity=".8" transform="translate(${(r()*400).toFixed(0)},${(60+r()*210).toFixed(0)}) scale(${(.5+r()*.7).toFixed(2)})"`))+scCloud(10,476,1.5,'#fff',.35)+scCloud(392,480,1.5,'#fff',.35)},
 heartmoor(r,a,b){const th=(x,y,s,f=1)=>scAt(x,y,s,scL(`M0,0C${8*f},-34 ${40*f},-40 ${34*f},-70C${30*f},-90 ${6*f},-86 ${12*f},-68M${17*f},-34l${-10*f},-6M${33*f},-54l${10*f},-7`,shade(b,-.42),6));
   return scSun(scLit(scC(296,124,38,'#ffd9c2',.9)))+scCloud(100,120,1.3,shade(a,.45),.5)+scHills(r,254,22,3,shade(a,-.1))+scHills(r,280,14,4,shade(b,.16))+scP('M-10,300Q110,282 210,300T410,296V480H-10Z',shade(b,-.05))
   +scLit(scL('M-10,350C60,330 90,380 160,352S250,320 410,348','#ff8f85',3.4,'opacity=".6"'))+scL('M160,352C180,390 240,400 260,440S330,470 410,452','#ff8f85',2.8,'opacity=".5"')+scL('M90,362C70,400 30,400 -10,430','#ff8f85',2.6,'opacity=".5"')
   +scPads(shade(b,.2),shade(b,-.32))+scMany(26,()=>scC(r()*400,310+r()*160,2+r()*2,['#e58bb4','#c65a8c','#f3b0c4'][Math.floor(r()*3)],.85))+th(20,304,1)+th(384,300,.8,-1)+th(-4,484,1.6)+th(404,486,1.5,-1)},
 nullreach(r,a,b){const sh=(x,y,s)=>scP('M0,-26L12,-4L4,22L-9,10L-12,-8Z',shade(b,-.25),`transform="translate(${x},${y}) scale(${s}) rotate(${x%40-20})"`)+scP('M0,-26L12,-4L0,4Z',shade(b,.25),`transform="translate(${x},${y}) scale(${s}) rotate(${x%40-20})"`);
   return scSun(scC(136,134,54,'#fff',.16)+scLit(scC(136,134,42,'#f5f5ff',.95)+scC(136,134,36,'#1d1a26'))+scMany(5,i=>`<ellipse cx="136" cy="134" rx="${72+i*26}" ry="${66+i*24}" fill="none" stroke="#fff" stroke-width="1.2" opacity="${.22-i*.035}"/>`))
   +sh(300,150,1.1)+sh(346,206,.7)+sh(246,206,.55)+sh(44,226,.8)+scHills(r,292,4,3,shade(b,.12))+scP('M-10,298H410V480H-10Z',shade(b,-.08))
   +[[210,336,40,8],[40,350,30,7],[350,372,46,10],[250,452,54,12]].map(([x,y,w,h])=>scE(x,y,w,h,shade(b,.2))+scE(x,y+2,w*.84,h*.75,shade(b,-.4))).join('')+scPads(shade(b,.3),shade(b,-.42))+sh(16,440,1.6)+sh(390,452,1.3)},
 candlecoast(r,a,b){const can=(x,y,s)=>scAt(x,y,s,scLit(scC(0,-74,26,'#ffd97a',.28))+`<rect x="-11" y="-56" width="22" height="60" rx="5" fill="#fbf3df"/>`+scP('M-11,-46Q-6,-34 -5,-48Q0,-26 4,-48Q8,-38 11,-46V-52Q0,-60 -11,-52Z','#e7d8b4')+scLit(scP('M0,-88Q9,-74 0,-62Q-9,-74 0,-88Z','#ffb53a')+scP('M0,-78Q4,-71 0,-64Q-4,-71 0,-78Z','#fff3c4')));
   return scSun(scC(230,250,56,'#fff3c0',.35)+scLit(scP('M192,250A38,38 0 0 1 268,250V268H192Z','#fff8dc')))+scCloud(80,110,1.2,'#fff',.6)+scCloud(330,140,.9,'#fff',.55)+scP('M-10,268H410V480H-10Z','#6fb0b4')+scMany(starsGone()?0:8,i=>scE(230+(r()-.5)*20,276+i*9,46-i*3,2,'#fff3c0',.7))+scMany(8,()=>{const x=r()*380;return scL(`M${x},${280+r()*70}q8,-4 16,0t16,0`,'#e9f7ee',1.6,'opacity=".6"')})
   +scP('M-10,300V250Q30,240 60,262L92,300Z',shade(b,-.25))+scP('M30,254L34,176H50L54,254Z','#fdf8ea')+scP('M31.500,226H52.500L53.300,240H30.800ZM33,196H51L51.700,210H32.300Z','#d0643c')+scLit(`<rect x="33" y="160" width="18" height="16" fill="#ffe27a"/>`)+scP('M29,161L42,147L55,161Z','#d0643c')+scLit(scP('M51,164L190,132V192L51,172Z','#fff3c0','opacity=".35"'))
   +scP('M-10,372Q120,334 230,352T410,320V480H-10Z','#e8d7a2')+scP('M-10,378Q120,340 230,358T410,326','none','stroke="#fff" stroke-width="4" opacity=".7"')+scPads('#f6eac2',shade(b,-.12))+can(374,318,.7)+can(204,372,.62)+can(6,486,1.35)+can(394,492,1.25)},
 veilwood(r,a,b){const tr=(x,w,f,y)=>scP(`M${x-w/2},-10H${x+w/2}Q${x+w*.38},${y*.6} ${x+w*.95},${y}H${x-w*.95}Q${x-w*.38},${y*.6} ${x-w/2},-10Z`,f),eye=(x,y,s)=>scLit(scAt(x,y,s,scP('M-9,0Q-5,-6 0,-1Q-4,4 -9,0ZM9,0Q5,-6 0,-1Q4,4 9,0Z','#f4e9a0')));
   return scMany(9,i=>tr(16+i*46+r()*16,10+r()*5,shade(a,-.14),288))+scE(200,256,260,34,'#e8ecff',.22)+scMany(6,i=>tr(4+i*76+r()*22,20+r()*8,shade(b,.02),304))+eye(132,204,1)+eye(262,160,.8)+eye(338,226,.9)+eye(58,142,.7)
   +scP('M-10,296H410V480H-10Z',shade(b,-.14))+scE(200,316,250,12,'#e8ecff',.12)+scMany(12,()=>{const x=r()*390,y=320+r()*140;return scL(`M${x},${y}q8,-10 18,-3`,shade(b,.12),2)})+scPads(shade(b,.2),shade(b,-.42))
   +tr(-6,52,shade(b,-.42),480)+tr(410,46,shade(b,-.42),480)+eye(14,232,1.1)+scE(60,-6,90,40,shade(b,-.42))+scE(340,-10,110,46,shade(b,-.42))},
 sealed(r,a,b){return scMany(7,i=>scCloud(20+i*62,120+r()*160,1.2+r(),'#fff',.6))+scHills(r,290,12,5,shade(a,.4))+scP('M-10,300H410V480H-10Z',shade(a,.2))+scPads('#fff',shade(b,.4))}
};
/* night, dusk and dawn colour any place by multiplying over it; night adds stars */
const SCENE_TINT={night:'#6470b8',dusk:'#e0aabf',dawn:'#ffdfca'},SCENE_TINT_OUT={night:'#59629a',dusk:'#8f86ac',dawn:'#a5a0bd',day:'#b9bdd6'};
function scenery(id,o={}){const z=REGION[id]||REGIONS[0],draw=SCENES[z.id]||SCENES.reed,[a,b]=z.bg,ph=o.phase||dayPhase(),out=starsGone(),t=(out?SCENE_TINT_OUT:SCENE_TINT)[ph],r=scRnd(z.id),g='sc'+(++GID);scBare=!!(o.band||o.bare);const place=draw(r,a,b);scBare=false;
  const stars=out?loneStar(312,64,.8):ph==='night'?scMany(26,()=>scC((r()*400).toFixed(0),(r()*200).toFixed(0),(.7+r()).toFixed(1),'#fff',.75)):'';
  return `<svg class="scn" viewBox="${o.band?'0 156 400 150':`0 0 ${SCENE_W} ${SCENE_H}`}" preserveAspectRatio="xMidY${o.band?'Mid':'Max'} slice" aria-hidden="true"><defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1">${out?'<stop offset="0" stop-color="#000"/><stop offset=".45" stop-color="#04050a"/><stop offset=".62" stop-color="#1a1c28"/>':`<stop offset="0" stop-color="${shade(a,-.06)}"/><stop offset=".62" stop-color="${shade(a,.42)}"/>`}<stop offset="1" stop-color="${b}"/></linearGradient></defs><rect x="-10" y="-10" width="420" height="500" fill="url(#${g})"/>${place}${t?`<rect x="-10" y="-10" width="420" height="500" fill="${t}" style="mix-blend-mode:multiply"/>`:''}${stars}${ph==='night'||ph==='dusk'?`<g class="lits">${place}</g>`:''}</svg>`}
/* Home: the fen outside the den, coloured by SKY for the time of day. The pet stands in the middle at 200,268. */
function homeScene(){const ph=dayPhase(),out=starsGone(),[h1,h2,k1,k2]=SKY[ph],s1=out?'#000000':h1,s2=out?'#11131e':h2,g1=out?shade(k1,-.25):k1,g2=out?shade(k2,-.25):k2,r=scRnd('home'),g='sc'+(++GID),dark=ph==='night',lit=dark||out||ph==='dusk';
  const far=shade(g2,dark?-.1:.12),hut=scAt(58,206,1,`<path d="M-30,16V-6Q-28,-34 0,-38Q28,-34 30,-6V16Z" fill="${shade(g2,-.12)}"/><path d="M-38,-2Q-30,-46 0,-52Q30,-46 38,-2Q0,-18 -38,-2Z" fill="${shade(g1,-.22)}"/><path d="M-9,16V0Q-8,-10 0,-10Q8,-10 9,0V16Z" fill="${shade(g2,-.5)}"/><circle cx="19" cy="-2" r="5" fill="${lit?'#ffe08a':shade(g2,.5)}"/>${lit?scC(19,-2,14,'#ffe08a',.22):''}`);
  return `<svg class="scn" viewBox="0 0 400 320" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s1}"/><stop offset=".7" stop-color="${s2}"/></linearGradient></defs><rect x="-60" y="-60" width="520" height="400" fill="url(#${g})"/>
   ${out?loneStar(318,92,.95):dark?scMany(30,()=>scC((r()*400).toFixed(0),(r()*150).toFixed(0),(.6+r()).toFixed(1),'#fff',.8)):''}
   ${out?'':dark?scC(326,122,40,'#e9e8ff',.12)+scC(326,122,20,'#f2f0ff'):scC(326,122,46,'#fff3b8',.35)+scC(326,122,26,'#fff3b8')}${ph==='day'&&!out?scCloud(226,84,.8,'#fff',.55)+scCloud(80,130,.7,'#fff',.4):''}
   ${scHills(r,196,14,4,shade(g1,dark?.06:.3))}${scMany(8,i=>scTree(110+i*42+r()*10,210+r()*4,.5+r()*.25,shade(g2,-.3),far))}${scP('M-60,212H460V340H-60Z',out?'#131c2c':dark?'#27466a':ph==='dusk'?'#a8705f':'#79bcae')}${scMany(7,()=>{const x=r()*380,y=218+r()*14;return scL(`M${x},${y}h${14+r()*26}`,'#fff',1.4,'opacity=".35"')})}${hut}
   <path d="M-60,340V250Q80,206 200,222T460,238V340Z" fill="${g1}"/><path d="M-60,340V296Q90,256 220,276T460,282V340Z" fill="${g2}"/>
   ${scMany(16,()=>{const x=r()*400,y=246+r()*60;return scL(`M${x},${y}q2,-7 -1,-10M${x+4},${y}q3,-5 5,-7`,shade(g1,.16),1.6)})}${ph==='night'?'':scMany(7,i=>scC(r()*400,250+r()*56,2.4,['#fff3b8','#f3b0c4','#fff'][i%3],.9))}
   ${S&&S.bed?scE(200,276,92,19,'#5b3f8f')+scE(200,271,84,15,'#8a6bc4'):''}
   ${scReed(16,326,1.35,shade(g2,-.3),'#6b4a2a')}${scReed(44,330,.95,shade(g2,-.22))}${scReed(384,328,1.5,shade(g2,-.3),'#6b4a2a')}${scReed(352,330,1,shade(g2,-.22),'#6b4a2a')}</svg>`}
