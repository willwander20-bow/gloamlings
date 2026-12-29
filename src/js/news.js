/* ============ the update notice: Silas, then his scroll ============ */
/* Words are in data/news.js. S.news is the newest version whose news this save has been shown. A new game gets it at the first
   egg (js/onboarding.js), so somebody who starts on this version is never told what changed in it. A save without it is from
   2.0, before there was any news. It travels in save codes, so an imported save is told only what it has missed. */
const NEWS_BASE='2.0';
const verCmp=(a,b)=>{const x=String(a).split('.'),y=String(b).split('.');for(let i=0;i<3;i++){const d=(+x[i]||0)-(+y[i]||0);if(d)return d}return 0};
const newsDue=()=>NEWS.filter(n=>verCmp(n.v,S.news||NEWS_BASE)>0);
const newsSeen=()=>{if(verCmp(VERSION,S.news||NEWS_BASE)>0)S.news=VERSION};
const newsSky=()=>({top:'#071226',mid:'#16344f',bot:'#3a3a3c',neb:starsGone()?0:.35,nebA:'#2f6a8a',nebB:'#4a4a8a',star:starsGone()?0:.9,lx:180,ly:470,li:.9,lc:'#ff9a3c'});
const newsDust=[22,{c:['#ff9a3c','#ffd27a'],up:30,y0:380,y1:560,side:150,r:1.2}];
const newsWide=h=>`<g transform="translate(-900 0) scale(6 1)">${h}</g>`;/* wide enough for a computer screen */
const newsHills=()=>stL(newsWide(inHill(330,26,'#12303a',11)),.4)+stL(newsWide(inHill(400,14,'#0b1f28',14)),.8);
const newsSilas=()=>({cue:'silas',push:1.4,sky:newsSky(),dust:newsDust,
  html:newsHills()+`<div class="ac" style="--x:-54;--y:146;--w:470;--z:1.2"><div class="in-lean"><div class="id-sway"><div class="lit">${draw('silasnews','smug')}</div></div></div></div>`,
  run(st,at){at(250,()=>SFX.weak())}});
const newsBody=l=>l.map(n=>`<h3>Version ${esc(n.v)}</h3>`+n.list.map(x=>Array.isArray(x)?`<h4>${esc(x[0])}</h4><p>${esc(x[1])}</p>`:`<p>${esc(x)}</p>`).join('')).join('<hr>');
const newsScroll=l=>({cue:'silas',push:.4,sky:newsSky(),dust:newsDust,html:newsHills(),
  panel:`<div class="nscr"><div class="rod"></div><div class="pap"><div class="ntx" tabindex="0" role="region" aria-label="What's new">${newsBody(l)}<p class="sig">Silas</p></div></div><div class="rod"></div></div><button class="btn pri" data-next>Roll it back up</button>`,
  run(st,at){at(120,()=>SFX.wisp())}});
/* what a release hands a returning player, once, as its scroll is rolled up. A replay from Settings gives nothing. */
function newsGifts(l){for(const n of l)for(const k in n.gift||{}){S.inv[k]=(S.inv[k]||0)+n.gift[k];toast(`Silas put a ${ITEMS[k].n} in your Pack.`,1)}}
/* all: a replay from Settings, with every scroll so far. Otherwise only what this save has missed. */
function newsScene(done,all){const l=all?NEWS:newsDue();
  playScenes([[[['Silas',l[0].hi]],newsSilas],[[['','']],()=>newsScroll(l)]],{label:'News from Silas',cues:['silas','silas'],done:all?undefined:()=>{newsGifts(l);newsSeen();save();if(done)done()}})}
