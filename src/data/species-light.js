/* ============ Light: new creatures (2.0) ============ */
/* 1 lines, 3 creatures, designs approved by Justin on 2026-12-02.
   Fields beyond species.js: rar (Common, Uncommon, Rare) and the draw flags float, blank and fade (see art.js).
   Moves come from SC_LEARN.light (data/moves/light.js); evolution conditions from EVO_COND. */
const GLASS='#d3ecff';
const SPECTRUM=['#ff7a7a','#ffb35c','#ffe066','#7ddc8a','#62b6ff','#a58bff'];
if(typeof FX!=='undefined')Object.assign(FX,{ // art parts; skipped when tools load only the data files
  /* a glass prism grown from the crown, throwing a small fan of colour */
  prism(c,a){const k=+a||1,x=c.cx,y=c.cy-c.ry+8+8*k,h=34*k,w=17*k,g=GLASS,st=shade(g,-.55),tx=x,ty=y-h;let fan='';const L=30*k;
    SPECTRUM.forEach((col,i)=>{const a0=(-50+i*7)*Math.PI/180,a1=a0+7.5*Math.PI/180;fan+=`<path d="M${tx},${ty} L${(tx+L*Math.cos(a0)).toFixed(1)},${(ty+L*Math.sin(a0)).toFixed(1)} L${(tx+L*Math.cos(a1)).toFixed(1)},${(ty+L*Math.sin(a1)).toFixed(1)}Z" fill="${col}"/>`});
    return [`<g opacity=".8">${fan}<animate attributeName="opacity" values=".55;.95;.55" dur="3.4s" repeatCount="indefinite"/></g><path d="M${x-w},${y} L${tx},${ty} L${x+w},${y}Z" fill="${g}" fill-opacity=".85" stroke="${st}" stroke-width="2.5" stroke-linejoin="round"/><path d="M${x-w*.55},${y-1} L${tx},${ty+5} L${x-w*.05},${y-1}Z" fill="#fff" opacity=".8"/><path d="M${tx},${ty+3} L${x+w*.3},${y-1}" stroke="${st}" stroke-width="1.5" opacity=".5"/>`,'']},
  /* the body catches light in flat planes, like cut glass */
  facets(c){const P=(x,y)=>`${(c.cx+x*c.rx).toFixed(1)},${(c.cy+y*c.ry).toFixed(1)}`;let o='';
    for(const[pts,op]of[[[[-1,-.3],[-.62,-.95],[-.66,-.05]],.32],[[[-1,.15],[-.66,-.05],[-.82,.7]],.16],[[[1,.25],[.66,.0],[.84,.75]],.26],[[[.4,-1],[.78,-.62],[.5,-.5]],.22]])o+=`<polygon points="${pts.map(p=>P(...p)).join(' ')}" fill="#fff" opacity="${op}"/>`;
    o+=`<path d="M${P(-.62,-.95)} L${P(-.66,-.05)} L${P(-.82,.7)} M${P(.66,0)} L${P(.84,.75)}" stroke="#fff" stroke-width="1.6" fill="none" opacity=".55"/>`;
    return ['',`<g clip-path="url(#${c.id}c)">${o}</g>`]},
  /* ---- the Lumenip line: a crab that hits with daylight ---- */
  /* pincers with a spark held in each; arg = size, 'sun' makes the right one bigger, with a small sun in it */
  claws(c,a){const sun=a==='sun',k0=sun?1.12:+a||1,g=shade(c.p[0],.06),st=shade(c.p[0],-.42),hot=c.p[2];let bk='',fr='';
    for(const s of[-1,1]){const k=k0*(sun&&s>0?1.22:1),x=c.cx+s*Math.min(c.rx*.98+10*k0,sun?(s>0?66:70):76),y=c.cy-c.ry*.12,sx=c.cx+s*c.rx*.8,sy=c.cy+c.ry*.42;
      bk+=`<path d="M${sx},${sy} Q${x+s*10},${sy+4} ${x},${y+12}" stroke="${st}" stroke-width="${14*k}" fill="none" stroke-linecap="round"/><path d="M${sx},${sy} Q${x+s*10},${sy+4} ${x},${y+12}" stroke="${g}" stroke-width="${8.5*k}" fill="none" stroke-linecap="round"/>`;
      let ray='';if(sun&&s>0)for(let i=0;i<10;i++){const t=i*Math.PI/5;ray+=`<path d="M${(1+17*Math.cos(t-.16)).toFixed(1)},${(-31+17*Math.sin(t-.16)).toFixed(1)} L${(1+(i%2?22:27)*Math.cos(t)).toFixed(1)},${(-31+(i%2?22:27)*Math.sin(t)).toFixed(1)} L${(1+17*Math.cos(t+.16)).toFixed(1)},${(-31+17*Math.sin(t+.16)).toFixed(1)}Z"/>`}
      const orb=sun&&s>0?`<g><g fill="${hot}">${ray}<animateTransform attributeName="transform" type="rotate" from="0 1 -31" to="360 1 -31" dur="24s" repeatCount="indefinite"/></g><circle cx="1" cy="-31" r="14.5" fill="${hot}" stroke="${shade(hot,-.25)}" stroke-width="2"/><circle cx="-2" cy="-34" r="7.5" fill="#fffbe6"/></g>`
        :`<circle cx="1" cy="-22" r="13" fill="${hot}" opacity=".35"><animate attributeName="opacity" values=".18;.5;.18" dur="2.8s" repeatCount="indefinite"/></circle><circle cx="1" cy="-21" r="6" fill="#fff6cf" stroke="${hot}" stroke-width="2.4"/>`;
      fr+=`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s*k} ${k}) rotate(6)">${orb}<path d="M-12,14 C-24,0 -23,-24 -7,-38 C-9,-25 -7,-14 0,-10 C7,-13 11,-22 10,-35 C23,-24 24,2 11,14 C4,20 -6,20 -12,14Z" fill="${g}" stroke="${st}" stroke-width="3" stroke-linejoin="round"/><path d="M-15,-2 C-18,-12 -16,-20 -12,-26" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".45"/></g>`}
    return [bk,fr]},
  /* little jointed legs, three a side */
  crablegs(c){const g=shade(c.p[0],-.1),st=shade(c.p[0],-.42);let o='';for(const s of[-1,1])for(let i=0;i<3;i++){const x=c.cx+s*c.rx*(.86-i*.14),y=c.cy+c.ry*(.46+i*.14),e=Math.min(c.rx*(1.2-i*.1)+8,92),by=Math.min(c.cy+c.ry+3,180),d=`M${x},${y} L${c.cx+s*e},${y+2-(2-i)*3} L${c.cx+s*(e+3)},${by}`;
      o+=`<path d="${d}" stroke="${st}" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${g}" stroke-width="4.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`}return [o,'']},
  /* rays fanned across the shell, like a scallop or a sunrise */
  sunshell(c){const g=c.p[2],x=c.cx,y=c.cy-c.ry*.28;let o='';for(let i=0;i<7;i++){const t=-Math.PI/2+(i-3)*.42,L=c.ry*1.5;o+=`<path d="M${x},${y} L${(x+L*Math.cos(t-.1)).toFixed(1)},${(y+L*Math.sin(t-.1)).toFixed(1)} L${(x+L*Math.cos(t+.1)).toFixed(1)},${(y+L*Math.sin(t+.1)).toFixed(1)}Z" fill="${g}"/>`}
    return ['',`<clipPath id="${c.id}sh"><path d="M0,0 H200 V${y-c.ry*.16} Q${x},${y-c.ry*.42} 0,${y-c.ry*.16}Z"/></clipPath><g clip-path="url(#${c.id}c)"><g clip-path="url(#${c.id}sh)" opacity=".75">${o}</g></g>`]},
  /* a sun coming up behind it, rays turning slowly */
  dawn(c){const g=c.p[2],x=c.cx,y=c.cy-c.ry*.25,r=c.rx*1.0,cut=c.cy+c.ry*.92;let rays='';
    for(let i=0;i<18;i++){const t=i/18*Math.PI*2,u=.075;const q=(a,d)=>`${(x+d*Math.cos(a)).toFixed(1)},${(y+d*Math.sin(a)).toFixed(1)}`;rays+=`<path d="M${q(t-u,r+3)} L${q(t,r+(i%2?13:24))} L${q(t+u,r+3)}Z" fill="${g}"/>`}
    return [`<clipPath id="${c.id}dk"><rect x="0" y="0" width="200" height="${cut}"/></clipPath><g clip-path="url(#${c.id}dk)"><g opacity=".85">${rays}<animateTransform attributeName="transform" type="rotate" from="0 ${x} ${y}" to="360 ${x} ${y}" dur="80s" repeatCount="indefinite"/></g><circle cx="${x}" cy="${y}" r="${r}" fill="${g}" opacity=".55"><animate attributeName="opacity" values=".42;.68;.42" dur="4.6s" repeatCount="indefinite"/></circle></g>`,'']}
});
if(typeof AURA!=='undefined')AURA.push('dawn');
Object.assign(SP,{
 prismit:{n:'Prismit',t:'spark',sc:'light',s:1,evo:'candorel',evoLv:38,evoBond:30,rar:'Common',arch:'tank',body:'tiny',pal:['#e9c862','#fff4d2','#ff9f6b'],feat:['prism:.75','freckles'],lore:'Born with a sliver of glass in its head and no talent for lying. Sits in the window all afternoon and leaves rainbows on whatever you were hiding.'},
 candorel:{n:'Candorel',t:'spark',sc:'light',s:2,evo:'meridawn',evoLv:114,evoBond:60,rar:'Common',arch:'tank',body:'tall',pal:['#d9ad3c','#fbe8b8','#ff9f6b'],feat:['ears','tail','facets','prism:1','freckles'],lore:'Clear all the way through, which makes it a poor keeper of secrets and an excellent window. Tells you the truth about your haircut whether or not you asked.'},
 meridawn:{n:'Meridawn',t:'spark',sc:'light',s:3,rar:'Common',arch:'tank',body:'chunk',pal:['#c99428','#f7dfa6','#ff8f5e'],feat:['dawn','ears','facets','prism:1.05'],lore:'Stone that has been sitting in the sun since the first morning and has stored up every degree of it. Gets up early. Expects you to as well.'},
 lumenip:{n:'Lumenip',t:'tide',sc:'light',s:1,evo:'clawrora',evoLv:42,evoBond:30,rar:'Common',arch:'str',body:'tiny',pal:['#f08a72','#fff0d6','#ffcf4a'],feat:['crablegs','claws:.62','freckles'],lore:'Pinches first and explains later. The explanation is always honest, and it is always that you were standing there.'},
 clawrora:{n:'Clawrora',t:'tide',sc:'light',s:2,evo:'helioclast',evoLv:126,evoBond:60,rar:'Common',arch:'str',body:'wide',pal:['#e2674f','#ffe8c4','#ffcf4a'],feat:['crablegs','sunshell','claws:.85','freckles'],lore:'Walks sideways out of the sea at first light and hits the horizon until the sun comes up. It has never once failed, so it sees no reason to stop.'},
 helioclast:{n:'Helioclast',t:'tide',sc:'light',s:3,rar:'Common',arch:'str',body:'big',pal:['#c23f3a','#ffdfae','#ffd257'],feat:['crablegs','spikes','sunshell','claws:sun'],lore:'Broke a piece off the sun and has been asked to put it back. Holds it in the good claw. Swings with it, too, if the question comes up again.'}
});
ORDER.push('prismit','candorel','meridawn','lumenip','clawrora','helioclast');
