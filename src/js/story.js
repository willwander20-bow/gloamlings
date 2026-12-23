/* ============ the main story ============ */
/* The gate key is in eleven pieces, one per Warden (region boss). Pieces are never stored: a beaten boss
   (S.cleared) is a piece, so old wins count. Each piece is also a constellation, and together they draw the key.
   The two hounds (the legendaries) follow the key:
   - the first Wander in a hound's home region is always that hound, and it bolts before anyone can move;
   - after that it turns up at the usual odds, but it can't be coaxed;
   - once you hold HOUND[id].piece pieces, your next Wander anywhere is its challenge, and it can be coaxed. Lose or
     flee and it comes back the next day. Win, and it can be coaxed whenever you meet it again, at the usual odds.
   S.hounds[id]={met,open,day}: met it at home, beat its challenge, the last day it challenged you. Filled in lazily. */
const HOUND={jaxen:{home:'ridge',piece:6},ashmere:{home:'reed',piece:9}};
const HOUND_LINE={
 ashmere:{bolt:'Ashmere looks at you for one long second. Then there is only grass, moving.',after:'"It ran. From you. I am writing that down, and then I am sitting down."',
  duel:'Silas has taken his hat off. "The other one would like a word. I would not keep it waiting."'},
 jaxen:{bolt:'Jaxen takes one step toward you, thinks better of it, and is gone before the thunder.',after:'"I know that one. It knows me. We will not be discussing it."',
  duel:'Silas straightens up. "My employer would like a word. With creatures. I am sorry, this is rather sudden."'}};
const keyRegions=()=>REGIONS.filter(r=>r.sc);
const keyCount=()=>keyRegions().filter(r=>S.cleared[r.id]).length;
const hound=id=>{S.hounds=S.hounds||{};return S.hounds[id]=S.hounds[id]||{}};
const houndReady=id=>!!(HOUND[id]&&(hound(id).open||keyCount()>=HOUND[id].piece));
/* The fight the story puts in the way of a Wander in region z, or null. left: hounds not in the Den (legendsLeft). */
function storyWild(z,left){
  for(const id of Object.keys(HOUND)){const h=hound(id);if(left.includes(id)&&!h.open&&houndReady(id)&&h.day!==todayKey())return {hound:'duel',foes:[{sp:id,lv:legendLv(keyRegions()[HOUND[id].piece-1])}]}}
  const id=left.find(k=>HOUND[k]&&HOUND[k].home===z.id&&!hound(k).met);
  return id?{hound:'bolt',foes:[{sp:id,lv:legendLv(z)}]}:null}
/* hounds that can turn up by chance: met at home, or already past their challenge */
const houndLoose=id=>!HOUND[id]||!!hound(id).met||houndReady(id);
const houndCoax=id=>!SP[id].legend||houndReady(id);

/* ---- battle hooks (js/battle.js) ---- */
/* the challenge counts as today's the moment it starts, however it ends */
function houndStart(){if(B.hound==='duel'){const h=hound(B.foes[0].sp);h.met=h.met||Date.now();h.day=todayKey()}}
async function houndBolt(){const id=foe().sp,z=B.zone,L=HOUND_LINE[id];idleMenu();await say(L.bolt,1900);
  if(!B)return;SFX.miss();$('#ffoe').classList.add('bolt');await beat(700);if(!B)return;
  B.over=true;hound(id).met=Date.now();stakesEnd();save();
  resultScreen({z,title:'Gone',cast:[draw('silas','ok')],body:`<p>${esc(L.after)}</p>`,foot:'<button class="btn" id="bdone">Back to the fen</button><button class="btn pri" id="bagain">Wander on</button>'});
  $('#bdone').onclick=endBattle;$('#bagain').onclick=()=>{endBattle();startWild(ZONES.indexOf(z))}}
/* a hound beaten once its challenge is open: from here on it can be coaxed. Returns a line for the result screen, or ''. */
function houndWon(id){if(!HOUND[id]||!houndReady(id)||hound(id).open)return '';hound(id).open=Date.now();
  return `${SP[id].n} gets up, bows, and walks off. If you meet it again, something stronger than a Coax Charm might win it over.`}

/* ---- the star chart ---- */
/* lit(regionIdBySchool) pieces are solid with bright corners; the rest are only faint stars. fresh: the piece to bring in last. */
function keyChart(fresh){const by={};keyRegions().forEach(r=>by[r.sc]=r);
  return keyPieces().map((p,i)=>{const k=SC_ORDER[i],r=by[k],on=!!(r&&S.cleared[r.id]),nw=on&&fresh===r.id;
    const st=p.s.map(([x,y],j)=>`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${on?2.6+j%2:1.5}" fill="#fff" opacity="${on?1:.45}"/>`).join('');
    if(!on)return `<path d="${p.d}" fill="none" stroke="#9fb6dd" stroke-width="1" stroke-dasharray="2 5" opacity=".45"/>${st}`;
    return `${inGlow(p.x,p.y,46,SC[k].c,.55,nw?'w':'')}<g class="${nw?'u':''}" style="--d:.7s"><path d="${p.d}" fill="${SC[k].c}" stroke="#ffe2a0" stroke-width="2.2" stroke-linejoin="round"/>${st}${inBdg(k,+p.x.toFixed(1),+p.y.toFixed(1),11)}</g>`}).join('')}
/* The card under the map, and the sheet it opens */
function keyCard(){const n=keyCount();
  return `<button class="item kcard" data-key><svg viewBox="70 60 220 370" aria-hidden="true">${keyChart()}</svg><span class="grow"><div class="nm">The gate key</div><div class="ds">${n?`${n} of 11 pieces`:'In eleven pieces. A Warden holds each one.'}</div></span></button>`}
function openKey(){const n=keyCount(),nx=keyRegions().find(r=>!S.cleared[r.id]);
  const el=openSheet(`<h3>The gate key</h3><div class="kchart${starsGone()?' out':''}"><svg viewBox="60 50 240 385" role="img" aria-label="Star chart of the key, ${n} of 11 pieces lit">${starsGone()?'':inStars(70,77,460)}${keyChart()}</svg></div>
   <p style="margin:10px 0 4px"><b>${n} of 11 pieces.</b> ${nx?`${esc(bossName(nx))} has the next one, in ${esc(nx.n)}.`:'That is all of them.'}</p>
   <p class="muted" style="margin:0">${nx?'Every piece you win puts its stars back in the sky.':starsGone()?'It has been turned once. Its stars came down with all the others.':'"Give me a moment before we go up there," says Silas. He has been having a moment for a while.'}</p>${nx?'':'<div class="foot"><button class="btn grow" data-closing>Watch the gate open again</button></div>'}`);
  el.addEventListener('click',e=>{if(e.target.closest('[data-close]'))el.close();else if(e.target.closest('[data-closing]'))closingScene(1)})}

/* ---- scenes with the Wardens and sub-bosses (words in data/story-scenes.js) ---- */
/* the region behind, and the character's portrait in front unless the scene hasn't shown them yet */
function bossArt(z,c,hide){const w=portrait(c).replace('<svg ','<svg x="85" y="86" width="190" height="228" '),col=shade(SC[z.sc].c,.45);
  return {cue:'gate',push:hide?1.6:.7,sky:{star:.3,neb:.2},smoke:{amt:.13,up:1,c:shade(SC[z.sc].c,-.35),rim:col},dust:[hide?18:26,{c:[col,'#ffffff'],up:9,blink:1}],
   html:stL(scenery(z.id,{bare:1}).replace('<svg ','<svg x="-150" y="-100" width="660" height="792" ')+`<rect x="-300" y="-300" width="960" height="1600" fill="#050914" opacity="${hide?.12:.35}"/>`,.7)
    +(hide?'':`<div class="in-rise" style="position:absolute;inset:0">${stL(`${inGlow(180,205,210,col,.5)}<rect x="79" y="80" width="202" height="240" rx="22" fill="#ffe2a0"/><svg x="85" y="86" width="190" height="228"><rect width="190" height="228" rx="17" fill="#10203a"/></svg><g class="id-breathe">${w}</g>`,1.5)}</div>`)}}
const sceneLines=(scr,c)=>scr.map(([w,x])=>[w==='W'?c.n:w,x]);
const meetList=(z,c)=>{const sc=MEET_SCENE[c.n]||[];return sc.map((t,i)=>[sceneLines(t,c),()=>bossArt(z,c,sc.length>1&&!i)])};
/* First challenge only. S.bossMet[name] is set once the scene has played; go() opens the challenge screen. Returns true when a scene plays. */
function meetScene(z,k,go){const c=bossChar(z,k),sc=MEET_SCENE[c.n];S.bossMet=S.bossMet||{};if(!sc||S.bossMet[c.n]||bossBeaten(z,k))return false;
  playScenes(meetList(z,c),{label:c.n,done:()=>{S.bossMet[c.n]=Date.now();save();go()}});return true}
/* Between a Warden's defeat and the result screen: they give up their piece, and it lights on the chart. */
function keyList(z){const c=bossChar(z,-1),sc=KEY_SCENE[z.id]||[[['',`${c.n} holds out a piece of the gate key.`]],[['',`${keyCount()} of eleven.`]]];
  const i=SC_ORDER.indexOf(z.sc),p=keyPieces()[i],chart=()=>({cue:'hounds',push:.4,sky:{top:'#050b1e',mid:'#0f2342',bot:'#16305a',neb:.8,band:.4,lx:p.x,ly:p.y,li:.1,lc:shade(SC[z.sc].c,.4)},dust:[16,{c:['#cfe6ff','#ffe2a0'],up:4,blink:1}],html:stL(keyChart(z.id),1),
    run(st,at){const c=shade(SC[z.sc].c,.45);at(250,()=>st.star(400,-160,p.x,p.y,{c,d:.85,r:5,len:.3,land(){st.ring(p.x,p.y,c,90,{flat:1});st.burst(p.x,p.y,c,30,150,{g:30});st.glide({li:.6},.4);SFX.star()}}))}});
  return sc.map((t,j)=>[sceneLines(t,c),j<sc.length-1?()=>bossArt(z,c):chart])}
function keyScene(z){return new Promise(done=>playScenes(keyList(z),{done,label:'A piece of the gate key'}))}
