/* ============ story scenes, and the opening ============ */
/* The opening is the first thing a new game shows: tap-through screens, then done() (the egg choice). Skip is there from the
   first screen. The Guide's How to play section replays it. A scene is drawn from the game's own sprites, school symbols and
   map, in a 360 x 640 box, in front of the moving sky from js/stage.js:
     {html: layers and actors, sky, smoke, dust, push: camera creep 0-1, cue: music (null for silence), run(st,at,q): what happens when,
     panel: something to read or press in place of the words; the screen then only moves on from a [data-next] button in it}
   at(ms,fn) runs fn later unless the screen has been left; q(selector) finds something in this scene. */
const INTRO_VERB={order:'keeps',chaos:'breaks',rune:'writes',dream:'wanders',blood:'pays',void:'swallows',light:'shows',shadow:'hides',hollow:'hungers',ancestral:'remembers',wild:'grows'};
let INID=0;
const inRng=s=>()=>(s=(s*16807)%2147483647)/2147483647;
function inGlow(x,y,r,c,o=1,cl=''){const i='ing'+(++INID);return `<defs><radialGradient id="${i}"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient></defs><circle class="${cl}" cx="${x}" cy="${y}" r="${r}" fill="url(#${i})"/>`}
function inStars(n,seed,h){const r=inRng(seed);let o='';while(n--)o+=`<circle cx="${(r()*440-40).toFixed()}" cy="${(r()*h).toFixed()}" r="${(r()*1.5+.5).toFixed(1)}" fill="#fff" opacity="${(r()*.7+.25).toFixed(2)}"/>`;return o}
function inHill(y,a,c,seed){const r=inRng(seed*7919),p=[];for(let i=-2;i<=8;i++)p.push([i*60,y+(r()-.5)*a]);let d=`M-120 1200V${p[0][1]}`;
  for(let i=1;i<p.length;i++){const m=p[i][0]-30;d+=`C${m} ${p[i-1][1]} ${m} ${p[i][1]} ${p[i][0]} ${p[i][1]}`}return `<path d="${d}V1200Z" fill="${c}"/>`}
function inPeaks(y,a,c,seed){const r=inRng(seed*7919);let d=`M-90 1200V${y}`;for(let x=-90;x<=450;x+=30)d+=`L${x} ${(y-(x/30&1?a*(.5+r()*.5):0)).toFixed()}`;return `<path d="${d}V1200Z" fill="${c}"/>`}
const inTx=(t,x,y,w=600,a='middle')=>`<text x="${x}" y="${y}" font-size="13" font-weight="${w}" text-anchor="${a}" fill="#fff">${t}</text>`;
const inBdg=(k,x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r+1}" fill="#fff" opacity=".85"/>`+scBadge(k).replace('<svg ',`<svg x="${x-r}" y="${y-r}" width="${2*r}" height="${2*r}" `);

/* the key: six arcs of the bow, three lengths of shaft, two teeth, one piece per school in SC_ORDER.
   keyPieces() gives each piece's path, corner stars and middle; the intro draws it whole, the star chart lit piece by piece. */
function keyPieces(){const P=[],cx=180,cy=170,R=68,f=n=>n.toFixed(1);
  for(let i=0;i<6;i++){const a=i*60+6,b=a+48,mid=(a+b)/2,m=mid*Math.PI/180,q=(d,r)=>{const t=d*Math.PI/180;return [cx+9*Math.sin(m)+r*Math.sin(t),cy-9*Math.cos(m)-r*Math.cos(t)]},pt=(d,r)=>q(d,r).map(f).join(' ');
    P.push({d:`M${pt(a,R+17)}A${R+17} ${R+17} 0 0 1 ${pt(b,R+17)}L${pt(b-4,R-17)}A${R-17} ${R-17} 0 0 0 ${pt(a+3,R-17)}Z`,s:[q(a,R+17),q(mid,R+17),q(b,R+17),q(b-4,R-17),q(a+3,R-17)],x:cx+(R+9)*Math.sin(m),y:cy-(R+9)*Math.cos(m)})}
  for(const [x,y,...s] of [[180,282,[164,262],[196,267],[196,303],[164,297]],[185,329,[169,309],[201,315],[201,349],[169,354]],[177,382,[161,362],[193,357],[193,401],[177,410],[161,401]],[231,344,[210,330],[254,325],[251,359],[211,363]],[225,399,[204,380],[244,383],[247,417],[205,413]]])P.push({d:'M'+s.map(p=>p.join(' ')).join('L')+'Z',s,x,y});
  return P}

/* a flat layer, z: how much it moves with the camera (0 far, 2 near) */
const stL=(svg,z=1,c='')=>`<div class="ly ${c}" style="--z:${z}"><svg viewBox="0 0 360 640">${svg}</svg></div>`;
/* something that stands in the scene. o: in (how it arrives), d (when, s), idle (how it keeps moving), z, c */
let stN=0;
const stA=(html,x,y,w,o={})=>`<div class="ac ${o.c||''}" style="--x:${x};--y:${y};--w:${w};--z:${o.z===undefined?1:o.z}"><div class="${o.in?'in-'+o.in:''}" style="--d:${o.d||0}s"><div class="${o.idle?'id-'+o.idle:''}" style="--o:-${(++stN*1.37%5).toFixed(2)}s">${html}</div></div></div>`;
/* a creature drawn only in stars: every outline becomes a string of them */
const stGhost=(id,mood='ok')=>draw(id,mood).replace(/ stroke-(dasharray|linecap|width)="[^"]*"/g,'').replace(/fill="(?!none)[^"]*"/g,'fill="#9fc8ff" fill-opacity=".06"').replace(/stroke="(?!none)[^"]*"/g,'stroke="#e6f1ff" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="0 9.5"').replace('<svg ','<svg class="gh" ');
const stWarden=r=>portrait(bossChar(r,-1));
const stHouse=(x,y,s,w,i,f='#241733')=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-15 0V-15L-18-14L0-31L18-14L15-15V0Z" fill="${f}"/><path d="M7-25v-9h5v14z" fill="${f}"/><path d="M-19-13L0-32L19-13" fill="none" stroke="#5a4162" stroke-width="1.6" stroke-linecap="round"/><path d="M-10 0v-9a3.4 3.4 0 0 1 6.8 0v9z" fill="#120a1b"/><rect x="2" y="-12" width="8" height="8" rx="1" fill="#120a1b"/></g>`;
const stLamp=(x,y,s,i,o)=>`<div class="ac lamp" data-l="${i}" style="--x:${x+6*s-24*s};--y:${y-8*s-24*s};--w:${48*s};--z:${o||1}"><svg viewBox="0 0 48 48"><g class="fl" style="--o:-${(i*.7)%3}s">${inGlow(24,24,24,'#ffc866',.75)}</g><rect x="20" y="20" width="8" height="8" rx="1" fill="#ffe7a3"/><path d="M24 20v8M20 24h8" stroke="#a86a2a" stroke-width=".9"/></svg></div>`;
/* the gate's mountain; the doorway is x 130-230, y 236-392 */
const stMountain=()=>'<path d="M-150 1200L-60 520L-10 440L22 350L58 300L84 214L122 160L146 96L176 48L204 88L222 130L262 186L280 250L318 306L336 372L382 440L430 530L520 1200Z" fill="#33405f"/>'
  +'<path d="M176 48L204 88L222 130L262 186L280 250L318 306L336 372L382 440L430 530L520 1200H250L286 470L262 360L250 250L214 170L190 120Z" fill="#212a44"/>'
  +'<path d="M146 96L122 160L84 214L96 250L116 214L130 224L150 160ZM22 350L-10 440L20 410L40 430L52 350ZM300 330L286 400L310 470L330 420Z" fill="#3f4e72" opacity=".7"/>'
  +'<path d="M176 48L204 88L222 130L240 156L218 148L208 172L192 138L178 168L160 134L142 172L130 150L146 96Z" fill="#eef4fb"/><path d="M176 48L204 88L222 130L240 156L218 148L208 172L192 138L186 90Z" fill="#aebfd8"/>'
  +'<path d="M58 300L84 214L100 192L98 226L84 244L80 276ZM280 250L318 306L312 312L294 292L282 290Z" fill="#dfe8f4"/>';
const stArch=()=>'<path d="M112 392V286a68 68 0 0 1 136 0v106z" fill="#59688c"/><path d="M112 392V286a68 68 0 0 1 136 0v106" fill="none" stroke="#1a2238" stroke-width="3"/>'
  +[-80,-52,-26,0,26,52,80].map(a=>{const t=a*Math.PI/180,p=r=>(180+r*Math.sin(t)).toFixed(1)+' '+(286-r*Math.cos(t)).toFixed(1);return `<path d="M${p(50)}L${p(68)}" stroke="#1a2238" stroke-width="2.5"/>`}).join('')+'<path d="M112 322h18M112 356h18M230 322h18M230 356h18" stroke="#1a2238" stroke-width="2.5"/><path d="M130 392V286a50 50 0 0 1 100 0v106z" fill="#f2faff"/>';
const stSteps=()=>[[392,66],[408,76],[424,88],[440,102]].map(([y,w],i)=>`<path d="M${180-w} ${y}h${2*w}l6 16h-${2*w+12}z" fill="${i%2?'#4d5b7d':'#5c6b90'}"/><path d="M${180-w*.6} ${y+1}h${w*1.2}" stroke="#cfe6ff" stroke-width="2" opacity="${.5-i*.11}"/>`).join('');
/* one door, hinged on its outer edge */
const stDoor=l=>`<svg viewBox="0 0 50 156"><path d="${l?'M0 156V50A50 50 0 0 1 50 0V156Z':'M50 156V50A50 50 0 0 0 0 0V156Z'}" fill="#4a3a34" stroke="#17111a" stroke-width="3" stroke-linejoin="round"/><path d="M17 ${l?14:8}V156M34 ${l?8:14}V156" stroke="#17111a" stroke-width="2"/><path d="M0 62H50M0 130H50" stroke="#8c98b4" stroke-width="6"/><circle cx="${l?43:7}" cy="98" r="4" fill="#d9b25a"/></svg>`;
/* the map, lying on the ground */
function stMap(){const G=MAP_SVG.regions,rs=keyRegions(),k=r=>r.map||r.id;
  return `<div class="tilt"><div class="turn"><svg viewBox="0 0 960 640"><path d="${MAP_SVG.coast}" fill="#0a1526" transform="translate(0 26)" opacity=".85"/><path d="${MAP_SVG.coast}" fill="#1c2942"/>${rs.map((r,i)=>`<path class="rg" data-r="${i}" d="${G[k(r)].d}" fill="${SC[r.sc].c}" stroke="#ffffff66" stroke-width="2.5"/>`).join('')}<path d="${G.sealed.d}" fill="#eef2f6"/>${rs.map((r,i)=>`<circle class="mk" data-m="${i}" cx="${G[k(r)].label[0]}" cy="${G[k(r)].label[1]}" r="2" fill="none"/>`).join('')}</svg></div></div>`}
const stFire=()=>`<svg viewBox="0 0 100 100"><path d="M18 88l58-14M82 88L24 74" stroke="#3d2415" stroke-width="10" stroke-linecap="round"/><g class="fm" style="--o:0s"><path d="M50 12C58 34 78 44 70 66A21 21 0 0 1 30 68C24 50 42 42 50 12Z" fill="#ff7a2a"/></g><g class="fm" style="--o:-.3s"><path d="M51 34C56 48 68 54 62 68A13 13 0 0 1 38 69C35 56 47 52 51 34Z" fill="#ffc24a"/></g><g class="fm" style="--o:-.55s"><path d="M50 52C53 60 58 63 55 70A6 6 0 0 1 44 70C43 63 48 61 50 52Z" fill="#fff3c4"/></g></svg>`;
const ST_NIGHT={top:'#071226',mid:'#16344f',bot:'#2a4a55',neb:.35,nebA:'#2f6a8a',nebB:'#4a4a8a',star:.9,lx:112,ly:455,li:.85,lc:'#ff9a3c'};
const ST_FLOCK=[[60,96],[180,80],[300,100],[110,176],[240,171],[56,256],[180,251],[304,256],[95,341],[205,336],[305,346]];

/* [words, scene, who speaks] */
const INTRO=[
 ['Before anyone drew a map there was only the sky, and the sky was full of creatures.',()=>({cue:'sky',push:.5,
  sky:{neb:1,nebA:'#3c6ad0',nebB:'#8a4ab0',band:1,star:1.1,x:-.4},dust:[16,{c:['#cfe6ff','#ffe9b0'],up:2,r:1.4,blink:1}],
  html:[['drip',-24,86,168,.6],['prismit',214,46,130,.4],['ashmere',150,170,236,1.3],['smolt',-6,262,190,1],['sprig',196,384,130,.7]].map(([k,x,y,w,z],i)=>stA(stGhost(k),x,y,w,{in:'glim',d:.5+i*.7,idle:i%2?'swimr':'swim',z})).join(''),
  run(st,at){const f=()=>{st.star(380,Math.random()*150,60+Math.random()*120,220+Math.random()*160,{d:1.1,r:2});at(2600+Math.random()*2600,f)};at(3600,f)}})],
 ['Two hounds kept them. One marbled like a night sea. One dark as the gap between two lightning strikes.',()=>({cue:'hounds',push:.7,
  sky:{top:'#040a20',mid:'#0f2450',bot:'#2b5a80',neb:.8,nebA:'#3f86c8',nebB:'#6a4ab0',band:.5,x:.1,aur:.5,lx:115,ly:190,li:.35,lc:'#8fc4ff'},dust:[14,{c:['#cfe6ff','#ffe27a'],up:5}],
  html:['ashmere','jaxen'].map((k,i)=>{const p=[[2,66,236],[112,216,232]][i],d=[.9,2.5][i];return stA(`<div class="fill" style="--d:${d}s">${stGhost(k,'happy')}<div>${draw(k,'happy')}</div></div>`,...p,{in:'glim',d:d-.8,idle:'bob',z:[.9,1.5][i]})}).join(''),
  run(st,at){at(1000,()=>{st.ring(120,190,'#9cd0ff',150,{flat:1,d:1.3});st.burst(120,190,'#bfe4ff',26,120,{g:-10});playCry('ashmere')});
   const zap=n=>{st.bolt(250+Math.random()*60,-120,230+Math.random()*50,250);st.flash('#dfe6ff',n?.22:.5,.4);if(!n){st.shake(9);SFX.thunder()}};
   at(2600,()=>{zap(0);st.burst(240,330,'#ffe27a',26,130,{g:-10});st.glide({lx:215,ly:270,li:.5},1)});at(2850,()=>zap(1));at(4300,()=>playCry('jaxen'));const f=()=>{zap(1);at(4200+Math.random()*3500,f)};at(7600,f)}})],
 ['They kept eleven flocks, and every flock had a magic of its own.',()=>({cue:'flocks',push:.25,
  sky:{top:'#040a1c',mid:'#0c2146',bot:'#1b4468',neb:.7,nebA:'#3c62b8',nebB:'#7a4aa8',band:.4,x:.35,lx:180,ly:220,li:.2,lc:'#bfe0ff'},dust:[14,{c:SC_ORDER.map(k=>shade(SC[k].c,.35)),up:4}],
  html:stL(`<path class="thr" pathLength="100" d="M${ST_FLOCK.map(p=>p.join(' ')).join('L')}" fill="none" stroke="#bfe0ff" stroke-width="1.6"/>`,.8)
   +SC_ORDER.map((k,i)=>{const [x,y]=ST_FLOCK[i],c=shade(SC[k].c,.4);return stA(`<svg viewBox="0 0 100 100"><g>${inGlow(50,40,40,c,.55)}</g><g class="orb" style="--o:-${i*.6}s;--s:${i%2?'':'-'}360deg"><rect width="100" height="80" fill="none"/>${[0,1,2,3].map(j=>{const a=j*1.7+i;return `<circle cx="${(50+30*Math.cos(a)).toFixed(1)}" cy="${(40+30*Math.sin(a)).toFixed(1)}" r="${2.4-j*.35}" fill="${c}"/>`}).join('')}</g>${inBdg(k,50,40,19)}${inTx(SC[k].n,50,78,700)}${inTx(INTRO_VERB[k],50,93,400)}</svg>`,x-50,y-40,100,{in:'pop',c:'fk f'+i,z:.8+i%3*.25})}).join(''),
  run(st,at,q){SC_ORDER.forEach((k,i)=>{const [x,y]=ST_FLOCK[i],c=shade(SC[k].c,.4);at(300+i*330,()=>st.star(i%2?400:-40,560,x,y,{c,d:.75,r:3.4,bend:i%2?-50:50,land(){const e=q('.f'+i);if(!e)return;e.classList.add('go');st.ring(x,y,c,42,{flat:1});st.burst(x,y,c,10,70,{g:0});SFX.wisp()}}))});if(st.calm)return}})],
 ['Far below, a darkness called the Gloam was putting the world out, one light at a time.',()=>{const H=[[38,404,1.15],[92,388,.95],[140,412,1.25],[200,392,1],[256,408,1.2],[316,390,1],[70,446,1.5],[172,456,1.6],[286,450,1.55]];return {cue:'gloam',push:1,
  sky:{top:'#0b0718',mid:'#2a1740',bot:'#7a4550',neb:.35,nebA:'#6a3a70',nebB:'#a0506a',star:.35,lx:290,ly:345,li:.55,lc:'#ff9d5c'},smoke:{amt:0,up:0,c:'#07030d',rim:'#6d3f9a'},
  html:stL(inHill(352,40,'#34203f',4),.4)+stL(inHill(384,30,'#22142e',8)+H.slice(0,6).map(h=>stHouse(...h)).join(''),.8)+H.slice(0,6).map((h,i)=>stLamp(...h,i,.8)).join('')+stL(inHill(436,22,'#170d21',5)+H.slice(6).map(h=>stHouse(...h)).join(''),1.4)+H.slice(6).map((h,i)=>stLamp(...h,i+6,1.4)).join('')+stL(inHill(500,20,'#0d0714',6),1.9),
  run(st,at,q){st.smoke({amt:.26},.1);at(150,()=>st.smoke({amt:.7},8));at(200,()=>SFX.gloam());[0,2,1,4,3,5].forEach((n,i)=>at(1500+i*1050,()=>{const e=q(`[data-l="${n}"]`);if(e){e.classList.add('out');SFX.lamp();const h=H[n];st.burst(h[0],h[1]-12,'#8a6a8a',5,24,{g:-40})}}));at(4000,()=>st.glide({li:.18,mid:'#180c28',bot:'#3a2036'},5));at(8200,()=>SFX.gloam())}}}],
 ['So the hounds sent down stars to chase it off. Whatever a star fell into woke up. People called them Gloamlings.',()=>{const C=[['sprig',14,226,136],['smolt',196,236,146],['drip',64,322,154],['mimmock',208,356,140]];return {cue:'falling',push:.35,
  sky:{top:'#0a1a38',mid:'#24607a',bot:'#6fb8a0',neb:.5,nebA:'#4a9ac0',nebB:'#7a6ac0',star:.9,aur:.55,lx:180,ly:330,li:.35,lc:'#ffe9a8'},smoke:{amt:.72,up:0,c:'#07030d',rim:'#4b2a6b'},dust:[20,{c:['#ffe9a8','#d8ffd0'],up:9,y0:280,y1:520,blink:1}],
  html:stL(inHill(300,34,'#2c6a66',3),.4)+stL(inHill(348,24,'#1f5552',7)+inGrass(348,26,'#2f7a68',4),.8)+C.slice(0,2).map(c=>stSpot(c,.8)).join('')+stL(inHill(438,18,'#17443f',9)+inGrass(440,34,'#2a6a58',5),1.3)+C.slice(2).map(c=>stSpot(c,1.2)).join('')+stL(inHill(520,16,'#0e2d2c',12),1.8),
  run(st,at,q){const hit=[500,1350,2200,3050];C.forEach(([k,x,y,w],i)=>{const a=x+w/2,b=y+w*.86;at(hit[i],()=>st.star(a+150,b-420,a,b,{d:.62,r:5.5,c:'#fff0b8',len:.3,land(){const e=q('.c-'+k);if(!e)return;e.classList.add('go');st.hole(a,b-60,1.5,5);st.ring(a,b,'#ffe9a8',95);st.burst(a,b,'#ffe9a8',24,130,{flat:.5,lift:90,g:220});st.flash('#fff3c8',.16,.3);st.shake(5);SFX.star();at(350,()=>playCry(k))}}))});
   at(600,()=>st.smoke({amt:0},5));const f=()=>{const z=Math.random()*380;st.star(z+120,-90,z,200+Math.random()*130,{d:.7,r:2.2,land(){}});at(260+Math.random()*700,f)};at(300,f)}}}],
 ['It worked. Then one night, somebody left the gate open.',()=>({cue:'gate',push:1.5,
  sky:{top:'#060c22',mid:'#1b2f55',bot:'#52688e',neb:.55,nebA:'#4a6ab0',nebB:'#5a4a90',x:.7,star:1.1,band:.4,lx:180,ly:318,li:.05,ray:0,lc:'#cfe8ff'},smoke:{amt:.3,up:1,c:'#8fa6cc',rim:'#d5e4f8'},dust:[34,{c:['#ffffff'],up:-16,wind:-9,side:16,r:1.1}],
  html:stL(inPeaks(400,150,'#2a3b60',9),.3)+stL(stMountain(),.8)+stL(stArch(),.8,'arch')+`<div class="ac door" style="--x:130;--y:236;--w:50;--z:.8">${stDoor(1)}</div><div class="ac door r" style="--x:180;--y:236;--w:50;--z:.8">${stDoor(0)}</div>`+stL(inGlow(180,314,170,'#cfe8ff',.9),.8,'gl')+stL(stSteps(),.8)+stL(inPeaks(505,70,'#141d35',5),1.6),
  run(st,at,q){at(900,()=>{SFX.gate();q('.door').classList.add('go')});at(1900,()=>{q('.gl').classList.add('go');st.glide({li:1.1,ray:1.1,mid:'#2f4a78',bot:'#7f98c0'},1.6)});at(2350,()=>{st.shake(9);st.flash('#e6f4ff',.45,.7);st.burst(180,320,'#dff0ff',30,220,{g:0})});
   const f=()=>{const a=-Math.PI*(.06+Math.random()*.88),r=430+Math.random()*120;st.star(180+(Math.random()-.5)*50,300+Math.random()*50,180+Math.cos(a)*r,300+Math.sin(a)*r,{d:1.5+Math.random()*.8,r:2.6+Math.random()*2,c:pick(['#dff0ff','#ffe9b0','#cfd8ff']),len:.2,bend:(Math.random()-.5)*90});at(70+Math.random()*130,f)};at(2400,f)}})],
 ['Thousands came down at once. Where each flock landed, the land took after it. They call it Starfold.',()=>({cue:'landing',push:.5,
  sky:{top:'#040a1c',mid:'#0f2850',bot:'#16375a',neb:.7,nebA:'#3c6ad0',nebB:'#3c9ab0',x:1,star:.9,lx:180,ly:215,li:.3,lc:'#9cc8ff'},dust:[14,{c:['#cfe6ff'],up:4}],
  html:stA(stMap(),-2,86,364,{in:'land',z:.9,c:'mapw'})+stL(keyRegions().map((r,i)=>`<g class="nm" data-n="${i}">${inBdg(r.sc,i%2?200:32,356+(i>>1)*25,10)}${inTx(esc(r.n),i%2?217:49,361+(i>>1)*25,600,'start')}</g>`).join(''),.6),
  run(st,at,q){const rs=keyRegions(),hit=i=>{const m=q(`[data-m="${i}"]`);if(!m)return;const b=st.box.getBoundingClientRect(),p=m.getBoundingClientRect(),u=b.width/360,x=(p.left+p.width/2-b.left)/u,y=(p.top+p.height/2-b.top)/u,c=shade(SC[rs[i].sc].c,.45);
    st.star(x+130,y-430,x,y,{d:.6,r:4.5,c,len:.3,land(){const g=q(`[data-r="${i}"]`);if(!g)return;g.classList.add('on');q(`[data-n="${i}"]`).classList.add('on');st.ring(x,y,c,58,{flat:.55});st.burst(x,y,c,14,90,{flat:.6,lift:60,g:160});st.shake(4);SFX.star()}})};
   rs.forEach((_,i)=>at(1700+i*330,()=>hit(i)));const f=()=>{const z=Math.random()*340;st.star(z+110,-80,z,150+Math.random()*150,{d:.6,r:1.8});at(90+Math.random()*(st.calm?1:260),f)};if(!st.calm)at(300,f)}})],
 ['Eleven Wardens would not let them be taken back. They shut the gate, broke the key and kept a piece each.',()=>{const P=keyPieces(),rs=keyRegions(),W=SC_ORDER.map((k,i)=>{const a=(i/11)*Math.PI*2-Math.PI/2;return {k,r:rs.find(r=>r.sc===k),x:180+140*Math.cos(a),y:262+188*Math.sin(a)}});const sc=.6,pt=p=>[180+(p.x-180)*sc,262+(p.y-255)*sc];return {cue:'key',push:.3,
  sky:{top:'#0d0820',mid:'#3a2350',bot:'#241238',neb:.8,nebA:'#8a4a90',nebB:'#c08040',star:.8,x:1.3,lx:180,ly:262,li:.75,lc:'#ffcf7a',ray:.35},dust:[18,{c:['#ffd98a','#ffffff'],up:5}],
  html:W.map((w,i)=>stA(`<div class="wd" data-w="${i}" style="--c:${SC[w.k].c}">${stWarden(w.r)}</div>`,w.x-29,w.y-29,58,{in:'pop',d:.3+i*.09,z:.5})).join('')
   +stL(`<g class="kshake"><g transform="translate(180 262) scale(${sc}) translate(-180 -255)">${P.map(({d,x,y},i)=>{const k=SC_ORDER[i];return `<g class="pc" data-p="${i}" style="--tx:${((W[i].x-180)/sc+180-x).toFixed(0)}px;--ty:${((W[i].y+25-262)/sc+255-y).toFixed(0)}px;--r:${(i*47%90)-45}deg"><path d="${d}" fill="${SC[k].c}" stroke="#ffe2a0" stroke-width="3" stroke-linejoin="round"/>${inBdg(k,+x.toFixed(1),+y.toFixed(1),12)}</g>`}).join('')}</g></g>`,1),
  run(st,at,q){at(1500,()=>q('.kshake').classList.add('go'));at(2300,()=>{q('.kshake').classList.remove('go');SFX.shatter();st.flash('#ffe9b8',.8,.6);st.shake(16);st.ring(180,262,'#ffe2a0',210,{flat:1,d:1});st.burst(180,262,'#ffe2a0',60,260,{g:60});st.glide({li:.3,ray:0},1.5);
    P.forEach((p,i)=>{const e=q(`[data-p="${i}"]`);if(!e)return;e.classList.add('out');at(1000+i*130,()=>{e.classList.add('home');at(st.calm?0:620,()=>{const w=q(`[data-w="${i}"]`);if(!w)return;w.classList.add('on');st.ring(W[i].x,W[i].y,shade(SC[W[i].k].c,.45),44,{flat:1});SFX.wisp()})})})})}}}],
 ['The gate was me. I\'m Silas. I had one job.',()=>stSilas(0),'Silas'],
 ['Eleven Wardens, eleven pieces. I\'d go myself, but they know my face. Are you even listening? Are you asleep?',()=>stSilas(1),'Silas']
];
function inGrass(y,n,c,seed){const r=inRng(seed*7919);let o='';while(n--){const x=(r()*440-40).toFixed(),b=(y+r()*60).toFixed();o+=`M${x} ${b}q-1-8-5-12M${x} ${b}q1-9 1-15M${x} ${b}q2-7 6-11`}return `<path d="${o}" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round"/>`}
/* where a star lands: a pool of light, then somebody blinking in it */
const stSpot=([k,x,y,w],z)=>`<div class="ac spot c-${k}" style="--x:${x};--y:${y};--w:${w};--z:${z}"><svg class="pool" viewBox="0 0 200 200">${`<g transform="translate(100 172) scale(1 .3)">${inGlow(0,0,130,'#ffe9a8',.85)}</g>`}</svg><div class="hopin"><div class="id-hop" style="--o:-${(x*.013).toFixed(2)}s">${draw(k,'happy')}</div></div></div>`;
/* the night the game starts: a fire, a mountain with a shut gate a long way off, and him */
const stSilas=near=>({cue:'silas',push:near?1.6:.2,sky:ST_NIGHT,smoke:{amt:.16,up:1,c:'#4a6a80',rim:'#7a9ab0'},dust:[22,{c:['#ff9a3c','#ffd27a'],up:34,y0:380,y1:470,side:26,r:1.2}],
  html:stL(`<g transform="translate(246 196) scale(.42)">${stMountain()}<path d="M130 392V286a50 50 0 0 1 100 0v106z" fill="#141b30"/></g>`,.2)+stL(inHill(388,24,'#12303a',11),.5)+stL(inHill(432,12,'#0b1f28',14)+inGrass(432,26,'#17404a',15),1)
   +stA(stFire(),68,392,92,{z:1.1})+`<div class="ac ${near?'near':''}" style="--x:${near?52:92};--y:${near?150:206};--w:${near?292:240};--z:1.2"><div class="${near?'in-lean':'in-rise'}"><div class="id-sway" style="--o:0s"><div class="lit">${draw('silas','ok')}</div></div></div></div>`+(near?'<div class="lids"><i></i><i></i></div>':''),
  run(st,at){const f=()=>{st.glide({li:.7+Math.random()*.35},.18);at(140+Math.random()*160,f)};if(!st.calm)at(1700,f);if(!near)at(500,()=>SFX.weak())}});

function introCSS(){if($('#incss'))return;const s=document.createElement('style');s.id='incss';s.textContent=`
#intro{position:fixed;inset:0;z-index:95;background:#04030a;color:#fff;overflow:hidden;user-select:none;-webkit-user-select:none;transition:opacity .7s}
#intro.bye{opacity:0;pointer-events:none}
#intro .cv{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
#intro .box{position:absolute;left:50%;top:50%;width:calc(360*var(--u));height:calc(640*var(--u));margin:calc(-320*var(--u)) 0 0 calc(-180*var(--u));pointer-events:none}
#intro .sc{position:absolute;inset:0}
#intro .ly,#intro .ac{position:absolute;transform:translate(calc(var(--cx,0px)*var(--z)),calc(var(--cy,0px)*var(--z))) scale(calc(1 + var(--push,0)*.07*var(--z)));will-change:transform}
#intro .ly{inset:0;transform-origin:50% 50%}
#intro .ac{left:calc(var(--x)*var(--u));top:calc(var(--y)*var(--u));width:calc(var(--w)*var(--u));transform-origin:calc((180 - var(--x))*var(--u)) calc((320 - var(--y))*var(--u))}
#intro svg{display:block;width:100%;height:100%;overflow:visible;font-family:var(--f-body)}
#intro .ac svg{height:auto}
#intro .ui{position:absolute;inset:0;margin:0 auto;width:min(100vw,62vh)}
#intro .nx{position:absolute;inset:0;width:100%;border:0;background:none;outline:none}
#intro .bars{position:absolute;top:calc(12px + env(safe-area-inset-top,0px));left:16px;right:16px;display:flex;gap:4px;pointer-events:none}
#intro .bars i{flex:1;height:3px;border-radius:2px;background:#ffffff44;transition:background .4s}#intro .bars i.on{background:#fff}
#intro .sk{position:absolute;top:calc(18px + env(safe-area-inset-top,0px));right:6px;min-height:44px;min-width:60px;border:0;background:none;color:#fff;font-weight:700;text-shadow:0 1px 4px #000}
#intro .cp{position:absolute;inset:auto 0 0;pointer-events:none;padding:90px 22px calc(30px + env(safe-area-inset-bottom,0px));font:700 21px/1.28 var(--f-display);text-wrap:balance;text-shadow:0 1px 8px #000,0 0 2px #000}
#intro .shd{position:absolute;inset:auto 0 0;height:44%;background:linear-gradient(transparent,#00000066 45%,#000000b8);pointer-events:none}
#intro .cp.si{padding:70px 14px calc(22px + env(safe-area-inset-bottom,0px))}#intro .cp div+div{margin-top:10px}#intro .cp.si div:not(.sp){padding:0 8px}
#intro .cp .sp{background:#f6faf5;color:#16302b;border-radius:18px;padding:12px 16px;font:400 16px/1.4 var(--f-body);text-wrap:pretty;text-shadow:none}#intro .cp .sp b{display:block;font-family:var(--f-display)}
#intro .pn{display:none}#intro.paneled .pn{position:absolute;inset:calc(34px + env(safe-area-inset-top,0px)) 14px calc(16px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;pointer-events:none}#intro.paneled .ui{width:min(100vw,max(62vh,468px))}#intro.paneled .cp,#intro.paneled .sk,#intro.paneled .nx{display:none}
#intro .pn>*{pointer-events:auto}#intro .pn .btn{width:100%;max-width:440px;flex:none}
#intro .nscr{width:100%;max-width:440px;min-height:0;display:flex;flex-direction:column;filter:drop-shadow(0 14px 22px #0009)}
#intro .nscr .rod{flex:none;height:26px;border-radius:9px;position:relative;z-index:1;background:linear-gradient(#a98243,#f3e0b1 30%,#dcc088 62%,#86602c);box-shadow:0 0 0 1.5px #6b4a20}#intro .nscr .rod::before,#intro .nscr .rod::after{content:"";position:absolute;top:5px;bottom:5px;width:9px;background:linear-gradient(#8a4a24,#c4753f 35%,#5a2c12);box-shadow:0 0 0 1.5px #3b2214}#intro .nscr .rod::before{left:-9px;border-radius:5px 0 0 5px}#intro .nscr .rod::after{right:-9px;border-radius:0 5px 5px 0}
#intro .nscr .pap{min-height:0;display:flex;margin:-2px 9px;background:linear-gradient(#7a552555,transparent 22px),linear-gradient(0deg,#7a552555,transparent 22px),linear-gradient(90deg,#c9a56a,#f0dfb4 7%,#f4e6c2 50%,#f0dfb4 93%,#c9a56a)}
#intro .ntx{overflow-y:auto;overscroll-behavior:contain;max-height:min(58vh,520px);padding:26px 22px 30px;color:#3b2616;font:400 16px/1.45 var(--f-body);outline:none;user-select:text;-webkit-user-select:text;scrollbar-width:thin;scrollbar-color:#a07a40 transparent;-webkit-mask:linear-gradient(transparent,#000 22px calc(100% - 30px),transparent);mask:linear-gradient(transparent,#000 22px calc(100% - 30px),transparent)}
#intro .ntx:focus-visible{outline:2px solid #8a5a14;outline-offset:-6px}
#intro .ntx h3{font-size:24px;margin:0 0 10px}#intro .ntx h4{font:700 17px/1.3 var(--f-display);margin:16px 0 2px;color:#8a3a1c}#intro .ntx p{margin:0 0 10px;text-wrap:pretty}#intro .ntx hr{border:0;border-top:2px dashed #b08a4c;margin:22px 0}#intro .ntx .sig{margin:18px 0 0;text-align:right;font:700 20px/1 var(--f-display);color:#8a3a1c}
#intro .gh{opacity:.95}#intro .gh .eyes{opacity:.9}
#intro .fill{position:relative}#intro .fill>div{position:absolute;inset:0}
#intro .orb{transform-origin:50px 40px}#intro .thr{opacity:.4}
#intro .arch{opacity:1}#intro .gl{opacity:0;transition:opacity 1.4s}#intro .gl.go{opacity:1}
#intro .door svg{transform-origin:0 50%;transform:perspective(500px) rotateY(0);transition:transform 1.9s cubic-bezier(.45,0,.2,1)}#intro .door.go svg{transform:perspective(500px) rotateY(-138deg)}
#intro .lamp{transition:opacity .5s}#intro .lamp.out{opacity:0}
#intro .tilt{perspective:calc(900*var(--u))}#intro .turn{transform:rotateX(46deg) rotateZ(-5deg)}#intro .rg{opacity:.13;transition:opacity .5s}#intro .rg.on{opacity:1}
#intro .nm{opacity:0;transition:opacity .5s}#intro .nm.on{opacity:1}
#intro .wd{border-radius:50%;overflow:hidden;aspect-ratio:1;background:#1a1226;box-shadow:0 0 0 2px #ffffff55;filter:brightness(.42) saturate(.5);transition:filter .5s,box-shadow .5s}#intro .wd.on{filter:none;box-shadow:0 0 0 3px var(--c),0 0 18px var(--c)}#intro .wd svg{transform:scale(1.12) translateY(3%)}
#intro .pc{transform-box:fill-box;transform-origin:50% 50%;transition:transform .9s cubic-bezier(.1,.8,.3,1)}#intro .pc.out{transform:translate(calc(var(--tx)*.42),calc(var(--ty)*.42)) rotate(var(--r))}#intro .pc.home{transition:transform .62s cubic-bezier(.6,0,.3,1);transform:translate(var(--tx),var(--ty)) scale(.62)}
#intro .fk>div,#intro .spot .hopin,#intro .spot .pool{opacity:0}#intro .fk.go>div,#intro .spot.go .hopin{opacity:1}#intro .spot.go .pool{opacity:1}
#intro .spot .pool{position:absolute;inset:0}
#intro .rush{transform:translate(var(--ex),var(--ey)) scale(.8)}#intro .rush .fig{position:absolute;inset:0;opacity:.6}#intro .bow{text-align:center}#intro .bow small{display:block;font:600 calc(9*var(--u))/1.2 var(--f-body);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:0 1px 3px #000a}#intro .ttl{font-family:var(--f-display);font-weight:800}
#intro .kwhole{opacity:0;transition:opacity 1.2s}#intro .kwhole.go{opacity:1}#intro .land{filter:brightness(.16);transition:filter 6s ease-out}#intro .land.go{filter:none}#intro .sun{transform:translateY(calc(210*var(--u)));transition:transform 7s cubic-bezier(.2,.6,.3,1)}#intro .sun.go{transform:none}#intro .sun.set{transform:translateY(calc(230*var(--u)));transition-timing-function:cubic-bezier(.5,0,.8,.6)}
#intro .door.r svg{transform-origin:100% 50%}#intro .door.r.go svg{transform:perspective(500px) rotateY(138deg)}
#intro .lit{filter:drop-shadow(calc(-3*var(--u)) 0 calc(3*var(--u)) #ff8a2a55)}
#intro .lids{position:absolute;inset:-100vh -100vw}#intro .lids i{position:absolute;left:0;right:0;height:52%;background:#04030a;transform:translateY(-100%);top:0}#intro .lids i+i{top:auto;bottom:0;transform:translateY(100%)}
@media (prefers-reduced-motion:reduce){#intro .land,#intro .sun{transition:none}}
@media (prefers-reduced-motion:no-preference){
#intro .sc{animation:inScn .9s both}#intro .sc.gone{animation:outScn .75s both}
#intro .cp span{animation:inWd .55s both;animation-delay:calc(.25s + var(--i)*45ms)}#intro .cp .sp{animation:inUp .5s .1s both}
#intro .in-rise{animation:inUp 1.1s cubic-bezier(.2,.8,.3,1) both;animation-delay:var(--d)}
#intro .nscr .pap{animation:unroll 1s .25s cubic-bezier(.3,.7,.2,1) both}#intro .pn .btn{animation:inUp .5s 1s both}
#intro .in-lean{animation:inLean 1.5s cubic-bezier(.3,.7,.2,1) both}
#intro .in-land{animation:inLand 1.6s cubic-bezier(.2,.8,.3,1) both}
#intro .rush{animation:rush 3.6s cubic-bezier(.3,.1,.8,.75) infinite both;animation-delay:var(--d)}
#intro .in-glim{animation:inGlim 1.8s both;animation-delay:var(--d)}
#intro .in-pop{animation:inPop .6s cubic-bezier(.2,1.5,.4,1) both;animation-delay:var(--d)}#intro .fk .in-pop{animation:none}#intro .fk.go .in-pop,#intro .spot.go .hopin{animation:inPop .6s cubic-bezier(.2,1.6,.4,1) both}
#intro .hopin{transform-origin:50% 88%}
#intro .fill>svg{animation:outFill 1s both;animation-delay:var(--d)}#intro .fill>div{animation:inFill 1.1s both;animation-delay:var(--d)}
#intro .id-bob{animation:idBob 5s ease-in-out infinite;animation-delay:var(--o)}
#intro .id-swim{animation:idSwim 13s ease-in-out infinite;animation-delay:var(--o)}#intro .id-swimr{animation:idSwim 15s ease-in-out infinite reverse;animation-delay:var(--o)}
#intro .id-hop{animation:idHop 2.7s ease-in-out infinite;animation-delay:var(--o);transform-origin:50% 88%}
#intro .id-breathe{animation:idBreathe 4.6s ease-in-out infinite;transform-origin:180px 314px}
#intro .id-sway{animation:idSway 4.2s ease-in-out infinite;transform-origin:50% 90%}
#intro .orb{animation:orb 9s linear infinite;animation-delay:var(--o)}
#intro .thr{stroke-dasharray:100;animation:thr 4.2s .4s linear both}
#intro .fl{animation:flick 2.3s ease-in-out infinite alternate;animation-delay:var(--o)}
#intro .fm{transform-origin:50px 80px;animation:flame .7s ease-in-out infinite alternate;animation-delay:var(--o)}
#intro .spot .pool{transition:opacity .4s}#intro .spot.go .pool{animation:flick 3s infinite alternate}
#intro .turn{animation:turn 26s ease-in-out infinite alternate}
#intro .rg.on{animation:rgOn .9s both}
#intro .kshake.go{animation:kshake .09s linear infinite}#intro .pc.home{animation:none}
#intro .eyes{animation:blink 5.2s infinite;animation-delay:var(--o,0s);transform-box:fill-box;transform-origin:50% 50%}
#intro .lids i{animation:lidA 8s 3.2s ease-in-out infinite}#intro .lids i+i{animation-name:lidB}}
@keyframes rush{0%{opacity:0;transform:translate(0,14%) scale(.06)}14%{opacity:1}78%{opacity:1}100%{opacity:0;transform:translate(calc(var(--ex)*1.9),calc(var(--ey)*1.9)) scale(1.9)}}
@keyframes inScn{from{opacity:0;transform:scale(1.06)}}@keyframes outScn{to{opacity:0;transform:scale(.95) translateY(-3%)}}
@keyframes unroll{from{max-height:0}to{max-height:600px}}@keyframes inWd{from{opacity:0;transform:translateY(8px)}}@keyframes inUp{from{opacity:0;transform:translateY(44px)}}
@keyframes inLean{from{transform:translate(8%,10%) scale(.82)}}@keyframes inLand{from{opacity:0;transform:translateY(26%) scale(.7)}}
@keyframes inGlim{from{opacity:0;filter:brightness(4)}}@keyframes inPop{from{opacity:0;transform:scale(.2)}}
@keyframes outFill{to{opacity:0}}@keyframes inFill{0%{opacity:0;filter:brightness(6) saturate(0)}45%{opacity:1;filter:brightness(2.4) saturate(.4)}}
@keyframes idBob{50%{transform:translateY(-4.5%) rotate(1.4deg)}}
@keyframes idSwim{0%,100%{transform:translate(-7%,2%) rotate(-5deg)}25%{transform:translate(2%,-7%) rotate(2deg)}50%{transform:translate(8%,1%) rotate(5deg)}75%{transform:translate(1%,7%) rotate(-1deg)}}
@keyframes idHop{0%,52%,100%{transform:none}8%{transform:scale(1.07,.9)}22%{transform:translateY(-13%) scale(.95,1.06)}36%{transform:scale(1.08,.9)}44%{transform:scale(.98,1.03)}}
@keyframes idBreathe{50%{transform:scale(1.012,1.022)}}
@keyframes idSway{50%{transform:rotate(2deg) translateY(-1.2%)}}
@keyframes orb{to{transform:rotate(var(--s))}}@keyframes thr{from{stroke-dashoffset:100}to{stroke-dashoffset:0}}
@keyframes flick{0%{opacity:1}30%{opacity:.78}55%{opacity:.95}100%{opacity:.7}}
@keyframes flame{from{transform:scale(1.04,.92) skewX(3deg)}to{transform:scale(.93,1.1) skewX(-4deg)}}
@keyframes turn{to{transform:rotateX(40deg) rotateZ(5deg)}}@keyframes rgOn{0%{opacity:1;fill:#fff}100%{opacity:1}}
@keyframes kshake{0%{transform:translate(1.4px,-1px)}50%{transform:translate(-1.6px,1.2px)}}
@keyframes lidA{0%,22%,40%,72%,100%{transform:translateY(-100%)}30%{transform:translateY(-34%)}54%,60%{transform:translateY(0)}}@keyframes lidB{0%,22%,40%,72%,100%{transform:translateY(100%)}30%{transform:translateY(42%)}54%,60%{transform:translateY(0)}}`;document.head.appendChild(s)}

/* A run of tap-through screens. list: [words, scene, who speaks]; words can also be a list of [who, words] lines, where
   who '' is the narrator. A scene is a function returning what the top of this file describes. o.done runs once, after the
   last screen or on Skip; a run without it is a replay, so Back on its first screen closes it. o.after: music to go back to. o.cues: the music of each screen, to get the next one ready. */
function playScenes(list,o={}){introCSS();const done=o.done,back=document.activeElement,el=document.createElement('div');el.id='intro';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',o.label||'Story');$('#layer').appendChild(el);let i=0,timers=[],over=false;
  const st=openStage(el),ui=document.createElement('div');ui.className='ui';el.insertAdjacentHTML('beforeend','<div class="shd"></div>');el.appendChild(ui);
  ui.innerHTML=`<button class="nx" aria-label="Next"></button><div class="bars" aria-hidden="true">${list.map(()=>'<i></i>').join('')}</div><button class="sk">Skip</button><div class="cp" role="status"></div><div class="pn"></div>`;
  /* phone Back: one screen back, and out of a replay from its first screen */
  el.close=()=>{if(i)show(i-1);else if(!done)end()};
  const quiet=()=>{timers.forEach(clearTimeout);timers=[]};
  const end=()=>{if(over)return;over=true;quiet();document.removeEventListener('keydown',key,true);el.classList.add('bye');el.inert=true;setTimeout(()=>{st.end();el.remove()},620);
    playMusic(o.after||'home');if(done)done();else if(back&&back.focus)back.focus()};
  let kept='';/* screens with the same s.keep are one picture: it stays put, and only its [data-who] is redrawn when s.who changes */
  const show=n=>{if(over)return;if(n>=list.length)return end();i=Math.max(0,n);quiet();const [t,art,who]=list[i],ls=Array.isArray(t)?t:[[who||'',t]],s=art();
    let sc=s.keep&&s.keep===kept?st.box.querySelector('.sc:not(.gone)'):null;kept=s.keep||'';
    if(sc){const h=sc.querySelector('[data-who]');if(h.dataset.who!==s.who){const t=document.createElement('div');t.innerHTML=s.html;h.replaceWith(t.querySelector('[data-who]'))}}
    else{st.box.querySelectorAll('.sc').forEach(x=>{if(x.classList.contains('gone'))return x.remove();x.classList.add('gone');setTimeout(()=>x.remove(),st.calm?0:760)});
      sc=document.createElement('div');sc.className='sc';sc.innerHTML=s.html;st.box.appendChild(sc);
      st.clear();st.clearHoles();st.sky(s.sky||{},n?1.5:.01);st.smoke(s.smoke||{amt:0},s.smoke?1.2:.8);st.push(s.push||0);if(s.dust)st.dust(...s.dust);}
    let w=0;const words=x=>x.split(' ').map(y=>`<span style="--i:${w++};display:inline-block">${esc(y)}</span>`).join(' ');
    $('.cp',ui).className='cp'+(ls[ls.length-1][0]?' si':'');$('.cp',ui).innerHTML=ls.map(([a,x])=>a?`<div class="sp"><b>${esc(a)}</b>${words(x)}</div>`:`<div>${words(x)}</div>`).join('');
    ui.querySelectorAll('.bars i').forEach((b,j)=>b.classList.toggle('on',j<=i));$('.pn',ui).innerHTML=s.panel||'';el.classList.toggle('paneled',!!s.panel);($('.pn [tabindex]',ui)||$('.nx',ui)).focus({preventScroll:true});
    playMusic(s.cue===undefined?o.cue||'gate':s.cue,1.1);const nx=list[i+1];if(nx&&o.cues)musSoon(o.cues[i+1]);
    if(s.run)s.run(st,(ms,f)=>{const id=setTimeout(f,st.calm?0:ms);timers.push(id)},x=>sc.querySelector(x))};
  const key=e=>{if(e.key==='Escape')end();else if(e.key==='ArrowRight')show(i+1);else if(e.key==='ArrowLeft')show(i-1);else return;e.preventDefault();e.stopPropagation()};
  document.addEventListener('keydown',key,true);
  el.onclick=e=>{ac();if(e.target.closest('.sk'))return end();if(e.target.closest('[data-next]'))return show(i+1);if(el.classList.contains('paneled'))return;const r=ui.getBoundingClientRect();show(e.detail&&e.clientX-r.left<r.width*.22?i-1:i+1)};
  show(0)}
const INTRO_CUE=['sky','hounds','flocks','gloam','falling','gate','landing','key','silas','silas'];
const storyIntro=done=>playScenes(INTRO,{done,cues:INTRO_CUE,label:'The story so far',after:done?'title':'home'});
