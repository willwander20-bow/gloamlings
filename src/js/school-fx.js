/* ============ school attacks ============
   Each school's magic lands in its own way. SCHOOL_FX[school] draws one hit over whoever is struck, in a 200x200 box centred on them;
   the movement is CSS (.sfx in style.css). schoolFx() shows it and hands back how long to wait before the blow lands (ms).
   Neutral moves keep the plain burst (hitFx in battle.js). --i staggers the pieces. */
const _x=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join(''),_i=i=>`style="--i:${i}"`,
 _star5='M0-11L3-3 11-2 5 4 7 12 0 8-7 12-5 4-11-2-3-3Z',_leaf='M0-13C9-8 9 6 0 13C-9 6-9-8 0-13Z';
const SCHOOL_FX={
 /* Order: frames snap shut around the target */
 order:()=>_x(3,i=>`<rect class="a" ${_i(i)} x="${28+i*17}" y="${28+i*17}" width="${144-i*34}" height="${144-i*34}" rx="3" fill="none" stroke="${['#1f5fc9','#7fb0ff','#fff'][i]}" stroke-width="${8-i*2}"/>`)+`<path class="b" d="M28 64V28H64M136 28H172V64M172 136V172H136M64 172H28V136" fill="none" stroke="#fff" stroke-width="7"/>`,
 /* Chaos: crooked bolts, never quite the same twice */
 chaos:()=>_x(3,i=>{let x=40+i*55+Math.random()*20,d=`M${x|0} -10`;for(let y=22;y<=150;y+=26)d+=`L${(x+=(Math.random()-.5)*56,Math.max(24,Math.min(176,x)))|0} ${y+Math.random()*12|0}`;return `<g class="a" ${_i(i)}><path d="${d}" fill="none" stroke="#c75000" stroke-width="13"/><path d="${d}" fill="none" stroke="#ffe27a" stroke-width="5"/></g>`})+_x(7,i=>`<path class="b" ${_i(i)} style="--i:${i};--a:${i*51+Math.random()*30|0}deg" d="M96 100L104 88 108 104Z" fill="#ff8a2a"/>`),
 /* Rune: a mark writes itself, then burns in */
 rune:()=>`<circle class="c" cx="100" cy="100" r="66" fill="#3b2a9e"/><g fill="none" stroke-linejoin="miter">${[['#3b2a9e',14],['#cfc6ff',6]].map(([c,w])=>`<path class="a" pathLength="100" d="M100 26V174M100 52L148 100 100 148 52 100Z" stroke="${c}" stroke-width="${w}"/><circle class="a" pathLength="100" cx="100" cy="100" r="82" stroke="${c}" stroke-width="${w-1}"/>`).join('')}</g>`,
 /* Dream: a moon and stars drift in, circling */
 dream:()=>`<g class="r"><path class="a" d="M108 40A34 34 0 1 0 142 82 28 28 0 0 1 108 40Z" transform="translate(-6 24)" fill="#f3dcff" stroke="#a35be0" stroke-width="5"/></g><g class="b">${_x(6,i=>`<g transform="rotate(${i*60} 100 100) translate(100 24)"><path class="s" ${_i(i)} d="${_star5}" fill="${i%2?'#ffe9a0':'#e3b8ff'}" stroke="#7a3fb8" stroke-width="2"/></g>`)}</g>`,
 /* Blood: three slashes and what follows them */
 blood:()=>_x(3,i=>`<g transform="translate(${i*32-8} ${i*13-4})"><g class="a" ${_i(i)}><path d="M132 4Q66 66 10 146Q98 90 132 4Z" fill="#e01c38" stroke="#5a0312" stroke-width="5"/><path d="M122 24Q78 74 34 122" fill="none" stroke="#ffd0d6" stroke-width="4"/></g></g>`)+_x(6,i=>`<path class="b" ${_i(i)} transform="translate(${46+i*22} ${70+(i%3)*22})" d="M0-10C5-3 8 1 8 5A8 8 0 0 1-8 5C-8 1-5-3 0-10Z" fill="#c8102e"/>`),
 /* Void: everything nearby is pulled into a hole that shuts */
 void:()=>`<circle class="c" cx="100" cy="100" r="56" fill="#0d0a14" stroke="#b9a6ff" stroke-width="5"/>${_x(2,i=>`<circle class="a" ${_i(i)} cx="100" cy="100" r="92" fill="none" stroke="${i?'#fff':'#6b5fa0'}" stroke-width="5"/>`)}${_x(10,i=>`<g transform="rotate(${i*36} 100 100)"><rect class="b" ${_i(i%4)} x="97" y="2" width="6" height="22" rx="3" fill="#cfc3f0"/></g>`)}`,
 /* Light: a beam from above */
 light:()=>`<path class="a" d="M66 -160H134L158 176H42Z" fill="#ffe27a"/><path class="a" d="M84 -160H116L128 176H72Z" fill="#fff"/><ellipse class="c" cx="100" cy="174" rx="72" ry="16" fill="#fff6cf" stroke="#ffc53a" stroke-width="4"/>${_x(8,i=>`<g transform="rotate(${i*45+22} 100 100)"><rect class="b" x="95" y="18" width="10" height="34" rx="5" fill="#ffd23d" stroke="#fff" stroke-width="2"/></g>`)}`,
 /* Shadow: smoke closes in, and something in it blinks */
 shadow:()=>[[34,70],[166,70],[40,134],[160,134],[100,46],[100,150]].map(([x,y],i)=>`<g class="a" style="--i:${i%3};--x:${(100-x)*.55}px;--y:${(100-y)*.5}px"><circle cx="${x}" cy="${y}" r="42" fill="#2a2d3a"/><circle cx="${x-10}" cy="${y-12}" r="22" fill="#4b5164"/></g>`).join('')+`<g class="b" fill="#fff4b0"><path d="M58 92Q76 82 90 104Q68 112 58 92Z"/><path d="M142 92Q124 82 110 104Q132 112 142 92Z"/></g>`,
 /* Hollow: pale wisps go through and carry something off */
 hollow:()=>_x(4,i=>`<g class="a" ${_i(i)} transform="translate(${24+i*50} ${i%2?120:146})"><g class="g"><path d="M-20 20C-24-10-14-30 0-30S24-10 20 20C14 12 10 26 4 16C0 28-6 26-8 16C-12 26-18 12-20 20Z" fill="#d6fff6" stroke="#0b9a8a" stroke-width="4"/><circle cx="-7" cy="-8" r="4.500" fill="#0a5a52"/><circle cx="8" cy="-8" r="4.500" fill="#0a5a52"/><ellipse cx="0" cy="4" rx="3.500" ry="5" fill="#0a5a52"/></g></g>`),
 /* Ancestral: the hearth comes up through the ground */
 ancestral:()=>_x(5,i=>{const x=[24,176,58,142,100][i],s=[.7,.7,1,1,1.35][i];return `<g transform="translate(${x} 182) scale(${s})"><g class="a" ${_i(i%3)}><path d="M0-104C6-78 34-62 34-30A34 32 0 0 1-34-30C-34-52-22-58-16-74C-10-66-8-62-6-56C0-68 4-84 0-104Z" fill="#e8622a" stroke="#4a2f1a" stroke-width="5"/><path d="M2-56C6-44 18-38 18-20A18 18 0 0 1-18-20C-18-32-8-36-6-44C-2-38 2-44 2-56Z" fill="#ffd25e"/></g></g>`})+_x(6,i=>`<circle class="b" ${_i(i)} cx="${30+i*28}" cy="120" r="5" fill="#ffd25e"/>`),
 /* Wild: a vine cracks across, leaves everywhere */
 wild:()=>`<g fill="none"><path class="a" pathLength="100" d="M-6 150C40 60 70 160 110 90S170 60 206 40" stroke="#1f5c14" stroke-width="16"/><path class="a" pathLength="100" d="M-6 150C40 60 70 160 110 90S170 60 206 40" stroke="#8fd05c" stroke-width="7"/></g>${_x(9,i=>`<g class="b" style="--i:${i%3};--a:${i*40}deg"><path transform="translate(100 100)" d="${_leaf}" fill="${i%2?'#6fae4d':'#a7d873'}" stroke="#1f5c14" stroke-width="2.500"/></g>`)}`
};
const SFX_LAND={order:300,chaos:180,rune:380,dream:360,blood:200,void:420,light:200,shadow:340,hollow:320,ancestral:260,wild:240};
function schoolFx(side,sc,big){const t=$(side==='foe'?'#ffoe':'#fme');if(!t||!SCHOOL_FX[sc])return 0;
  const d=document.createElement('div');d.className='sfx s-'+sc+(big?' big':'');d.innerHTML=`<svg viewBox="0 0 200 200" stroke-linecap="round" stroke-linejoin="round">${SCHOOL_FX[sc]()}</svg>`;
  t.appendChild(d);setTimeout(()=>d.remove(),1100);return SFX_LAND[sc]}
