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
  /* a sun coming up behind it, rays turning slowly */
  dawn(c){const g=c.p[2],x=c.cx,y=c.cy-c.ry*.25,r=c.rx*1.0,cut=c.cy+c.ry*.92;let rays='';
    for(let i=0;i<18;i++){const t=i/18*Math.PI*2,u=.075;const q=(a,d)=>`${(x+d*Math.cos(a)).toFixed(1)},${(y+d*Math.sin(a)).toFixed(1)}`;rays+=`<path d="M${q(t-u,r+3)} L${q(t,r+(i%2?13:24))} L${q(t+u,r+3)}Z" fill="${g}"/>`}
    return [`<clipPath id="${c.id}dk"><rect x="0" y="0" width="200" height="${cut}"/></clipPath><g clip-path="url(#${c.id}dk)"><g opacity=".85">${rays}<animateTransform attributeName="transform" type="rotate" from="0 ${x} ${y}" to="360 ${x} ${y}" dur="80s" repeatCount="indefinite"/></g><circle cx="${x}" cy="${y}" r="${r}" fill="${g}" opacity=".55"><animate attributeName="opacity" values=".42;.68;.42" dur="4.6s" repeatCount="indefinite"/></circle></g>`,'']}
});
if(typeof AURA!=='undefined')AURA.push('dawn');
Object.assign(SP,{
 prismit:{n:'Prismit',t:'spark',sc:'light',s:1,evo:'candorel',evoLv:38,evoBond:30,rar:'Common',arch:'tank',body:'tiny',pal:['#e9c862','#fff4d2','#ff9f6b'],feat:['prism:.75','freckles'],lore:'Born with a sliver of glass in its head and no talent for lying. Sits in the window all afternoon and leaves rainbows on whatever you were hiding.'},
 candorel:{n:'Candorel',t:'spark',sc:'light',s:2,evo:'meridawn',evoLv:116,evoBond:60,rar:'Common',arch:'tank',body:'tall',pal:['#d9ad3c','#fbe8b8','#ff9f6b'],feat:['ears','tail','facets','prism:1','freckles'],lore:'Clear all the way through, which makes it a poor keeper of secrets and an excellent window. Tells you the truth about your haircut whether or not you asked.'},
 meridawn:{n:'Meridawn',t:'spark',sc:'light',s:3,rar:'Common',arch:'tank',body:'chunk',pal:['#c99428','#f7dfa6','#ff8f5e'],feat:['dawn','ears','facets','prism:1.05'],lore:'Stone that has been sitting in the sun since the first morning and has stored up every degree of it. Gets up early. Expects you to as well.'}
});
ORDER.push('prismit','candorel','meridawn');
