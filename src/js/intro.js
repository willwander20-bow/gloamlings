/* ============ story intro ============ */
/* The first thing a new game shows: ten tap-through screens, then done() (the egg choice). Skip is there from the
   first screen. The Guide's How to play section replays it. Every scene is drawn here from the game's own sprites,
   school symbols and map, in a 360 x 640 box; colours past the box edges are padded so any phone shape is filled. */
const INTRO_VERB={order:'keeps',chaos:'breaks',rune:'writes',dream:'wanders',blood:'pays',void:'swallows',light:'shows',shadow:'hides',hollow:'hungers',ancestral:'remembers',wild:'grows'};
let INID=0;
const inRng=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const inPut=(svg,x,y,w,c,d)=>`<g class="${c||''}" style="--d:${d||0}s">${svg.replace('<svg ',`<svg x="${x}" y="${y}" width="${w}" height="${w}" `)}</g>`;
const inSp=(id,x,y,w,c,d,mood='happy')=>inPut(draw(id,mood),x,y,w,c,d);
/* a creature as a dark shape with two lit eyes */
function inShade(id,eye,x,y,w,c,d){const B=BODY[(SP[id]||SPX[id]).body],s=draw(id,'ok'),i=s.indexOf('<g class="eyes">'),re=/<g\b|<\/g>/g;let n=0,j=i;re.lastIndex=i;
  for(let m;(m=re.exec(s));){n+=m[0]==='</g>'?-1:1;if(!n){j=re.lastIndex;break}}
  const dk=t=>t.replace(/(fill|stroke|stop-color)="(?!none)[^"]*"/g,'$1="#0d0a1a"'),y0=B.cy-B.ry*.1;
  return inPut(dk(s.slice(0,i))+[-1,1].map(k=>`<ellipse cx="${100+k*B.rx*.38}" cy="${y0}" rx="7" ry="8" fill="${eye}"/>`).join('')+dk(s.slice(j)),x,y,w,c,d)}
function inSky(...c){const i='ins'+(++INID);return `<defs><linearGradient id="${i}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="640">${c.map((x,j)=>`<stop offset="${j/(c.length-1)}" stop-color="${x}"/>`).join('')}</linearGradient></defs><rect x="-200" y="-200" width="760" height="1400" fill="url(#${i})"/>`}
function inGlow(x,y,r,c,o=1,cl=''){const i='ing'+(++INID);return `<defs><radialGradient id="${i}"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient></defs><circle class="${cl}" cx="${x}" cy="${y}" r="${r}" fill="url(#${i})"/>`}
function inStars(n,seed,h){const r=inRng(seed);let o='';while(n--)o+=`<circle cx="${(r()*440-40).toFixed()}" cy="${(r()*h).toFixed()}" r="${(r()*1.5+.5).toFixed(1)}" fill="#fff" opacity="${(r()*.7+.25).toFixed(2)}"/>`;return o}
function inHill(y,a,c,seed){const r=inRng(seed*7919),p=[];for(let i=-2;i<=8;i++)p.push([i*60,y+(r()-.5)*a]);let d=`M-120 1200V${p[0][1]}`;
  for(let i=1;i<p.length;i++){const m=p[i][0]-30;d+=`C${m} ${p[i-1][1]} ${m} ${p[i][1]} ${p[i][0]} ${p[i][1]}`}return `<path d="${d}V1200Z" fill="${c}"/>`}
function inPeaks(y,a,c,seed){const r=inRng(seed*7919);let d=`M-90 1200V${y}`;for(let x=-90;x<=450;x+=30)d+=`L${x} ${(y-(x/30&1?a*(.5+r()*.5):0)).toFixed()}`;return `<path d="${d}V1200Z" fill="${c}"/>`}
const inTx=(t,x,y,w=600,a='middle')=>`<text x="${x}" y="${y}" font-size="13" font-weight="${w}" text-anchor="${a}" fill="#fff">${t}</text>`;
const inBdg=(k,x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r+1}" fill="#fff" opacity=".85"/>`+scBadge(k).replace('<svg ',`<svg x="${x-r}" y="${y-r}" width="${2*r}" height="${2*r}" `);
const inEyes=(x,y,c,s)=>`<g class="w" fill="${c}"><ellipse cx="${x-9*s}" cy="${y}" rx="${4*s}" ry="${5*s}"/><ellipse cx="${x+9*s}" cy="${y}" rx="${4*s}" ry="${5*s}"/></g>`;
const inNight=()=>inSky('#0c1a30','#1d3f58','#12283a')+inStars(80,33,300)+inHill(420,18,'#0a1722',11);

/* the eleven regions take their colour as the stars land */
function inLand(){const G=MAP_SVG.regions,s=.36,ox=180-480*s,oy=66,rs=REGIONS.filter(r=>r.sc),at=r=>G[r.map||r.id].label;
  return `<g transform="translate(${ox} ${oy}) scale(${s})"><path d="${MAP_SVG.coast}" fill="#1c2942"/>${rs.map((r,i)=>`<path class="a" style="--d:${i*.5+.6}s" d="${G[r.map||r.id].d}" fill="${SC[r.sc].c}" stroke="#ffffff55" stroke-width="2"/>`).join('')}<path d="${G.sealed.d}" fill="#eef2f6"/></g>`
   +rs.map((r,i)=>{const x=ox+at(r)[0]*s,y=oy+at(r)[1]*s;return `<g class="f" style="--d:${i*.5}s"><path d="M${x} ${y}l46-100" stroke="#fff" stroke-width="2.5" opacity=".55"/><circle cx="${x}" cy="${y}" r="5" fill="#fff"/></g>`}).join('')
   +rs.map((r,i)=>`<g class="a" style="--d:${i*.5+.6}s">${inBdg(r.sc,i%2?200:32,326+(i>>1)*27,10)}${inTx(esc(r.n),i%2?217:49,331+(i>>1)*27,600,'start')}</g>`).join('')}

/* the key: six arcs of the bow, three lengths of shaft, two teeth, one piece per school in SC_ORDER.
   keyPieces() gives each piece's path, corner stars and middle; the intro draws it whole, the star chart lit piece by piece. */
function keyPieces(){const P=[],cx=180,cy=170,R=68,f=n=>n.toFixed(1);
  for(let i=0;i<6;i++){const a=i*60+6,b=a+48,mid=(a+b)/2,m=mid*Math.PI/180,q=(d,r)=>{const t=d*Math.PI/180;return [cx+9*Math.sin(m)+r*Math.sin(t),cy-9*Math.cos(m)-r*Math.cos(t)]},pt=(d,r)=>q(d,r).map(f).join(' ');
    P.push({d:`M${pt(a,R+17)}A${R+17} ${R+17} 0 0 1 ${pt(b,R+17)}L${pt(b-4,R-17)}A${R-17} ${R-17} 0 0 0 ${pt(a+3,R-17)}Z`,s:[q(a,R+17),q(mid,R+17),q(b,R+17),q(b-4,R-17),q(a+3,R-17)],x:cx+(R+9)*Math.sin(m),y:cy-(R+9)*Math.cos(m)})}
  for(const [x,y,...s] of [[180,282,[164,262],[196,267],[196,303],[164,297]],[185,329,[169,309],[201,315],[201,349],[169,354]],[177,382,[161,362],[193,357],[193,401],[177,410],[161,401]],[231,344,[210,330],[254,325],[251,359],[211,363]],[225,399,[204,380],[244,383],[247,417],[205,413]]])P.push({d:'M'+s.map(p=>p.join(' ')).join('L')+'Z',s,x,y});
  return P}
function inKey(){return keyPieces().map(({d,x,y},i)=>{const k=SC_ORDER[i];return `<g class="u" style="--d:${.3+i*.22}s"><path d="${d}" fill="${SC[k].c}" stroke="#ffe2a0" stroke-width="2.5" stroke-linejoin="round"/>${inBdg(k,+x.toFixed(1),+y.toFixed(1),11)}</g>`}).join('')}

/* the gate: cut into the rock under a snowy summit, one door swung wide, stars getting out */
function inGate(){return '<path d="M-150 1200L-60 520L-10 440L22 350L58 300L84 214L122 160L146 96L176 48L204 88L222 130L262 186L280 250L318 306L336 372L382 440L430 530L520 1200Z" fill="#3a4766"/>'
  +'<path d="M176 48L204 88L222 130L262 186L280 250L318 306L336 372L382 440L430 530L520 1200H250L286 470L262 360L250 250L214 170L190 120Z" fill="#26304b"/>'
  +'<path d="M176 48L204 88L222 130L240 156L218 148L208 172L192 138L178 168L160 134L142 172L130 150L146 96Z" fill="#eef4fb"/><path d="M176 48L204 88L222 130L240 156L218 148L208 172L192 138L186 90Z" fill="#b9c8de"/>'
  +'<path d="M58 300L84 214L100 192L98 226L84 244L80 276ZM280 250L318 306L312 312L294 292L282 290Z" fill="#dfe8f4"/>'
  +inGlow(180,310,150,'#bfe0ff',.75,'w')
  +'<path d="M112 392V286a68 68 0 0 1 136 0v106z" fill="#59688c"/><path d="M112 392V286a68 68 0 0 1 136 0v106" fill="none" stroke="#1a2238" stroke-width="3"/>'
  +[-80,-52,-26,0,26,52,80].map(a=>{const t=a*Math.PI/180,p=r=>(180+r*Math.sin(t)).toFixed(1)+' '+(286-r*Math.cos(t)).toFixed(1);return `<path d="M${p(50)}L${p(68)}" stroke="#1a2238" stroke-width="2.5"/>`}).join('')+'<path d="M112 322h18M112 356h18M230 322h18M230 356h18" stroke="#1a2238" stroke-width="2.5"/>'
  +'<path d="M130 392V286a50 50 0 0 1 100 0v106z" fill="#e6f4ff"/>'
  +'<path d="M130 392V286q0-14 6-24l-42 20v128z" fill="#4a3a34" stroke="#17111a" stroke-width="3" stroke-linejoin="round"/><path d="M118 272v130M106 277v130" stroke="#17111a" stroke-width="2"/><path d="M94 306l36-8M94 380l36-10" stroke="#8c98b4" stroke-width="5"/>'
  +[[0,392,66],[1,408,76],[2,424,88],[3,440,102]].map(([i,y,w])=>`<path d="M${180-w} ${y}h${2*w}l6 16h-${2*w+12}z" fill="${i%2?'#4d5b7d':'#5c6b90'}"/>`).join('')
  +inPeaks(500,70,'#161f38',5)
  +[[196,300,300,190],[172,280,66,120],[190,262,250,40],[204,330,344,300],[164,310,22,236]].map(([a,b,x,y],i)=>`<g class="a" style="--d:${.6+i*.35}s"><path d="M${a} ${b}L${x} ${y}" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".35"/><circle cx="${x}" cy="${y}" r="5" fill="#fff"/>${inGlow(x,y,18,'#dff0ff',.8)}</g>`).join('')}

/* [words, scene, who speaks] */
const INTRO=[
 ['Before anyone drew a map there was only the sky, and the sky was full of creatures.',()=>inSky('#030817','#0a1a3a','#163a5c')+inStars(190,3,900)+'<path d="M-60 460C90 330 240 250 430 50" stroke="#9cc8ff" stroke-width="70" opacity=".1" fill="none"/>'+inEyes(90,170,'#dff0ff',.9)+inEyes(250,120,'#ffe9b0',.7)+inEyes(210,300,'#cfe4ff',1.1)+inEyes(70,360,'#ffe9b0',.7)+inEyes(300,380,'#dff0ff',.8)],
 ['Two hounds kept them. One marbled like a night sea. One dark as the gap between two lightning strikes.',()=>inSky('#030817','#0f2450','#2b5a80')+inStars(130,8,900)+inGlow(120,190,150,'#8fc4ff',.55)+inGlow(245,320,150,'#ffcf7a',.45)+inSp('ashmere',10,70,230,'u')+inSp('jaxen',130,215,230,'u',.6)],
 ['They kept eleven flocks, and every flock had a magic of its own.',()=>{const P=[[60,90],[180,74],[300,95],[110,170],[240,165],[56,250],[180,245],[304,250],[95,335],[205,330],[305,340]];return inSky('#030817','#0a1a3a','#123150')+inStars(130,12,900)+`<path d="M${P.map(p=>p.join(' ')).join('L')}" fill="none" stroke="#bfe0ff" opacity=".35" stroke-width="1.5"/>`+SC_ORDER.map((k,i)=>`<g class="a" style="--d:${.4+i*.6}s">${inGlow(...P[i],44,'#cfe6ff',.5)}${inBdg(k,...P[i],18)}${inTx(SC[k].n,P[i][0],P[i][1]+34,700)}${inTx(INTRO_VERB[k],P[i][0],P[i][1]+49,400)}</g>`).join('')}],
 ['Far below, a darkness called the Gloam was putting the world out, one light at a time.',()=>{const L=[[42,392],[92,374],[142,398],[196,380],[252,396],[306,376],[338,402],[70,428],[168,430],[278,432]];return inSky('#0a0716','#1d1236','#4a2a4e')+inGlow(300,330,220,'#ff9d5c',.4)+inHill(360,26,'#1a1029',4)+L.map(([x,y],i)=>`<path d="M${x-13} ${y+14}v-16l13-11l13 11v16z" fill="#33203f"/><rect x="${x-4}" y="${y-1}" width="8" height="9" fill="#150c1c"/>${i<7?`<g class="o" style="--d:${.8+i*.6}s">${inGlow(x,y+3,26,'#ffcf6b',.8)}<rect x="${x-4}" y="${y-1}" width="8" height="9" fill="#ffdf92"/></g>`:`${inGlow(x,y+3,26,'#ffcf6b',.8,'w')}<rect x="${x-4}" y="${y-1}" width="8" height="9" fill="#ffdf92"/>`}`).join('')
   +'<g class="g" fill="#040209"><path d="M-120-200H480V150C440 210 420 168 388 214C362 252 340 196 312 222C286 262 262 300 232 246C206 214 190 330 160 288C136 244 118 262 92 306C66 330 46 246 14 270C-20 300-60 260-120 280Z"/><path d="M-120-200H480V90C400 160 330 120 260 172C190 214 90 150-120 214Z" fill="#000"/></g>'}],
 ['So the hounds sent down stars to chase it off. Whatever a star fell into woke up. People called them Gloamlings.',()=>inSky('#0a1630','#24506a','#3f7a6a')+inStars(60,29,220)+inHill(250,30,'#1e4a4a',3)+[[70,60],[270,40],[180,130]].map(([x,y],i)=>`<path class="f" style="--d:${i*.4}s" d="M${x} ${y}l34-74" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>`).join('')+[['sprig',20,186,130],['smolt',200,204,140],['drip',84,300,130],['mimmock',222,330,112]].map(([k,x,y,w],i)=>`<ellipse cx="${x+w/2}" cy="${y+w*.88}" rx="${w*.6}" ry="${w*.17}" fill="#0d2628"/>${inGlow(x+w/2,y+w*.7,w*.7,'#ffe9a8',.6,'w')}${inSp(k,x,y,w,'u',.5+i*.4)}`).join('')],
 ['It worked. Then one night, somebody left the gate open.',()=>inSky('#070d22','#1b2f55','#4a5f86')+inStars(110,17,420)+inPeaks(400,150,'#2c3f66',9)+inGate()],
 ['Thousands came down at once. Where each flock landed, the land took after it.',()=>inSky('#050b1e','#0f2342','#091428')+inStars(60,23,900)+inLand()],
 ['Eleven Wardens would not let them be taken back. They shut the gate, broke the key and kept a piece each.',()=>inSky('#120b24','#3a2350','#1a1030')+inStars(50,41,500)+inGlow(180,230,220,'#ffcf7a',.5,'w')+inKey()],
 ['The gate was me. I\'m Silas. I had one job.',()=>inNight()+inGlow(180,325,188,'#f0b43a',.45,'w')+inSp('silas',55,200,250,'u',0,'ok'),'Silas'],
 ['Eleven Wardens, eleven pieces. I\'d go myself, but they know my face. Are you even listening? Are you asleep?',()=>inNight()+inGlow(180,325,188,'#f0b43a',.45,'w')+inSp('silas',55,200,250,'',0,'ok'),'Silas']
];
const INTRO_NOTE=[0,3,7,-5,5,10,12,2,7,12];

function introCSS(){if($('#incss'))return;const s=document.createElement('style');s.id='incss';s.textContent=`
#intro{position:fixed;inset:0;z-index:95;background:#04030a;color:#fff;display:flex;justify-content:center;user-select:none;-webkit-user-select:none}
#intro .st{position:relative;width:min(100vw,62vh);height:100%;overflow:hidden}
#intro .st>svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;font-family:var(--f-body)}
#intro .nx{position:absolute;inset:0;width:100%;border:0;background:none}
#intro .bars{position:absolute;top:calc(12px + env(safe-area-inset-top,0px));left:16px;right:16px;display:flex;gap:4px;pointer-events:none}
#intro .bars i{flex:1;height:3px;border-radius:2px;background:#ffffff44}#intro .bars i.on{background:#fff}
#intro .sk{position:absolute;top:calc(18px + env(safe-area-inset-top,0px));right:6px;min-height:44px;min-width:60px;border:0;background:none;color:#fff;font-weight:700;text-shadow:0 1px 4px #000}
#intro .cp{position:absolute;inset:auto 0 0;pointer-events:none;padding:70px 22px calc(30px + env(safe-area-inset-bottom,0px));background:linear-gradient(transparent,#00000088 35%,#000000cc);font:700 20px/1.28 var(--f-display);text-wrap:balance}
#intro .cp.si{padding:70px 14px calc(22px + env(safe-area-inset-bottom,0px))}#intro .cp.si:not(:has(div:not(.sp))){background:none}#intro .cp div+div{margin-top:10px}#intro .cp.si div:not(.sp){padding:0 8px}
#intro .cp .sp{background:#f6faf5;color:#16302b;border-radius:18px;padding:12px 16px;font:400 16px/1.4 var(--f-body);text-wrap:pretty}#intro .cp .sp b{display:block;font-family:var(--f-display)}
#intro .o{opacity:0}
@media (prefers-reduced-motion:no-preference){
#intro .a{animation:inA .8s both;animation-delay:var(--d)}#intro .cp{animation:inA .7s .2s both}
#intro .u{animation:inU 1s cubic-bezier(.2,.8,.3,1) both;animation-delay:var(--d)}
#intro .f{animation:inF .7s ease-in both;animation-delay:var(--d)}
#intro .o{animation:inO .5s both;animation-delay:var(--d)}
#intro .g{animation:inG 7s ease-out both}
#intro .w{animation:inW 2.4s ease-in-out infinite alternate}}
@keyframes inA{from{opacity:0}}@keyframes inU{from{opacity:0;transform:translateY(40px)}}@keyframes inF{from{opacity:0;transform:translate(120px,-260px)}60%{opacity:1}}
@keyframes inO{from{opacity:1}to{opacity:0}}@keyframes inG{from{transform:translateY(-170px)}}@keyframes inW{to{opacity:.45}}`;document.head.appendChild(s)}

/* A run of tap-through screens. list: [words, scene, who speaks]; words can also be a list of [who, words] lines, where
   who '' is the narrator. o.done runs once, after the last screen or on Skip; a run without it is a replay, so Back on
   its first screen closes it. */
function playScenes(list,o={}){introCSS();const done=o.done,back=document.activeElement,el=document.createElement('div');el.id='intro';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',o.label||'Story');$('#layer').appendChild(el);let i=0;
  /* phone Back: one screen back, and out of a replay from its first screen */
  el.close=()=>{if(i)show(i-1);else if(!done)end()};
  const end=()=>{if(!el.isConnected)return;document.removeEventListener('keydown',key,true);el.remove();if(done)done();else if(back&&back.focus)back.focus()};
  const show=n=>{if(n>=list.length)return end();i=Math.max(0,n);const [t,art,who]=list[i],ls=Array.isArray(t)?t:[[who||'',t]];
    el.innerHTML=`<div class="st"><svg viewBox="0 0 360 640" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${art()}</svg><button class="nx" aria-label="Next"></button><div class="bars" aria-hidden="true">${list.map((_,j)=>`<i class="${j<=i?'on':''}"></i>`).join('')}</div><button class="sk">Skip</button><div class="cp${ls[ls.length-1][0]?' si':''}" role="status">${ls.map(([w,x])=>w?`<div class="sp"><b>${esc(w)}</b>${esc(x)}</div>`:`<div>${esc(x)}</div>`).join('')}</div></div>`;
    $('.nx',el).focus({preventScroll:true});
    const f=196*Math.pow(2,(o.notes||INTRO_NOTE)[i]/12);if(n||o.chime)[[f/2,3,.05,0],[f,2,.045,.12],[f*1.5,2,.035,.4]].forEach(([q,d,v,at])=>tone(q,d,'triangle',v,at))};
  const key=e=>{if(e.key==='Escape')end();else if(e.key==='ArrowRight')show(i+1);else if(e.key==='ArrowLeft')show(i-1);else return;e.preventDefault();e.stopPropagation()};
  document.addEventListener('keydown',key,true);
  el.onclick=e=>{ac();if(e.target.closest('.sk'))return end();const r=el.firstChild.getBoundingClientRect();show(e.detail&&e.clientX-r.left<r.width*.22?i-1:i+1)};
  show(0)}
const storyIntro=done=>playScenes(INTRO,{done,label:'The story so far'});
