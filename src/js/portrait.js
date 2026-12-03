/* ============ portraits ============ */
/* Procedural human portraits for bosses and sub-bosses (2.0), built from parts the way draw() builds creatures.
   A character is {seed, school?, parts?}: the seed picks every slot in PT (data/portrait-parts.js), parts overrides slots by id.
   The same seed always gives the same face; overriding one slot never reshuffles the others.
   portrait(ch) returns an SVG string (viewBox 200x240). portraitCard(ch) adds the name, title and rank under it. */
let PGID=0;
/* seeded random: cyrb-style string hash into mulberry32 */
function ptRng(seed){let h=1779033703^String(seed).length;for(const ch of String(seed)){h=Math.imul(h^ch.charCodeAt(0),3432918353);h=h<<13|h>>>19}
  h=Math.imul(h^h>>>16,2246822507);h=Math.imul(h^h>>>13,3266489909);let a=(h^h>>>16)>>>0;
  return ()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
function ptPick(r,list){const L=list.map(x=>Array.isArray(x)?x:[x,1]);let v=r()*L.reduce((a,x)=>a+x[1],0);for(const[x,w]of L)if((v-=w)<0)return x;return L[L.length-1][0]}
function ptMix(a,b,t){const A=hex2rgb(a),B=hex2rgb(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')}
/* Resolve every slot. The rng is always drawn in the same order, so overrides never shift the other picks. */
function portraitParts(ch){
  const r=ptRng(ch.seed),P={};
  P.face=ptPick(r,Object.keys(PT.face));P.skin=ptPick(r,PT.skin);P.age=ptPick(r,PT.age);P.hair=ptPick(r,PT.hair);P.hairCol=ptPick(r,PT.hairCol);
  P.eyes=ptPick(r,PT.eyes);P.eyeCol=ptPick(r,PT.eyeCol);P.brows=ptPick(r,PT.brows);P.nose=ptPick(r,PT.nose);P.mouth=ptPick(r,PT.mouth);
  P.beard=ptPick(r,PT.beard);P.cloth=ptPick(r,PT.cloth);P.clothCol=ptPick(r,PT.clothCol);P.trim=ptPick(r,PT.trim);P.head=ptPick(r,PT.head);
  P.mark1=ptPick(r,PT.mark);P.mark2=ptPick(r,PT.mark);P.mood=ptPick(r,PT.mood);P.bg=ptPick(r,PT.bg);
  const grey=r(),greyCol=r()<.5?'#8b847c':'#d6d2ca';P.j=[r(),r(),r(),r(),r(),r()];
  if(P.age==='old'&&grey<.7)P.hairCol=greyCol;
  if(P.age==='young'&&(P.hairCol==='#8b847c'||P.hairCol==='#d6d2ca'))P.hairCol='#5c3b22';
  const EYEWEAR=['patch','specs','monocle'];
  if(P.mark2===P.mark1||(EYEWEAR.includes(P.mark1)&&EYEWEAR.includes(P.mark2)))P.mark2='none';
  Object.assign(P,ch.parts||{});
  P.skinHex=PT.skinFantasy[P.skin]||P.skin;P.hairHex=PT.hairDyed[P.hairCol]||P.hairCol;
  const sc=ch.school&&SC[ch.school]?SC[ch.school].c:null;
  P.clothHex=P.clothCol==='school'?(sc||'#4a5468'):P.clothCol;P.accent=sc||P.trim;P.bgHex=sc?shade(sc,-.25):P.bg;
  return P}
/* face outline: closed Catmull-Rom through the mirrored half-points; k is the corner softness */
function ptSpline(pts,k){const n=pts.length,f=p=>p[0].toFixed(1)+','+p[1].toFixed(1);let d='M'+f(pts[0]);
  for(let i=0;i<n;i++){const p0=pts[(i-1+n)%n],p1=pts[i],p2=pts[(i+1)%n],p3=pts[(i+2)%n];
    d+=`C${f([p1[0]+(p2[0]-p0[0])*k/3,p1[1]+(p2[1]-p0[1])*k/3])} ${f([p2[0]-(p3[0]-p1[0])*k/3,p2[1]-(p3[1]-p1[1])*k/3])} ${f(p2)}`}
  return d+'Z'}
function ptHead(P){const F=PT.face[P.face],j=P.j,w=37*F.w*(.96+j[0]*.08),h=47*F.h*(.97+j[1]*.06),cx=100,cy=98;
  const half=F.pts,pts=[...half.map(([x,y])=>[cx+x*w,cy+y*h]),...half.slice(1).reverse().map(([x,y])=>[cx-x*w,cy+y*h])];
  return {cx,cy,w,h,top:cy-h,chin:cy+h,ey:cy-h*.04,ex:w*(.4+j[2]*.05),ny:cy+h*(.32+j[3]*.06),my:cy+h*.6,line:cy-h*.5,outline:ptSpline(pts,F.k)}}
const PT_MOOD={calm:{bi:0,bo:0,lid:0,ml:0,mr:0,mm:1.5},stern:{bi:3,bo:-1,lid:.22,ml:1.5,mr:1.5,mm:0},smirk:{bi:0,bo:0,lid:.12,ml:.5,mr:-3.5,mm:1,raise:1},
  weary:{bi:-2.5,bo:2,lid:.42,ml:1,mr:1,mm:.5},fierce:{bi:5,bo:-2,lid:.28,ml:2.5,mr:2.5,mm:0,open:1},wry:{bi:0,bo:0,lid:.1,ml:-2.5,mr:.5,mm:1,raise:-1}};
/* ---- hair: each style returns [back, front]; back draws behind the shoulders, front over the face ---- */
function ptCap(g,c,o={}){const{cx,w,h,top}=g,pf=o.puff==null?5:o.puff,W=w+pf*.7,side=o.side==null?g.ey-2:o.side,ln=o.line==null?g.line:o.line;
  let d=`M${cx-w*1.02},${side} C${cx-W*1.12},${top+h*.25} ${cx-W*.72},${top-pf} ${cx},${top-pf} C${cx+W*.72},${top-pf} ${cx+W*1.12},${top+h*.25} ${cx+w*1.02},${side} L${cx+w*.9},${side}`;
  const t=o.type||'flat';
  if(t==='flat')d+=` Q${cx+w*.82},${ln} ${cx},${ln} Q${cx-w*.82},${ln} ${cx-w*.9},${side}`;
  else if(t==='peak')d+=` Q${cx+w*.78},${ln-4} ${cx+w*.36},${ln-5} L${cx},${ln+7} L${cx-w*.36},${ln-5} Q${cx-w*.78},${ln-4} ${cx-w*.9},${side}`;
  else if(t==='part')d+=` Q${cx+w*.82},${ln-2} ${cx+w*.3},${ln-6} Q${cx-w*.2},${ln+4} ${cx-w*.7},${ln+18} Q${cx-w*.86},${ln+22} ${cx-w*.9},${side}`;
  else if(t==='center')d+=` Q${cx+w*.84},${ln+4} ${cx+w*.4},${ln+2} Q${cx+w*.1},${ln} ${cx},${ln-6} Q${cx-w*.1},${ln} ${cx-w*.4},${ln+2} Q${cx-w*.84},${ln+4} ${cx-w*.9},${side}`;
  else if(t==='fringe'){const fy=g.ey-13;d+=` L${cx+w*.9},${fy-2}`;for(let i=5;i>=-5;i--){const x=cx+i*w*.17;d+=` L${x+w*.085},${fy+(i%2?3:0)} L${x},${fy-3+(i%2?0:2)}`}d+=` L${cx-w*.9},${fy-2}`}
  return `<path d="${d}Z" fill="${c}" stroke="${shade(c,-.4)}" stroke-width="2.2" stroke-linejoin="round"${o.op?` fill-opacity="${o.op}" stroke-opacity="${o.op}"`:''}/>`}
function ptCurtains(g,c,len,wave){const{cx,w}=g;let o='';for(const s of[-1,1]){const x0=cx+s*w*1.02,y0=g.ey-6,x1=cx+s*w*1.26,y1=len;
  let edge=wave?` Q${x0+s*16},${y0+30} ${x0+s*8},${y0+48} Q${x0+s*20},${y0+66} ${x1},${y1}`:` Q${x0+s*14},${y0+40} ${x1},${y1}`;
  o+=`<path d="M${cx+s*w*.62},${g.line+4} Q${x0+s*4},${y0-10} ${x0},${y0}${edge} L${x1-s*16},${y1-4} Q${cx+s*w*.92},${(y0+y1)/2} ${cx+s*w*.86},${g.ey-8}Z" fill="${c}" stroke="${shade(c,-.4)}" stroke-width="2.2" stroke-linejoin="round"/>`}return o}
const PT_HAIR={
  bald(g,c,P){let o=`<ellipse cx="${g.cx-g.w*.28}" cy="${g.top+g.h*.2}" rx="${g.w*.3}" ry="${g.h*.1}" fill="#fff" opacity=".22" transform="rotate(-18 ${g.cx-g.w*.28} ${g.top+g.h*.2})"/>`;
    if(P.age==='old')for(const s of[-1,1])o+=`<path d="M${g.cx+s*g.w*1.03},${g.ey+4} Q${g.cx+s*g.w*1.1},${g.ey-18} ${g.cx+s*g.w*.88},${g.line-6} L${g.cx+s*g.w*.9},${g.ey-2}Z" fill="${c}" stroke="${shade(c,-.4)}" stroke-width="1.6"/>`;return ['',o]},
  buzz(g,c){return ['',ptCap(g,c,{puff:1,line:g.line-3,op:.55})]},
  crop(g,c){return ['',ptCap(g,c,{puff:5})]},
  sidepart(g,c){return ['',ptCap(g,c,{puff:8,type:'part'})+`<path d="M${g.cx+g.w*.3},${g.top-6} Q${g.cx-g.w*.2},${g.top+4} ${g.cx-g.w*.62},${g.line+10}" stroke="${shade(c,-.35)}" stroke-width="1.6" fill="none" opacity=".7"/>`]},
  swept(g,c){let o=ptCap(g,c,{puff:12,type:'peak',line:g.line-4});for(const dx of[-.45,-.15,.15,.45])o+=`<path d="M${g.cx+dx*g.w},${g.line-2} Q${g.cx+dx*g.w*1.3},${g.top} ${g.cx+dx*g.w*1.6},${g.top-6}" stroke="${shade(c,.22)}" stroke-width="1.6" fill="none" opacity=".55"/>`;return ['',o]},
  fringe(g,c){return ['',ptCap(g,c,{puff:7,type:'fringe'})]},
  long(g,c){return [`<path d="M${g.cx-g.w*1.3},212 Q${g.cx-g.w*1.42},${g.top+10} ${g.cx},${g.top-8} Q${g.cx+g.w*1.42},${g.top+10} ${g.cx+g.w*1.3},212Z" fill="${shade(c,-.15)}" stroke="${shade(c,-.45)}" stroke-width="2.2"/>`,ptCap(g,c,{puff:6,type:'center'})+ptCurtains(g,c,206)]},
  wavy(g,c){return [`<path d="M${g.cx-g.w*1.36},206 Q${g.cx-g.w*1.6},170 ${g.cx-g.w*1.36},140 Q${g.cx-g.w*1.6},${g.top+20} ${g.cx},${g.top-10} Q${g.cx+g.w*1.6},${g.top+20} ${g.cx+g.w*1.36},140 Q${g.cx+g.w*1.6},170 ${g.cx+g.w*1.36},206Z" fill="${shade(c,-.15)}" stroke="${shade(c,-.45)}" stroke-width="2.2"/>`,ptCap(g,c,{puff:8,type:'part'})+ptCurtains(g,c,198,1)]},
  bob(g,c){return [`<path d="M${g.cx-g.w*1.24},${g.chin+2} Q${g.cx-g.w*1.36},${g.top+6} ${g.cx},${g.top-7} Q${g.cx+g.w*1.36},${g.top+6} ${g.cx+g.w*1.24},${g.chin+2}Z" fill="${shade(c,-.15)}" stroke="${shade(c,-.45)}" stroke-width="2.2"/>`,ptCap(g,c,{puff:7,type:'fringe'})+ptCurtains(g,c,g.chin+4)]},
  braid(g,c,P){const x0=g.cx+g.w*1.0,y0=g.ey+8;let b='';for(let i=0;i<7;i++){const t=i/6,x=x0+t*22,y=y0+t*92,s=i%2?1:-1;b+=`<ellipse cx="${x}" cy="${y}" rx="8" ry="10" fill="${c}" stroke="${shade(c,-.4)}" stroke-width="2" transform="rotate(${s*20} ${x} ${y})"/>`}
    b+=`<circle cx="${x0+24}" cy="${y0+104}" r="4.5" fill="${P.trim}" stroke="${shade(P.trim,-.4)}" stroke-width="1.6"/>`;return ['',ptCap(g,c,{puff:4,type:'center'})+b]},
  bun(g,c){return [`<circle cx="${g.cx}" cy="${g.top-10}" r="15" fill="${c}" stroke="${shade(c,-.4)}" stroke-width="2.2"/><path d="M${g.cx-12},${g.top-12} Q${g.cx},${g.top-22} ${g.cx+12},${g.top-12}" stroke="${shade(c,-.35)}" stroke-width="1.6" fill="none"/>`,ptCap(g,c,{puff:3,line:g.line-3})]},
  ponytail(g,c){const x=g.cx+g.w*.7,y=g.top+8;return [`<path d="M${x},${y} C${x+34},${y-6} ${x+34},${y+60} ${x+20},${y+120}" stroke="${shade(c,-.45)}" stroke-width="22" fill="none" stroke-linecap="round"/><path d="M${x},${y} C${x+34},${y-6} ${x+34},${y+60} ${x+20},${y+120}" stroke="${c}" stroke-width="17" fill="none" stroke-linecap="round"/>`,ptCap(g,c,{puff:4,type:'peak',line:g.line-2})]},
  crest(g,c){const{cx,w}=g;return ['',ptCap(g,c,{puff:0,line:g.line-2,op:.35})+`<path d="M${cx-w*.3},${g.line} Q${cx-w*.36},${g.top-14} ${cx-w*.06},${g.top-24} Q${cx+w*.3},${g.top-20} ${cx+w*.3},${g.line} Q${cx},${g.line+3} ${cx-w*.3},${g.line}Z" fill="${c}" stroke="${shade(c,-.4)}" stroke-width="2.2" stroke-linejoin="round"/>`]},
  topknot(g,c,P){return ['',ptCap(g,c,{puff:0,line:g.line-2,op:.35})+`<circle cx="${g.cx}" cy="${g.top-8}" r="10" fill="${c}" stroke="${shade(c,-.4)}" stroke-width="2.2"/><rect x="${g.cx-7}" y="${g.top-1}" width="14" height="5" rx="2" fill="${P.trim}" stroke="${shade(P.trim,-.4)}" stroke-width="1.4"/>`]},
  curly(g,c){let b='',f='';const{cx,w,h}=g;for(let i=0;i<13;i++){const a=Math.PI*(.95+i/12*1.1),x=cx+Math.cos(a)*w*1.18,y=g.cy-h*.15+Math.sin(a)*h*.95;b+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="15" fill="${c}" stroke="${shade(c,-.4)}" stroke-width="2"/>`}
    for(let i=0;i<7;i++){const x=cx+(i-3)*w*.28,y=g.line-2-Math.cos((i-3)/3*1.2)*6;f+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="9" fill="${c}" stroke="${shade(c,-.4)}" stroke-width="1.8"/>`}
    return [`<ellipse cx="${cx}" cy="${g.cy-h*.2}" rx="${w*1.22}" ry="${h*.95}" fill="${shade(c,-.1)}"/>`+b,ptCap(g,c,{puff:10,line:g.line-4})+f]},
  locs(g,c){let b='',f='';const{cx,w}=g;for(let i=0;i<8;i++){const x=cx+(i-3.5)*w*.33,y1=196+(i%3)*8;b+=`<path d="M${x},${g.top+8} L${x+(i-3.5)*2.5},${y1}" stroke="${shade(c,-.4)}" stroke-width="13" stroke-linecap="round"/><path d="M${x},${g.top+8} L${x+(i-3.5)*2.5},${y1}" stroke="${c}" stroke-width="9" stroke-linecap="round"/>`}
    for(const s of[-1,1])for(const k of[0,1]){const x=cx+s*w*(.96+k*.16);f+=`<path d="M${x-s*4},${g.ey-12} Q${x+s*6},${g.ey+30} ${x+s*(6+k*4)},${188-k*10}" stroke="${shade(c,-.4)}" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M${x-s*4},${g.ey-12} Q${x+s*6},${g.ey+30} ${x+s*(6+k*4)},${188-k*10}" stroke="${c}" stroke-width="7" fill="none" stroke-linecap="round"/>`}
    return [b,ptCap(g,c,{puff:6,type:'center'})+f]}
};
/* ---- clothing: base shoulders plus style details ---- */
function ptCloth(g,P){const c=P.clothHex,d=shade(c,-.4),t=P.trim,td=shade(t,-.4),a=P.accent,cx=g.cx,nw=g.w*.46;
  let o=`<path d="M4,240 C8,204 36,190 ${cx-nw-14},186 Q${cx},${181} ${cx+nw+14},186 C164,190 192,204 196,240Z" fill="${c}" stroke="${d}" stroke-width="2.5"/>`;
  const shoulder=`<path d="M20,212 Q34,198 ${cx-nw-16},192 M180,212 Q166,198 ${cx+nw+16},192" stroke="${shade(c,.18)}" stroke-width="2" fill="none" opacity=".6"/>`;
  switch(P.cloth){
  case 'robe':o+=`<path d="M${cx-nw-8},186 L${cx},232 L${cx+nw+8},186" fill="${shade(c,-.3)}"/><path d="M${cx-nw-14},186 L${cx},236 L${cx+nw+14},186" stroke="${t}" stroke-width="5" fill="none" stroke-linejoin="round"/><path d="M${cx-nw-14},186 L${cx},236 L${cx+nw+14},186" stroke="${td}" stroke-width="1.2" fill="none" opacity=".7"/>`+shoulder;break;
  case 'coat':o+=shoulder+`<path d="M${cx-nw-2},${g.chin+10} L${cx-nw-22},${g.chin+28} L${cx-6},214 Z" fill="${shade(c,.1)}" stroke="${d}" stroke-width="2.2" stroke-linejoin="round"/><path d="M${cx+nw+2},${g.chin+10} L${cx+nw+22},${g.chin+28} L${cx+6},214 Z" fill="${shade(c,.1)}" stroke="${d}" stroke-width="2.2" stroke-linejoin="round"/>`;
    for(const y of[220,232])o+=`<circle cx="${cx}" cy="${y}" r="3.2" fill="${t}" stroke="${td}" stroke-width="1.2"/>`;break;
  case 'armour':o+=`<path d="M${cx-nw-6},188 Q${cx},200 ${cx+nw+6},188 L${cx+nw+10},204 Q${cx},218 ${cx-nw-10},204Z" fill="${t}" stroke="${td}" stroke-width="2.2"/><path d="M${cx-nw},196 Q${cx},206 ${cx+nw},196" stroke="${shade(t,.35)}" stroke-width="1.6" fill="none"/>`;
    for(const s of[-1,1])o+=`<path d="M${cx+s*(nw+12)},196 Q${cx+s*78},186 ${cx+s*94},214 Q${cx+s*76},210 ${cx+s*(nw+18)},214Z" fill="${shade(t,-.08)}" stroke="${td}" stroke-width="2.2" stroke-linejoin="round"/><path d="M${cx+s*(nw+20)},205 Q${cx+s*70},196 ${cx+s*86},210" stroke="${td}" stroke-width="1.4" fill="none" opacity=".7"/><circle cx="${cx+s*(nw+24)}" cy="201" r="2" fill="${td}"/>`;
    o+=`<circle cx="${cx}" cy="210" r="4" fill="${a}" stroke="${td}" stroke-width="1.4"/>`;break;
  case 'cloak':o+=`<path d="M${cx-nw-20},186 Q${cx-50},196 26,240 L174,240 Q${cx+50},196 ${cx+nw+20},186" fill="${shade(c,-.15)}" stroke="${d}" stroke-width="2.2"/><path d="M${cx-nw-22},188 Q${cx},204 ${cx+nw+22},188" stroke="${shade(c,.15)}" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M${cx-nw-6},198 L${cx},214 L${cx+nw+6},198" fill="none" stroke="${d}" stroke-width="1.6" opacity=".6"/>`;
    o+=`<circle cx="${cx}" cy="203" r="7" fill="${t}" stroke="${td}" stroke-width="2"/><circle cx="${cx}" cy="203" r="3" fill="${a}"/>`;break;
  case 'wrap':{const s2=shade(c,.25);o+=shoulder;for(let i=0;i<3;i++){const y=g.chin+16+i*9;o+=`<path d="M${cx-nw-10+i*2},${y} Q${cx},${y+10+i} ${cx+nw+10-i*2},${y}" stroke="${shade(s2,-.4)}" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M${cx-nw-10+i*2},${y} Q${cx},${y+10+i} ${cx+nw+10-i*2},${y}" stroke="${i%2?s2:shade(s2,.12)}" stroke-width="9" fill="none" stroke-linecap="round"/>`}
    o+=`<path d="M${cx+nw+4},${g.chin+40} Q${cx+nw+14},214 ${cx+nw+6},238" stroke="${s2}" stroke-width="11" fill="none" stroke-linecap="round"/>`;break}
  case 'vest':o+=`<path d="M${cx-nw-4},186 L${cx-14},240 L${cx+14},240 L${cx+nw+4},186 Q${cx},192 ${cx-nw-4},186Z" fill="#ece4d4" stroke="#8d8270" stroke-width="2"/><path d="M${cx-8},188 L${cx},198 L${cx+8},188" fill="none" stroke="#8d8270" stroke-width="1.6"/>`;
    for(const s of[-1,1])o+=`<path d="M${cx+s*(nw+4)},186 L${cx+s*14},240 L${cx+s*60},240 Q${cx+s*54},206 ${cx+s*(nw+16)},187Z" fill="${shade(c,-.12)}" stroke="${d}" stroke-width="2.2" stroke-linejoin="round"/>`;
    for(const y of[214,228])o+=`<circle cx="${cx-14}" cy="${y}" r="2.6" fill="${t}" stroke="${td}" stroke-width="1"/>`;break;
  case 'mantle':{const f=P.hairHex==='#1b1512'?'#6b5a48':ptMix('#7a6650','#cfc3ad',P.j[4]),fd=shade(f,-.4);let d='M2,240 L2,214';
    for(let i=0;i<=24;i++){const t2=i/24,x=4+t2*192,base=212-Math.sin(t2*Math.PI)*22;d+=` L${x.toFixed(1)},${(base-(i%2?9:0)).toFixed(1)}`}d+=' L198,240Z';
    let tufts='';for(let i=0;i<14;i++){const t2=(i+.5)/14,x=10+t2*180,y=222-Math.sin(t2*Math.PI)*20;tufts+=`<path d="M${x.toFixed(1)},${y.toFixed(1)} q3,-6 1,-12" stroke="${shade(f,.25)}" stroke-width="1.6" fill="none" opacity=".7"/>`}
    o+=`<path d="${d}" fill="${f}" stroke="${fd}" stroke-width="2.2" stroke-linejoin="round"/>${tufts}<circle cx="${cx}" cy="214" r="6" fill="${t}" stroke="${td}" stroke-width="1.8"/>`;break}
  case 'stole':o+=`<path d="M${cx-nw-6},186 L${cx},222 L${cx+nw+6},186" fill="${shade(c,-.3)}"/>`+shoulder;
    for(const s of[-1,1]){o+=`<path d="M${cx+s*(nw+10)},186 Q${cx+s*(nw+4)},214 ${cx+s*(nw-2)},240 L${cx+s*(nw+20)},240 Q${cx+s*(nw+22)},212 ${cx+s*(nw+24)},187Z" fill="${a}" stroke="${shade(a,-.4)}" stroke-width="2"/>`;
      for(const y of[206,226])o+=`<path d="M${cx+s*(nw+11)},${y} l3,-5 l3,5 l-3,5Z" fill="${t}" stroke="${td}" stroke-width="1"/>`}break}
  return o}
/* ---- face features ---- */
function ptEyes(g,P,M){const D='#1d1a19',sk=P.skinHex;let o='';const shape={almond:[8.6,4.2],round:[7.8,5.2],narrow:[8.8,3],hooded:[8.4,3.8],wide:[9.2,4.8]}[P.eyes];const[ew,eh]=shape;
  for(const s of[-1,1]){const x=g.cx+s*g.ex,y=g.ey,id='p'+(++PGID),in_=x-s*ew,out=x+s*ew;
    if((P.mark1==='patch'||P.mark2==='patch')&&s<0)continue;
    const white=`M${in_},${y} Q${x},${y-eh*2} ${out},${y-.8} Q${x},${y+eh*1.5} ${in_},${y}Z`,ir=Math.max(3.3,Math.min(4.6,eh*1.02));
    o+=`<clipPath id="${id}"><path d="${white}"/></clipPath><path d="${white}" fill="#f2ece2"/><g clip-path="url(#${id})"><circle cx="${x+s*.4}" cy="${y-.3}" r="${ir}" fill="${P.eyeCol}"/><circle cx="${x+s*.4}" cy="${y-.3}" r="${ir*.45}" fill="${D}"/><circle cx="${x-1.2}" cy="${y-1.6}" r="1.1" fill="#fff"/>`;
    if(M.lid)o+=`<rect x="${x-ew-1}" y="${y-eh*2.2}" width="${ew*2+2}" height="${eh*2.2*M.lid+eh*.9}" fill="${shade(sk,-.06)}"/>`;
    o+=`</g><path d="M${in_-s*.5},${y+.2} Q${x},${y-eh*2.1+(M.lid?eh*1.4*M.lid:0)} ${out+s*1.2},${y-1}" stroke="${D}" stroke-width="2.3" fill="none" stroke-linecap="round"/><path d="M${in_+s*1.5},${y+1.4} Q${x},${y+eh*1.3} ${out-s*.5},${y+.2}" stroke="${shade(sk,-.4)}" stroke-width="1" fill="none" opacity=".7"/>`;
    if(P.eyes==='hooded')o+=`<path d="M${in_+s*1},${y-eh-2.5} Q${x},${y-eh*2.4-1.5} ${out+s*1.5},${y-2.2}" stroke="${shade(sk,-.32)}" stroke-width="1.3" fill="none"/>`;
    if(P.age==='old')o+=`<path d="M${out+s*3},${y-3} l${s*5},-2 M${out+s*3},${y+.5} l${s*5},1 M${out+s*2.5},${y+3.5} l${s*4},3" stroke="${shade(sk,-.35)}" stroke-width="1" opacity=".8"/><path d="M${in_+s*2},${y+eh+2.5} Q${x},${y+eh+5} ${out-s*1},${y+eh+1}" stroke="${shade(sk,-.3)}" stroke-width="1" fill="none" opacity=".8"/>`}
  return o}
function ptBrows(g,P,M){const c=P.hair==='bald'||P.hair==='buzz'?shade(P.hairHex,-.1):shade(P.hairHex,-.18);const W={heavy:4.6,thin:1.8}[P.brows]||3.2;let o='';
  for(const s of[-1,1]){const x=g.cx+s*g.ex,y=g.ey-10.5,raise=M.raise===s?-3.5:0,ix=x-s*8.5,ox=x+s*10.5,iy=y+M.bi+raise*.4,oy=y+M.bo+raise+1;
    let d;if(P.brows==='arched')d=`M${ix},${iy} Q${x+s*2},${y-5.5+raise} ${ox},${oy+1.5}`;else if(P.brows==='angled')d=`M${ix},${iy} L${x+s*4},${y-3+raise} L${ox},${oy+1.2}`;else d=`M${ix},${iy} Q${x},${y-2+raise} ${ox},${oy}`;
    o+=`<path d="${d}" stroke="${c}" stroke-width="${W}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    if(P.brows==='split'&&s>0)o+=`<path d="M${x+s*1},${y-5+raise} l${s*1.5},7" stroke="${P.skinHex}" stroke-width="2.6" stroke-linecap="round"/>`}
  return o}
function ptNose(g,P){const{cx,ey}=g,ny=g.ny+({long:4,button:-3,snub:-3}[P.nose]||0),wd={broad:8.5,button:5,snub:5.5}[P.nose]||6.4,d=shade(P.skinHex,-.38);let o='';
  const bridge=P.nose==='hooked'?`M${cx+3},${ey+4} Q${cx+9},${(ey+ny)/2} ${cx+4},${ny-2}`:P.nose==='snub'?`M${cx+3},${ey+5} Q${cx+3},${ny-6} ${cx+6},${ny-3}`:`M${cx+3},${ey+4} Q${cx+5},${(ey+ny)/2} ${cx+4.5},${ny-3}`;
  o+=`<path d="${bridge}" stroke="${d}" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".8"/>`;
  o+=`<path d="M${cx-wd},${ny-2} Q${cx-wd-1.5},${ny+2.5} ${cx-wd*.4},${ny+2} Q${cx},${ny+4} ${cx+wd*.4},${ny+2} Q${cx+wd+1.5},${ny+2.5} ${cx+wd},${ny-2}" stroke="${d}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
  o+=`<ellipse cx="${cx-1}" cy="${ny-3}" rx="${wd*.38}" ry="2" fill="#fff" opacity=".16"/>`;return o}
function ptMouth(g,P,M){const{cx,my}=g,w={wide:12.5,small:7,thin:9.5}[P.mouth]||10,sk=P.skinHex,lip=ptMix(shade(sk,-.18),'#9c4a48',.35),D=shade(sk,-.6);let o='';
  const l=my+M.ml,r=my+M.mr,mid=my+M.mm;
  if(P.mouth==='full'||P.mouth==='wide')o+=`<path d="M${cx-w},${l} Q${cx-w*.4},${my-4} ${cx},${my-2.6} Q${cx+w*.4},${my-4} ${cx+w},${r} Z" fill="${shade(lip,-.08)}"/><path d="M${cx-w},${l} Q${cx},${mid+8} ${cx+w},${r}Z" fill="${lip}"/>`;
  else if(P.mouth!=='thin')o+=`<path d="M${cx-w*.8},${(l+mid)/2+.8} Q${cx},${mid+5.5} ${cx+w*.8},${(r+mid)/2+.8}Z" fill="${lip}" opacity=".8"/>`;
  if(M.open)o+=`<path d="M${cx-w*.7},${my+.6} Q${cx},${my+5} ${cx+w*.7},${my+.6} Q${cx},${my+1.2} ${cx-w*.7},${my+.6}Z" fill="#3a1a1a"/><path d="M${cx-w*.5},${my+1} L${cx+w*.5},${my+1}" stroke="#efe6d8" stroke-width="1.6"/>`;
  o+=`<path d="M${cx-w},${l} Q${cx},${mid} ${cx+w},${r}" stroke="${D}" stroke-width="2.1" fill="none" stroke-linecap="round"/>`;
  if(P.age!=='young')for(const s of[-1,1])o+=`<path d="M${cx+s*(g.w*.38)},${g.ny-1} Q${cx+s*(w+6)},${my-4} ${cx+s*(w+3)},${my+5}" stroke="${shade(sk,-.3)}" stroke-width="1.2" fill="none" opacity="${P.age==='old'?.85:.45}"/>`;
  return o}
function ptBeard(g,P,k){const c=P.hairHex,d=shade(c,-.4),{cx,w,my,ny,chin,ey}=g;
  const stache=`<path d="M${cx},${ny+3.5} C${cx+6},${ny+1.5} ${cx+15},${ny+5} ${cx+16},${my+4} C${cx+12},${my-.5} ${cx+5},${my-3} ${cx},${my-2.2} C${cx-5},${my-3} ${cx-12},${my-.5} ${cx-16},${my+4} C${cx-15},${ny+5} ${cx-6},${ny+1.5} ${cx},${ny+3.5}Z" fill="${c}" stroke="${d}" stroke-width="1.6" stroke-linejoin="round"/>`;
  if(k==='stubble')return `<g clip-path="url(#${P.fid})"><rect x="0" y="${ny-4}" width="200" height="80" fill="url(#${P.fid}s)" opacity=".42"/></g>`;
  if(k==='sideburns')return `<g clip-path="url(#${P.fid})">`+[-1,1].map(s=>`<path d="M${cx+s*w*1.05},${g.line+6} L${cx+s*w*.8},${g.line+6} L${cx+s*w*.76},${ny+10} L${cx+s*w*1.05},${ny+14}Z" fill="${c}"/>`).join('')+'</g>';
  if(k==='moustache')return stache;
  if(k==='goatee')return `<path d="M${cx-10},${my+5} Q${cx},${my+2.5} ${cx+10},${my+5} Q${cx+8},${chin+2} ${cx},${chin+11} Q${cx-8},${chin+2} ${cx-10},${my+5}Z" fill="${c}" stroke="${d}" stroke-width="1.6" stroke-linejoin="round"/>`;
  const bl=k==='braided'?8:12+P.j[5]*12;
  let o=`<path d="M${cx-w*.99},${ey+6} C${cx-w*1.04},${chin-2} ${cx-w*.55},${chin+bl} ${cx},${chin+bl} C${cx+w*.55},${chin+bl} ${cx+w*1.04},${chin-2} ${cx+w*.99},${ey+6} L${cx+w*.82},${ey+8} C${cx+w*.8},${my-2} ${cx+16},${ny+2} ${cx},${ny+4} C${cx-16},${ny+2} ${cx-w*.8},${my-2} ${cx-w*.82},${ey+8}Z" fill="${c}" stroke="${d}" stroke-width="2" stroke-linejoin="round"/>`;
  o+=`<path d="M${cx-w*.5},${chin-2} q3,6 1,12 M${cx+w*.4},${chin-4} q-2,7 0,12 M${cx-4},${chin+2} q2,5 0,9" stroke="${d}" stroke-width="1.2" fill="none" opacity=".6"/>`;
  if(k==='braided'){for(let i=0;i<4;i++){const y=chin+bl+4+i*9;o+=`<ellipse cx="${cx}" cy="${y}" rx="6" ry="6.5" fill="${c}" stroke="${d}" stroke-width="1.6"/>`}o+=`<rect x="${cx-5}" y="${chin+bl+40}" width="10" height="5" rx="2" fill="${P.trim}" stroke="${shade(P.trim,-.4)}" stroke-width="1.2"/>`}
  return o}
function ptMark(g,P,m,layer){const{cx,ey,ex,w}=g,a=P.accent,sk=P.skinHex;
  if(layer==='skin'){
    if(m==='scar'){const x=cx+g.ex+(P.j[4]<.5?0:-g.ex*2);return `<path d="M${x-7},${ey-17} L${x+6},${ey+16}" stroke="${shade(sk,-.28)}" stroke-width="3.2" stroke-linecap="round"/><path d="M${x-7},${ey-17} L${x+6},${ey+16}" stroke="${shade(sk,.25)}" stroke-width="1.1" stroke-linecap="round"/>`+[-9,0,9].map(t=>`<path d="M${x-.2*t-4},${ey+t*1.1} l7,-1.5" stroke="${shade(sk,-.28)}" stroke-width="1.2"/>`).join('')}
    if(m==='paint')return [-1,1].map(s=>`<path d="M${cx+s*(ex-7)},${ey+7} L${cx+s*(ex+2)},${ey+17} M${cx+s*(ex+3)},${ey+6} L${cx+s*(ex+10)},${ey+15}" stroke="${a}" stroke-width="3" stroke-linecap="round" opacity=".85"/>`).join('');
    if(m==='rune'){const y=g.line+12;return `<path d="M${cx},${y-7} L${cx+5},${y} L${cx},${y+7} L${cx-5},${y}Z M${cx},${y-11} L${cx},${y+11}" stroke="${a}" stroke-width="1.8" fill="none" stroke-linejoin="round"/>`}
    if(m==='freckles'){let o='';for(const s of[-1,1])for(const[dx,dy]of[[.3,.2],[.48,.28],[.62,.18],[.4,.36],[.56,.42]])o+=`<circle cx="${cx+s*w*dx}" cy="${g.cy+g.h*dy}" r="1.3" fill="${shade(sk,-.32)}" opacity=".8"/>`;return o}
    if(m==='chinmark')return [-5,0,5].map(dx=>`<path d="M${cx+dx},${g.my+7} L${cx+dx*1.15},${g.chin-2}" stroke="${shade(a,-.2)}" stroke-width="2" stroke-linecap="round" opacity=".85"/>`).join('');
    if(m==='mole')return `<circle cx="${cx+(P.j[4]<.5?-1:1)*(w*.38)}" cy="${g.my-6}" r="1.7" fill="${shade(sk,-.55)}"/>`;
    return ''}
  if(m==='patch'){const x=cx-ex,y=ey;return `<path d="M${cx-w*1.02},${ey-1} L${x-8},${y-2} M${x+8},${y-6} L${cx+w*1.0},${g.line+8}" stroke="#1d1a19" stroke-width="2"/><path d="M${x-10},${y-6} Q${x},${y-10} ${x+10},${y-5} Q${x+9},${y+9} ${x},${y+10} Q${x-10},${y+8} ${x-10},${y-6}Z" fill="#1f1c1b" stroke="#000" stroke-width="1.4"/>`}
  if(m==='specs'){const t=P.trim;return [-1,1].map(s=>`<circle cx="${cx+s*ex}" cy="${ey}" r="10.5" fill="#fff" fill-opacity=".12" stroke="${t}" stroke-width="2"/><path d="M${cx+s*(ex+10.5)},${ey-1} L${cx+s*w*.98},${ey-3}" stroke="${t}" stroke-width="1.8"/>`).join('')+`<path d="M${cx-ex+10.5},${ey-1} Q${cx},${ey-5} ${cx+ex-10.5},${ey-1}" stroke="${t}" stroke-width="1.8" fill="none"/>`}
  if(m==='monocle'){const t=P.trim,x=cx+ex;return `<circle cx="${x}" cy="${ey}" r="11" fill="#fff" fill-opacity=".14" stroke="${t}" stroke-width="2.2"/><path d="M${x+8},${ey+8} Q${x+16},${ey+40} ${x+8},${g.chin+30}" stroke="${t}" stroke-width="1.2" fill="none" stroke-dasharray="2 2"/>`}
  if(m==='earring'){const x=cx+w*1.0,y=g.ny+2;return P.j[4]<.5?`<circle cx="${x}" cy="${y+5}" r="4.5" fill="none" stroke="${P.trim}" stroke-width="2"/>`:`<circle cx="${x}" cy="${y+1}" r="2.4" fill="${a}" stroke="${shade(a,-.4)}" stroke-width="1"/><path d="M${x},${y+3} L${x},${y+9}" stroke="${P.trim}" stroke-width="1.4"/><circle cx="${x}" cy="${y+11}" r="2.2" fill="${P.trim}"/>`}
  return ''}
function ptHeadwear(g,P,layer){const c=P.clothHex,d=shade(c,-.4),t=P.trim,{cx,w,top}=g;
  if(P.head==='hood'){if(layer==='back')return `<path d="M${cx-w*1.45},196 C${cx-w*1.7},${top+10} ${cx-w*1.1},${top-24} ${cx},${top-24} C${cx+w*1.1},${top-24} ${cx+w*1.7},${top+10} ${cx+w*1.45},196Z" fill="${shade(c,-.45)}" stroke="${d}" stroke-width="2.2"/>`;
    return `<path d="M${cx-w*1.32},200 C${cx-w*1.52},${top+12} ${cx-w*1.0},${top-17} ${cx},${top-17} C${cx+w*1.0},${top-17} ${cx+w*1.52},${top+12} ${cx+w*1.32},200" stroke="${d}" stroke-width="17" fill="none"/><path d="M${cx-w*1.32},200 C${cx-w*1.52},${top+12} ${cx-w*1.0},${top-17} ${cx},${top-17} C${cx+w*1.0},${top-17} ${cx+w*1.52},${top+12} ${cx+w*1.32},200" stroke="${c}" stroke-width="13" fill="none"/><path d="M${cx-w*1.15},200 C${cx-w*1.34},${top+16} ${cx-w*.9},${top-10} ${cx},${top-10} C${cx+w*.9},${top-10} ${cx+w*1.34},${top+16} ${cx+w*1.15},200" stroke="${t}" stroke-width="1.6" fill="none" opacity=".8"/>`}
  if(layer==='back')return '';
  if(P.head==='circlet'){const y=g.line+5;return `<path d="M${cx-w*1.02},${y+3} Q${cx},${y-5} ${cx+w*1.02},${y+3}" stroke="${shade(t,-.4)}" stroke-width="4.5" fill="none"/><path d="M${cx-w*1.02},${y+3} Q${cx},${y-5} ${cx+w*1.02},${y+3}" stroke="${t}" stroke-width="2.6" fill="none"/><path d="M${cx},${y-8} L${cx+4.5},${y-1.5} L${cx},${y+4} L${cx-4.5},${y-1.5}Z" fill="${P.accent}" stroke="${shade(t,-.4)}" stroke-width="1.4"/>`}
  if(P.head==='band'){const y=g.line+3,b=P.accent;return `<path d="M${cx-w*1.04},${y+4} Q${cx},${y-6} ${cx+w*1.04},${y+4}" stroke="${shade(b,-.4)}" stroke-width="9" fill="none"/><path d="M${cx-w*1.04},${y+4} Q${cx},${y-6} ${cx+w*1.04},${y+4}" stroke="${b}" stroke-width="6.5" fill="none"/><path d="M${cx+w*1.02},${y+4} q10,6 12,20 M${cx+w*1.02},${y+4} q16,0 20,12" stroke="${b}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`}
  if(P.head==='hat'){const y=top+g.h*.24;return `<path d="M${cx-w*.82},${y} Q${cx-w*.86},${top-30} ${cx},${top-32} Q${cx+w*.86},${top-30} ${cx+w*.82},${y}Z" fill="${c}" stroke="${d}" stroke-width="2.4"/><path d="M${cx-w*.82},${y-7} Q${cx},${y-14} ${cx+w*.82},${y-7}" stroke="${P.accent===c?t:P.accent}" stroke-width="5.5" fill="none"/><ellipse cx="${cx}" cy="${y}" rx="${w*1.85}" ry="9" fill="${shade(c,-.1)}" stroke="${d}" stroke-width="2.4"/>`}
  return ''}
function portrait(ch){
  const P=portraitParts(ch),g=ptHead(P),M=PT_MOOD[P.mood]||PT_MOOD.calm,id='p'+(++PGID),sk=P.skinHex,hc=P.hairHex;P.fid=id+'f';
  let hairStyle=P.hair;if((P.head==='hat'||P.head==='hood')&&['crest','topknot','bun','curly','swept'].includes(hairStyle))hairStyle='crop';
  const [hb,hf]=PT_HAIR[hairStyle](g,hc,P),marks=[P.mark1,P.mark2].filter(m=>m&&m!=='none');
  const bg=P.bgHex,ears=[-1,1].map(s=>`<ellipse cx="${g.cx+s*g.w*.97}" cy="${g.ey+8}" rx="6.5" ry="11" fill="${shade(sk,-.06)}" stroke="${shade(sk,-.45)}" stroke-width="2"/><path d="M${g.cx+s*g.w*1.0},${g.ey+3} q${s*3},5 0,10" stroke="${shade(sk,-.4)}" stroke-width="1.3" fill="none"/>`).join('');
  const nw=g.w*.36,neck=`<path d="M${g.cx-nw},${g.cy+g.h*.5} L${g.cx-nw-3},194 Q${g.cx},200 ${g.cx+nw+3},194 L${g.cx+nw},${g.cy+g.h*.5}Z" fill="${shade(sk,-.12)}" stroke="${shade(sk,-.45)}" stroke-width="2"/><path d="M${g.cx-nw},${g.chin-6} Q${g.cx},${g.chin+14} ${g.cx+nw},${g.chin-6}Z" fill="${shade(sk,-.35)}" opacity=".45"/>`;
  const age=P.age==='old'?`<path d="M${g.cx-g.w*.42},${g.line+12} Q${g.cx},${g.line+8} ${g.cx+g.w*.42},${g.line+12} M${g.cx-g.w*.3},${g.line+18} Q${g.cx},${g.line+15} ${g.cx+g.w*.3},${g.line+18}" stroke="${shade(sk,-.3)}" stroke-width="1.1" fill="none" opacity=".8"/>`:'';
  return `<svg class="portrait" viewBox="0 0 200 240" role="img" aria-label="${esc(ch.n||'portrait')}"><defs>
  <linearGradient id="${id}bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(bg,.22)}"/><stop offset="1" stop-color="${shade(bg,-.42)}"/></linearGradient>
  <radialGradient id="${id}sk" cx=".38" cy=".3" r=".85"><stop offset="0" stop-color="${shade(sk,.14)}"/><stop offset=".6" stop-color="${sk}"/><stop offset="1" stop-color="${shade(sk,-.16)}"/></radialGradient>
  <linearGradient id="${id}fs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${hc}" stop-opacity="0"/><stop offset=".3" stop-color="${hc}"/></linearGradient>
  <clipPath id="${id}f"><path d="${g.outline}"/></clipPath><clipPath id="${id}fr"><rect width="200" height="240" rx="14"/></clipPath></defs>
  <g clip-path="url(#${id}fr)"><rect width="200" height="240" fill="url(#${id}bg)"/><circle cx="100" cy="92" r="78" fill="${shade(bg,.4)}" opacity=".2"/><circle cx="100" cy="92" r="64" fill="none" stroke="${shade(bg,.5)}" stroke-width="1.2" stroke-dasharray="2 6" opacity=".5"/>
  ${ptHeadwear(g,P,'back')}${P.head==='hood'&&!['long','wavy','bob','locs'].includes(hairStyle)?'':hb}${neck}${ptCloth(g,P)}${ears}
  <path d="${g.outline}" fill="url(#${id}sk)" stroke="${shade(sk,-.45)}" stroke-width="2.4"/>
  <g clip-path="url(#${id}f)"><ellipse cx="${g.cx-g.w*.55}" cy="${g.my-8}" rx="9" ry="5" fill="#d0605a" opacity=".12"/><ellipse cx="${g.cx+g.w*.55}" cy="${g.my-8}" rx="9" ry="5" fill="#d0605a" opacity=".12"/></g>
  ${marks.map(m=>ptMark(g,P,m,'skin')).join('')}${age}${ptEyes(g,P,M)}${ptBrows(g,P,M)}${ptNose(g,P)}
  ${P.beard==='none'||P.beard==='moustache'?'':ptBeard(g,P,P.beard)}${ptMouth(g,P,M)}${P.beard==='moustache'||P.beard==='goatee'||P.beard==='full'||P.beard==='braided'?ptBeard(g,P,'moustache'):''}
  ${hf}${marks.map(m=>ptMark(g,P,m,'over')).join('')}${ptHeadwear(g,P,'front')}
  </g><rect x="1" y="1" width="198" height="238" rx="13.5" fill="none" stroke="${shade(bg,-.55)}" stroke-width="2"/></svg>`}
/* Portrait plus name, title and rank, for the challenge screen and battle intros. ch: {n, title, rank, seed, school?, parts?} */
function portraitCard(ch){ptCSS();return `<figure class="pcard"><div class="pcard-art">${portrait(ch)}</div><figcaption><span class="pcard-rank">${esc(ch.rank||'')}</span><b class="pcard-n">${esc(ch.n||'')}</b><span class="pcard-t">${esc(ch.title||'')}</span></figcaption></figure>`}
function ptCSS(){if(typeof document==='undefined'||document.getElementById('pcss'))return;const s=document.createElement('style');s.id='pcss';
  s.textContent='.pcard{margin:0;display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center}.pcard-art{width:100%;max-width:200px;aspect-ratio:5/6}.pcard-art svg{width:100%;height:100%;display:block}.pcard figcaption{display:flex;flex-direction:column;gap:1px}.pcard-rank{font:600 11px/1.2 var(--f-mono,monospace);letter-spacing:.08em;text-transform:uppercase;color:var(--accent,#b9770e)}.pcard-n{font:700 16px/1.2 var(--f-display,system-ui);color:var(--ink,#16302b)}.pcard-t{font:400 13px/1.3 var(--f-body,system-ui);color:var(--muted,#5a7168)}';
  document.head.appendChild(s)}
