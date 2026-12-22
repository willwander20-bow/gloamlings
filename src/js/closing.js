/* ============ the ending ============ */
/* Plays once, after the last piece of the gate key: when you leave that fight's result screen, or at the next start if the
   game was closed before then. The star chart replays it. S.ending: when it was seen, filled in lazily. From then on every
   night sky in the game is black (starsGone in js/scenery.js).
   Same scene format as js/intro.js. A line can be a function, for words that depend on the save. */
const endingDue=()=>!S.ending&&keyCount()===keyRegions().length;
const partyNow=()=>S.party.map(byId).filter(Boolean);
/* your party, side by side around x, each w wide */
const clParty=(mood,x,y,w,idle)=>{const ps=partyNow(),n=ps.length;return ps.map((c,i)=>stA(draw(c.sp,mood),x+(i-(n-1)/2)*w*.94-w/2,y+(i%2?w*.1:0),w,{in:'rise',d:.3+i*.2,idle,z:1.3})).join('')};
const CL_BLACK={top:'#000000',mid:'#020204',bot:'#0a0c12',star:0,neb:0,band:0,li:0,lc:'#fff3c8'};
const CL_NIGHT={top:'#050b1e',mid:'#12305a',bot:'#3a6a88',neb:.8,nebA:'#3c6ad0',nebB:'#8a4ab0',band:.4,star:1.1,lx:180,ly:210,li:.2,lc:'#ffe2a0'};
const CL_TOWN=[[40,418,1.1],[96,402,.95],[150,424,1.2],[212,404,1],[268,420,1.15],[326,402,.95],[74,462,1.5],[180,470,1.6],[290,464,1.5]];
const clTown=dim=>{const c=(a,b)=>dim?shade(a,-.45):a;return stL(inHill(372,34,c('#1d3f58'),4),.5)+stL(inHill(400,26,c('#15304a'),8)+CL_TOWN.slice(0,6).map(h=>stHouse(...h)).join(''),.8)+CL_TOWN.slice(0,6).map((h,i)=>stLamp(...h,i,.8)).join('')
  +stL(inHill(452,20,c('#0d2036'),5)+CL_TOWN.slice(6).map(h=>stHouse(...h)).join(''),1.4)+CL_TOWN.slice(6).map((h,i)=>stLamp(...h,i+6,1.4)).join('')+stL(inHill(520,18,c('#081626'),6),1.9)};
/* the gate, with everyone in front of it: the Wardens in two lines up the slope, Silas and your party at the foot of the steps */
const CL_GATE={top:'#060c22',mid:'#1b2f55',bot:'#52688e',neb:.7,nebA:'#4a6ab0',nebB:'#5a4a90',x:.7,star:1.3,band:.5,lx:180,ly:318,li:.05,ray:0,lc:'#cfe8ff'};
const clGate=(open,mood)=>stL(inPeaks(400,150,'#2a3b60',9),.3)+stL(stMountain(),.8)+stL(stArch(),.8,'arch')
  +[1,0].map(l=>`<div class="ac door ${l?'':'r'}${open?' go':''}" style="--x:${l?130:180};--y:236;--w:50;--z:.8">${stDoor(l)}</div>`).join('')+stL(inGlow(180,314,170,'#cfe8ff',.9),.8,'gl'+(open?' go':''))+stL(stSteps(),.8)
  +keyRegions().map((r,i)=>{const l=i%2,k=i>>1;return stA(`<div class="wd on" style="--c:${SC[r.sc].c}">${stWarden(r)}</div>`,(l?258+k*13:58-k*11),258+k*27,40+k*2,{in:open?'':'pop',d:.3+i*.12,z:.9})}).join('')
  +stA(draw('silas','ok'),204,388,96,{in:open?'':'rise',d:.9,idle:'sway',z:1.2})+clParty(mood||'ok',124,410,58,'hop');
/* a star coming out through the gate and falling somewhere over Starfold */
const clPour=(st,n=1)=>{while(n--){const a=Math.PI*(.04+Math.random()*.92)*(Math.random()<.3?-1:1),r=430+Math.random()*140;st.star(180+(Math.random()-.5)*50,290+Math.random()*60,180+Math.cos(a)*r,310+Math.sin(a)*r,{d:1+Math.random()*.9,r:2.6+Math.random()*2.4,c:pick(['#dff0ff','#ffe9b0','#cfd8ff']),len:.2,bend:(Math.random()-.5)*110})}};
const CL_DAWN={top:'#3d5c9c',mid:'#e39a7c',bot:'#ffe3ae',star:0,neb:.12,nebA:'#ffb08a',nebB:'#ffd9a8',band:0,lx:180,li:.8,ray:.35,lc:'#ffd58a'};
const clSun=(x,y)=>stL(inGlow(x,y,92,'#fff1c0',.8)+`<circle cx="${x}" cy="${y}" r="30" fill="#fffbe6"/>`,.3);
const clDawnHills=()=>inHill(372,34,'#7a8f86',4)+inHill(394,28,'#4f7a68',7)+inHill(438,14,'#2f5a4c',5)+inGrass(438,30,'#5c9474',5);
const clStill=h=>h.replace(/in-(pop|rise)/g,'');
/* n kinds of creature you have met, or some that everyone has */
const clKinds=n=>{const met=ORDER.filter(id=>S.seen[id]&&!SP[id].legend),from=met.length<n?ORDER.filter(id=>!SP[id].legend):met;return Array.from({length:n},(_,i)=>from[Math.floor(i*from.length/n)])};
const clEve=()=>({cue:'gate',push:1,sky:CL_GATE,smoke:{amt:.2,up:1,c:'#8fa6cc',rim:'#d5e4f8'},dust:[26,{c:['#ffffff'],up:-16,wind:-9,side:16,r:1.1}],html:clStill(clGate())});
const CLOSING=[
 /* 1. the key goes back together */
 [[['','The eleven pieces will not lie still. They pull toward each other until there is only a key.']],()=>{const P=keyPieces();return {cue:'key',push:.6,
  sky:{top:'#0d0820',mid:'#3a2350',bot:'#241238',neb:.8,nebA:'#8a4a90',nebB:'#c08040',star:.9,lx:180,ly:230,li:.15,lc:'#ffcf7a'},dust:[18,{c:['#ffd98a','#ffffff'],up:5}],
  html:stL(`<g class="kshake"><g transform="translate(180 232) scale(.82) translate(-180 -255)"><g class="kwhole">${inGlow(180,255,230,'#ffcf7a',.55)}</g>${P.map(({d,x,y},i)=>{const k=SC_ORDER[i],a=i/11*6.283-1.571;return `<g class="pc home" data-p="${i}" style="--tx:${(180+165*Math.cos(a)-x).toFixed(0)}px;--ty:${(255+225*Math.sin(a)-y).toFixed(0)}px"><path d="${d}" fill="${SC[k].c}" stroke="#ffe2a0" stroke-width="3" stroke-linejoin="round"/>${inBdg(k,+x.toFixed(1),+y.toFixed(1),12)}</g>`}).join('')}</g></g>`,1),
  run(st,at,q){at(400,()=>musSoon('ending'));/* the longest track in the game: a phone needs a while to record it */P.forEach((p,i)=>at(1100+i*300,()=>{const e=q(`[data-p="${i}"]`);if(!e)return;e.classList.remove('home');SFX.wisp();at(st.calm?0:560,()=>st.burst(180+(p.x-180)*.82,232+(p.y-255)*.82,shade(SC[SC_ORDER[i]].c,.45),12,90,{g:20}))}));
   at(4600,()=>q('.kshake').classList.add('go'));at(5300,()=>{q('.kshake').classList.remove('go');q('.kwhole').classList.add('go');st.flash('#ffe9b8',.8,.7);st.shake(12);st.ring(180,232,'#ffe2a0',220,{flat:1,d:1});st.burst(180,232,'#ffe2a0',60,240,{g:40});st.glide({li:.8,ray:.4},1);SFX.star()})}}}],
 /* 2 to 4. everyone gathers at the gate */
 [[['','So everyone climbs to the gate. All eleven Wardens, and all of yours, and Silas, who walks slowest.']],()=>({cue:'gate',push:.5,sky:CL_GATE,smoke:{amt:.2,up:1,c:'#8fa6cc',rim:'#d5e4f8'},dust:[26,{c:['#ffffff'],up:-16,wind:-9,side:16,r:1.1}],html:clGate()})],
 [[[()=>BOSSES.veilwood.boss.n,'There is still time to go home.']],()=>clEve()],
 [[['Silas','Last time I left it open by accident. This time it is on purpose. I am hoping that is better.']],()=>clEve()],
 /* 5. it opens: the hinges in silence, then everything at once */
 [[['','The key turns.']],()=>({cue:null,push:2,sky:CL_GATE,dust:[26,{c:['#ffffff'],up:-16,wind:-9,side:16,r:1.1}],html:clStill(clGate(0,'excited')),
  run(st,at,q){at(1200,()=>{SFX.gate();st.shake(5)});at(2700,()=>{q('.door').classList.add('go');q('.door.r').classList.add('go');q('.gl').classList.add('go');SFX.open();playMusic('ending',.2);st.shake(20);st.flash('#e6f4ff',1,1.4);st.ring(180,320,'#e6f4ff',330,{flat:1,d:1.3,w:6});st.burst(180,320,'#dff0ff',70,330,{g:0});st.glide({li:1.5,ray:1.6,mid:'#2f4a78',bot:'#9fb8dc'},.7)});
   const f=()=>{clPour(st,2);at(120,f)};if(!st.calm)at(3300,f)}})],
 /* 6, 7. the sky was full of creatures (the first line of the opening), and out they come */
 [[['','Every star in the sky comes out through it at once.']],()=>{const ids=clKinds(12);return {cue:'ending',push:2.4,sky:{...CL_GATE,li:1.5,ray:1.6,mid:'#2f4a78',bot:'#9fb8dc'},
  html:clStill(clGate(1,'excited'))+ids.map((k,i)=>{const a=(i*137.5%180+180)*Math.PI/180,r=i%2?150:105;return `<div class="ac" style="--x:110;--y:230;--w:140;--z:1.6"><div class="rush" style="--ex:${(r*Math.cos(a)/1.4).toFixed(0)}%;--ey:${(r*1.25*Math.sin(a)/1.4).toFixed(0)}%;--d:${(i*.42).toFixed(2)}s"><div class="fig">${draw(k,'excited')}</div>${stGhost(k,'excited')}</div></div>`}).join(''),
  run(st,at){at(200,()=>{st.shake(12);st.glide({star:0,neb:0,band:0,top:'#000000',mid:'#16223c',bot:'#3a4c70'},8)});const f=()=>{clPour(st,3);at(70+Math.random()*80,f)};if(!st.calm)at(50,f);[700,2100,3500,4900].forEach((t,i)=>at(t,()=>{st.shake(9);SFX.star();if(ids[i])playCry(ids[i],'glad')}))}}}],
 [[['','Up on the ridge, the two hounds howl.']],()=>({cue:'ending',push:1,sky:{top:'#000000',mid:'#13223e',bot:'#40587e',neb:.25,star:.25,lx:180,ly:470,li:1,ray:.8,lc:'#cfe8ff'},
  html:stL(inPeaks(430,120,'#1a2744',9),.4)+stA(draw('jaxen','excited'),182,196,176,{in:'rise',d:.2,idle:'bob',z:1,c:'hj'})+stA(draw('ashmere','excited'),4,214,184,{in:'rise',d:0,idle:'bob',z:1.2,c:'ha'})+stL(inPeaks(452,60,'#0b1222',5),1.4),
  run(st,at,q){at(500,()=>{playCry('ashmere','bold',q('.ha'));st.ring(96,290,'#9cd0ff',230,{flat:1,d:1.6});st.ring(96,290,'#9cd0ff',150,{flat:1,d:1.2})});
   at(2300,()=>{st.bolt(300,-140,270,240);st.flash('#dfe6ff',.55,.4);st.shake(12);SFX.thunder();playCry('jaxen','bold',q('.hj'));st.ring(270,280,'#ffe27a',230,{flat:1,d:1.6})});at(2550,()=>st.bolt(330,-140,300,230));
   const f=()=>{const x=Math.random()*360;st.star(180+(x-180)*.2,520,180+(x-180)*2.6,-90-Math.random()*60,{d:.9+Math.random()*.6,r:2+Math.random()*2.6,c:pick(['#dff0ff','#ffe9b0','#cfd8ff']),bend:(x-180)*.4});at(60+Math.random()*90,f)};if(!st.calm)at(50,f)}})],
 /* 8, 9. all over Starfold: the same map the first flocks fell on */
 [[['','They come down on all of Starfold, like the first time. This time it is all of them.']],()=>{const a=INTRO[6][1]();return {...a,cue:'ending',sky:{top:'#000000',mid:'#0c1a34',bot:'#16375a',neb:.35,star:.35,lx:180,ly:215,li:.4,lc:'#9cc8ff'},
  run(st,at,q){a.run(st,at,q);at(300,()=>st.glide({star:0,neb:0,mid:'#04070f',bot:'#0a1626'},8));[1700,3000,4300,5300].forEach(t=>at(t,()=>{st.shake(10);SFX.open()}))}}}],
 [[['','It goes on all night. Nobody goes indoors.']],()=>({cue:'ending',push:.6,sky:{...CL_NIGHT,star:.2,neb:.2,band:0},html:clTown(),
  run(st,at){at(200,()=>st.glide({star:0,neb:0,top:'#000000',mid:'#060b16',bot:'#1a2c40',li:0},9));
   const f=()=>{const x=10+Math.random()*340,y=380+Math.random()*110,c=pick(['#dff0ff','#ffe9b0','#cfd8ff']);st.star(x+150,y-470,x,y,{d:.7,r:2.4+Math.random()*2.6,c,len:.28,land(){st.ring(x,y,c,34);st.burst(x,y,c,7,70,{flat:.5,lift:50,g:180})}});at(90+Math.random()*150,f)};if(!st.calm)at(100,f);[1200,2800,4400,6000].forEach(t=>at(t,()=>SFX.star()))}})],
 /* 10, 11. the last one, then black, then the one that stayed: the sun */
 [[['','Then the last one lands.'],['','The sky is black.']],()=>({cue:null,push:.3,sky:CL_BLACK,html:clTown(1),
  run(st,at){at(700,()=>st.star(330,-60,212,392,{d:2.6,r:4,c:'#fff3c8',len:.3,ease:0,land(){st.ring(212,392,'#fff3c8',60);st.burst(212,392,'#fff3c8',20,80,{flat:.5,lift:50,g:180});SFX.star()}}))}})],
 [[['','One star stayed where it was.'],['Silas','That would be the sun. I was worried for a minute there.']],()=>({cue:'after',push:.8,sky:{...CL_BLACK,lx:180,ly:400},
  html:`<div class="sun" style="position:absolute;inset:0">${clSun(180,190)}</div>`+stL(clDawnHills(),.8,'land')+`<div class="land" style="position:absolute;inset:0">${stA(draw('silas','ok'),204,270,132,{in:'rise',d:.4,idle:'sway',z:1.2})+clParty('ok',108,328,74,'')}</div>`,
  run(st,at,q){at(1500,()=>{q('.sun').classList.add('go');st.box.querySelectorAll('.sc:not(.gone) .land').forEach(e=>e.classList.add('go'));st.glide({...CL_DAWN,ly:190},7)});at(4200,()=>partyNow().forEach((c,i)=>at(i*600,()=>playCry(c.sp,'glad'))))}})],
 /* 12. everyone in your Den takes a bow in the morning */
 [[['Silas',()=>`${S.stats.wins} wins. ${ORDER.filter(id=>S.seen[id]||S.owned[id]).length} kinds of Gloamling. Eleven Wardens. One gate. I wrote all of it down, and all of them.`]],()=>{const cs=[...new Set([...partyNow(),...S.crea])],n=cs.length,cols=n<4?n:n<9?3:n<13?4:6,w=Math.min(96,332/cols),h=w*1.22,rows=Math.ceil(n/cols),y0=Math.max(84,262-rows*h/2);
  return {cue:'after',push:.4,sky:{...CL_DAWN,ly:60},dust:[14,{c:['#fff3c8'],up:8,blink:1}],html:clSun(180,60)+stL(clDawnHills(),1)+cs.map((c,i)=>{const r=i/cols|0,k=r===rows-1?n-r*cols:cols;return stA(`${draw(c.sp,'happy')}<small>${esc(c.name)}</small>`,180+(i%cols-(k-1)/2)*w-w*.45,y0+r*h,w*.9,{in:'pop',d:.4+i*.22,idle:n<13?'hop':'',z:.8,c:'bow'})}).join(''),
   run(st,at){cs.slice(0,8).forEach((c,i)=>at(500+i*700,()=>playCry(c.sp,'glad')))}}}],
 /* 13 to 15. the first night without stars, what is in it, and the title */
 [[['','That evening the sun goes down, and nothing comes out.'],['Silas','Well. Somebody has to go and pick all of that up.']],()=>({cue:'after',push:.4,sky:{...CL_DAWN,ly:230},html:`<div class="sun go" style="position:absolute;inset:0">${clSun(180,230)}</div>`+clTown(1),
  run(st,at,q){CL_TOWN.forEach((h,i)=>{const e=q(`[data-l="${i}"]`);e.classList.add('out');at(4200+i*380,()=>{e.classList.remove('out');SFX.lamp()})});at(500,()=>{q('.sun').classList.add('set');st.glide({...CL_BLACK,ray:0,ly:440},6)})}})],
 /* the lamps go out one at a time, as they did in the opening. One is left */
 [[['','The nights are darker now than they have ever been.'],['','And something in the dark is awake.']],()=>({cue:'gloam',push:1.4,sky:CL_BLACK,smoke:{amt:0,up:0,c:'#07030d',rim:'#6d3f9a'},html:clTown(1),
  run(st,at,q){at(200,()=>st.smoke({amt:.62},9));at(1400,()=>{SFX.gloam();st.shake(4)});[3,0,5,1,4,2,8,6].forEach((n,i)=>at(2600+i*850,()=>{const e=q(`[data-l="${n}"]`);if(!e)return;e.classList.add('out');SFX.lamp();const h=CL_TOWN[n];st.burst(h[0],h[1]-12,'#8a6a8a',5,24,{g:-40})}));at(9600,()=>{SFX.gloam();st.shake(6)})}})],
 [[['','End of part one.']],()=>({cue:'gloam',push:.5,sky:CL_BLACK,smoke:{amt:.3,up:0,c:'#07030d',rim:'#6d3f9a'},html:stL('<text class="ttl" x="180" y="230" text-anchor="middle" font-size="54" fill="#fff">Gloamlings</text>',.6,'in-glim')+clTown(1),
  run(st,at,q){CL_TOWN.forEach((h,i)=>{if(i!==7)q(`[data-l="${i}"]`).classList.add('out')})}})]
];
/* replay: from the star chart, so it hands back to wherever you were */
function closingScene(replay){const say=x=>typeof x==='function'?x():x;playScenes(CLOSING.map(([t,art])=>[t.map(([w,x])=>[say(w),say(x)]),art]),{label:'The gate opens',cues:['key','gate','gate','gate',null,'ending','ending','ending','ending',null,'after','after','after','gloam','gloam'],
  done:replay?null:()=>{S.ending=Date.now();save();route(view)}})}
