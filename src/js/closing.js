/* ============ the closing scene ============ */
/* Plays once, after the last piece of the gate key: when you leave that fight's result screen, or at the next start if the
   game was closed before then. The star chart replays it. S.closing: when it was seen, filled in lazily.
   Same scene format as js/intro.js. A line can be a function, for words that depend on the save. */
const closingDue=()=>!S.closing&&keyCount()===keyRegions().length;
const partyNow=()=>S.party.map(byId).filter(Boolean);
const unmet=()=>ORDER.filter(id=>!S.seen[id]&&!S.owned[id]).length;
/* the finished key, small enough to hang over a landscape; each piece lights as its star arrives (.lt) */
const CL_K=.78,clAt=p=>[180+(p.x-180)*CL_K,20+p.y*CL_K];
const clKey=(lit,k=CL_K)=>`<g transform="translate(${180-180*k} 20) scale(${k})">${keyBits().map((b,i)=>`<g class="kp${lit?' lt':''}" data-k="${i}">${b}</g>`).join('')}</g>`;
/* your party, side by side around x, each w wide */
const clParty=(mood,x,y,w,idle)=>{const ps=partyNow(),n=ps.length,a=w;return ps.map((c,i)=>stA(draw(c.sp,mood),x+(i-(n-1)/2)*a*.94-a/2,y+(i%2?12:0),a,{in:'rise',d:.4+i*.25,idle,z:1.3})).join('')};
const CL_NIGHT={top:'#050b1e',mid:'#12305a',bot:'#3a6a88',neb:.8,nebA:'#3c6ad0',nebB:'#8a4ab0',band:.4,star:1,lx:180,ly:210,li:.25,lc:'#ffe2a0'};
const CL_TOWN=[[40,418,1.1],[96,402,.95],[150,424,1.2],[212,404,1],[268,420,1.15],[326,402,.95],[74,462,1.5],[180,470,1.6],[290,464,1.5]];
const CLOSING=[
 [[['','That night the whole key is in the sky, drawn in stars. All over Starfold, people come outside to look.']],()=>({cue:'falling',push:.4,sky:CL_NIGHT,dust:[18,{c:['#cfe6ff','#ffe2a0'],up:5,blink:1}],
  html:stL(clKey(),.4)+stL(inHill(372,34,'#1d3f58',4),.5)+stL(inHill(400,26,'#15304a',8)+CL_TOWN.slice(0,6).map(h=>stHouse(...h)).join(''),.8)+CL_TOWN.slice(0,6).map((h,i)=>stLamp(...h,i,.8)).join('')+stL(inHill(452,20,'#0d2036',5)+CL_TOWN.slice(6).map(h=>stHouse(...h)).join(''),1.4)+CL_TOWN.slice(6).map((h,i)=>stLamp(...h,i+6,1.4)).join('')+stL(inHill(520,18,'#081626',6),1.9),
  run(st,at,q){CL_TOWN.forEach((h,i)=>{const e=q(`[data-l="${i}"]`);e.classList.add('out');at(2600+i*420,()=>{e.classList.remove('out');SFX.lamp()})});
   keyPieces().forEach((p,i)=>{const [x,y]=clAt(p),c=shade(SC[SC_ORDER[i]].c,.45);at(300+i*230,()=>st.star(i%2?330:30,470,x,y,{c,d:.8,r:3.6,bend:i%2?40:-40,land(){const e=q(`[data-k="${i}"]`);if(!e)return;e.classList.add('lt');st.ring(x,y,c,46,{flat:1});st.burst(x,y,c,12,80,{g:10});SFX.wisp()}}))});
   at(3700,()=>{st.flash('#fff3c8',.2,.6);st.glide({li:.6},1.5);SFX.star()})}})],
 [[['','A Warden is whoever holds a piece of the key.'],['','Tonight that is you, eleven times over.']],()=>{const W=keyRegions().map((r,i)=>{const a=i/11*Math.PI*2-Math.PI/2;return {r,x:180+136*Math.cos(a),y:242+176*Math.sin(a)}}),c=act()||partyNow()[0];return {cue:'key',push:.5,
  sky:{top:'#0d0820',mid:'#3a2350',bot:'#241238',neb:.8,nebA:'#8a4a90',nebB:'#c08040',star:.8,x:.8,lx:180,ly:242,li:.2,lc:'#ffcf7a'},dust:[18,{c:['#ffd98a','#ffffff'],up:5}],
  html:W.map((w,i)=>stA(`<div class="wd on" data-w="${i}" style="--c:${SC[w.r.sc].c}">${stWarden(w.r)}</div>`,w.x-29,w.y-29,58,{in:'pop',d:.2+i*.08,z:.5})).join('')+(c?stA(draw(c.sp,'happy'),105,164,150,{in:'rise',d:.3,idle:'bob',z:1}):''),
  run(st,at,q){W.forEach((w,i)=>at(1700+i*170,()=>{const k=shade(SC[w.r.sc].c,.45);st.star(w.x,w.y,180,242,{c:k,d:.7,r:3.4,bend:30,land(){const e=q(`[data-w="${i}"]`);if(e)e.classList.remove('on');st.ring(180,242,k,70,{flat:1});SFX.wisp()}})}));at(4300,()=>{st.glide({li:.9,ray:.4},1.2);st.burst(180,242,'#ffe2a0',40,190,{g:30});SFX.star();if(c)playCry(c.sp,'glad')})}}}],
 [[['',()=>{const n=partyNow().map(c=>c.name);return `${andList(n)} ${n.length>1?'are':'is'} asleep before the fire is even going.`}]],()=>clCamp()],
 [[['Silas',()=>`I kept that page on you. ${S.stats.wins} wins, ${ORDER.length-unmet()} kinds of Gloamling, eleven Wardens. I have run out of page.`]],()=>clCamp()],
 [[['','Up past Stormcrown, the gate is still shut. In your bag, all eleven pieces lean toward it.']],()=>({cue:'gate',push:1.2,
  sky:{top:'#060c22',mid:'#1b2f55',bot:'#52688e',neb:.55,nebA:'#4a6ab0',nebB:'#5a4a90',x:.7,star:1.1,band:.4,lx:180,ly:318,li:.12,lc:'#cfe8ff'},smoke:{amt:.3,up:1,c:'#8fa6cc',rim:'#d5e4f8'},dust:[30,{c:['#ffffff'],up:-16,wind:-9,side:16,r:1.1}],
  html:stL(inPeaks(400,150,'#2a3b60',9),.3)+stL(stMountain(),.8)+stL(stArch(),.8,'arch')+[1,0].map(l=>`<div class="ac" style="--x:${l?130:180};--y:236;--w:50;--z:.8">${stDoor(l)}</div>`).join('')+stL(stSteps(),.8)+stL(inPeaks(505,70,'#141d35',5),1.6)})],
 [[['Silas','The last four Wardens all asked you not to open it. I stopped laughing at about the third.']],()=>clSilas()],
 [[['Silas','So, not tonight. It has waited this long. Let me work out what I would say to it first.']],()=>clSilas()],
 [[['','End of part one. The gate stays shut, for now.'],['Silas',()=>{const n=unmet();return n?`Nobody said stop wandering, mind you. There ${n>1?`are still ${n} kinds`:'is still one kind'} of Gloamling you have not met.`:'You have met every Gloamling there is. I would call that showing off.'}]],()=>({cue:'falling',push:.6,sky:{...CL_NIGHT,li:.5,aur:.45},dust:[22,{c:['#cfe6ff','#ffe2a0'],up:6,blink:1}],
  html:stL(clKey(1,.66),.4)+stL(inHill(388,30,'#1d3f58',4),.5)+stL(inHill(438,14,'#0d2036',5)+inGrass(438,30,'#1d4a58',5),1.3)+clParty('happy',180,306,96,'hop')+stL(inHill(520,16,'#081626',6),1.8),
  run(st,at){at(900,()=>partyNow().forEach((c,i)=>at(i*650,()=>playCry(c.sp,'glad'))));const f=()=>{const z=Math.random()*380;st.star(z+120,-90,z,120+Math.random()*160,{d:.9,r:2});at(1800+Math.random()*2600,f)};if(!st.calm)at(2600,f)}})]
];
/* Silas by the fire, with your party asleep beside it */
function clCamp(){const s=stSilas(0);return {...s,cue:'title',html:s.html+clParty('sleep',248,396,74)}}
/* Silas up close by the fire, wide awake this time */
function clSilas(){const s=stSilas(1);return {...s,cue:'title',html:s.html.replace('<div class="lids"><i></i><i></i></div>','')}}
/* replay: from the star chart, so it hands back to wherever you were */
function closingScene(replay){playScenes(CLOSING.map(([t,art])=>[t.map(([w,x])=>[w,typeof x==='function'?x():x]),art]),{label:'The end of part one',cues:['falling','key','title','title','gate','title','title','falling'],
  done:replay?null:()=>{S.closing=Date.now();save()}})}
