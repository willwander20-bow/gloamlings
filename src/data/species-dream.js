/* ============ Dream: new creatures (2.0) ============ */
/* 2 lines, 5 creatures, designs approved by Justin on 2026-12-02.
   Fields beyond species.js: rar (Common, Uncommon, Rare) and the draw flags float, blank and fade (see art.js).
   Moves come from SC_LEARN.dream (data/moves/dream.js); evolution conditions from EVO_COND. */
/* Dream parts */
if(typeof FX!=='undefined')Object.assign(FX,{ // art parts; skipped when tools load only the data files
  /* fleece: a ring of cloud puffs behind the head and shoulders; arg scales it */
  fleece(c,a){const k=+a||1,col=shade(c.p[1],.08),st=shade(c.p[1],-.3);let o='',hi='';
    for(let i=0;i<11;i++){const t=-1.9+i*3.8/10,r=(13+(i%2)*4)*k,x=c.cx+(c.rx+r*.35)*Math.sin(t),y=c.cy-(c.ry+r*.35)*Math.cos(t);
      o+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${col}" stroke="${st}" stroke-width="2.5"/>`;hi+=`<circle cx="${(x-r*.3).toFixed(1)}" cy="${(y-r*.35).toFixed(1)}" r="${(r*.35).toFixed(1)}" fill="#fff" opacity=".55"/>`}
    return [o+hi,'']},
  /* twoface: the right half is a different creature, day one side and night the other, with a wavy seam */
  twoface(c){const g=c.p[2],x=c.cx,t=c.cy-c.ry-4,b=c.cy+c.ry+4;const seam=`M${x},${t} C${x+9},${t+c.ry*.5} ${x-9},${c.cy+c.ry*.2} ${x+4},${b}`;
    const st=(px,py,r)=>`<path d="M${px},${py-r} L${px+r*.3},${py-r*.3} L${px+r},${py} L${px+r*.3},${py+r*.3} L${px},${py+r} L${px-r*.3},${py+r*.3} L${px-r},${py} L${px-r*.3},${py-r*.3}Z" fill="#fff6c8" opacity=".9"/>`;
    return ['',`<g clip-path="url(#${c.id}c)"><path d="${seam} L${x+c.rx+10},${b} L${x+c.rx+10},${t}Z" fill="${g}" opacity=".88"/>${st(x+c.rx*.55,c.cy-c.ry*.55,4)}${st(x+c.rx*.72,c.cy+c.ry*.35,3)}${st(x+c.rx*.3,c.cy+c.ry*.72,2.6)}<path d="${seam}" stroke="${shade(g,-.35)}" stroke-width="2.5" fill="none"/></g>`]},
  /* mirage: two shimmering copies of the outline, a little to each side */
  mirage(c){const g=c.p[2];let o='';for(const[dx,dy,d]of[[-24,-5,'0s'],[24,4,'1.6s']])o+=`<g transform="translate(${dx} ${dy})" opacity=".3">${bodyEl(c,c.B,`fill="${shade(c.p[0],.25)}" stroke="${g}" stroke-width="2.5"`)}<animate attributeName="opacity" values=".12;.42;.12" dur="3.2s" begin="${d}" repeatCount="indefinite"/></g>`;return [o,'']},
  /* ramhorns: thick ridged horns that curl down and round beside the head */
  ramhorns(c){const g=c.p[2],dk=shade(g,-.45),lt=shade(g,.2);let o='';for(const s of[-1,1]){const X=k=>(c.cx+s*c.rx*k).toFixed(1),Y=k=>(c.cy-c.ry*k).toFixed(1);
    const d=`M${X(.3)},${Y(.92)} C${X(.75)},${Y(1.32)} ${X(1.22)},${Y(1.05)} ${X(1.18)},${Y(.55)} C${X(1.15)},${Y(.12)} ${X(.84)},${Y(.08)} ${X(.8)},${Y(.32)} C${X(.78)},${Y(.48)} ${X(.94)},${Y(.52)} ${X(.98)},${Y(.4)}`;
    o+=`<path d="${d}" stroke="${dk}" stroke-width="19" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${lt}" stroke-width="13" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${dk}" stroke-width="13" fill="none" stroke-dasharray="2 7" opacity=".45"/>`}return [o,'']},
  /* dreamwisp: a thought-cloud rising off the head, with a little moon in it */
  dreamwisp(c){const x=c.cx+c.rx*.5,y=c.cy-c.ry*1.08,col=shade(c.p[1],.1),st=shade(c.p[1],-.35),g=c.p[2];
    const cx=Math.min(x+34,174),cy=Math.max(y-30,24);let o=`<circle cx="${x+4}" cy="${y-6}" r="4" fill="${col}" stroke="${st}" stroke-width="2"/><circle cx="${x+14}" cy="${y-17}" r="6" fill="${col}" stroke="${st}" stroke-width="2"/>`;
    o+=`<g><path d="M${cx-20},${cy+8} a9,9 0 0,1 4,-16 a11,11 0 0,1 20,-4 a9,9 0 0,1 12,10 a7,7 0 0,1 -4,12Z" fill="${col}" stroke="${st}" stroke-width="2.5" stroke-linejoin="round"/><path d="M${cx+2},${cy-6} a7,7 0 1,0 6,9 a5.5,5.5 0 1,1 -6,-9Z" fill="${g}"/><animateTransform attributeName="transform" type="translate" values="0 0;0 -3;0 0" dur="4s" repeatCount="indefinite"/></g>`;
    return ['',o]}
});
Object.assign(SP,{
 lullamb:{n:'Lullamb',t:'moss',sc:'dream',s:1,evo:'nodwool',evoLv:33,evoBond:30,rar:'Common',arch:'tank',body:'tiny',pal:['#c4b3df','#f3eefb','#77348d'],feat:['fleece:.85','floppy'],lore:'The one that gets counted. Has jumped the same fence every night for centuries and would like, just once, to be the one who drops off first.'},
 nodwool:{n:'Nodwool',t:'moss',sc:'dream',s:2,evo:'reverram',evoLv:112,evoBond:60,rar:'Common',arch:'tank',body:'blob',pal:['#a690cc','#efe8fa','#77348d'],feat:['fleece:1','floppy','hornnub','stars'],lore:'Fleece of thick cloud, kept at exactly the temperature of the cool side of the pillow. Leans on people until they lose the afternoon.'},
 reverram:{n:'Reverram',t:'moss',sc:'dream',s:3,rar:'Common',arch:'tank',body:'big',pal:['#6a4a8f','#e6dcf6','#c9a8e8'],iris:['#efe6ff','#efe6ff'],feat:['fleece:1.3','ramhorns','stars','dreamwisp'],lore:'Its horns curl the way thoughts do just before sleep. Charges through your dreams all night and, by morning, has been standing quietly by the bed the whole time.'},
 fibbit:{n:'Fibbit',t:'spark',sc:'dream',s:1,evo:'mirajack',evoLv:47,evoBond:35,rar:'Uncommon',arch:'spd',body:'bean',pal:['#efb98f','#fbe9d8','#3d3f80'],feat:['bunny','twoface'],lore:'Day on one side, night on the other, and a different story from each. Both stories are about how it did not take the carrot.'},
 mirajack:{n:'Mirajack',t:'spark',sc:'dream',s:2,rar:'Uncommon',arch:'spd',body:'tall',pal:['#e8a473','#fbe4cf','#352f74'],feat:['mirage','bunny','twoface','whiskers'],lore:'Seen on the horizon long before it arrives, and sometimes instead of arriving. Has been caught in two places at once and denied being in either.'}
});
ORDER.push('lullamb','nodwool','reverram','fibbit','mirajack');
