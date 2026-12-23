/* ============ promo codes (Settings) ============ */
/* The codes live in codes.json, next to index.html on the live site and fetched when one is entered, so a new code needs no
   new version of the game. The repo is public, so the file holds no readable code or gift: each entry's name is a hash of its
   code, and the gift inside is locked with a key made from the same code. Entries are made with tools/codes.js.
   A gift: {g: glints, inv: {item: count}, until: 'YYYY-MM-DD' (last day it works), note: a line shown with it}.
   To give something new later, add it here: an older copy of the game meeting a gift it doesn't know asks for an update.
   S.codes[id] marks a code used, once per save. There is no server, so a code can't be limited to one person. */
const PROMO_ROUNDS=200000,PROMO_SALT='gloamlings-promo';
const promoNorm=t=>String(t||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
/* a code -> {id: its name in codes.json, key: what opens its gift}. Slow on purpose, so guessing codes in bulk is too. */
async function promoKey(code){const sub=crypto.subtle,raw=await sub.importKey('raw',new TextEncoder().encode(promoNorm(code)),'PBKDF2',false,['deriveBits']),
  b=new Uint8Array(await sub.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:new TextEncoder().encode(PROMO_SALT),iterations:PROMO_ROUNDS},raw,384));
  return {id:[...b.slice(0,16)].map(x=>x.toString(16).padStart(2,'0')).join(''),key:await sub.importKey('raw',b.slice(16),'AES-GCM',false,['encrypt','decrypt'])}}
/* an entry is base64 of a 12-byte IV and the locked gift */
async function promoOpen(key,entry){const b=Uint8Array.from(atob(entry),c=>c.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},key,b.slice(12))))}
/* true when this version of the game knows everything in the gift */
const promoKnown=r=>Object.keys(r).every(k=>['g','inv','until','note'].includes(k))&&Object.keys(r.inv||{}).every(k=>goods(k));
const promoOver=r=>{if(!r.until)return false;const [y,m,d]=r.until.split('-').map(Number);return new Date()>=new Date(y,m-1,d+1)};
/* Gives the gift. Gifts always fit, even in a full Pack. */
function promoGive(id,r){S.codes=S.codes||{};if(S.codes[id])return false;S.codes[id]=Date.now();
  S.glints+=r.g||0;for(const k in r.inv||{})S.inv[k]=(S.inv[k]||0)+r.inv[k];
  save();return true}
const promoRows=r=>[...(r.g?[['',r.g+' glint'+(r.g===1?'':'s'),'']]:[]),...Object.keys(r.inv||{}).map(k=>[goods(k).i,goods(k).n+' ×'+r.inv[k],'In your Pack'])];
/* what went wrong, in words, or {id, r} */
async function promoLook(code){if(!promoNorm(code))return {err:'Type a code first.'};
  let list;try{const res=await fetch('codes.json',{cache:'no-cache'});if(!res.ok)throw 0;list=(await res.json()).codes;if(!list||!crypto.subtle)throw 0}
  catch(e){return {err:'Codes need an internet connection. Check yours, then try again.'}}
  try{const {id,key}=await promoKey(code);
    if(S.codes&&S.codes[id])return {err:'You have already used that code on this save.'};
    if(!Object.hasOwn(list,id))return {err:'That code did not work. Check the spelling. A brand new code can take a few minutes to start working.'};
    const r=await promoOpen(key,list[id]);
    if(promoOver(r))return {err:'That code has run out.'};
    if(!promoKnown(r))return {err:'That code is for a newer version of the game. Close and reopen the game to update it, then try again.'};
    return {id,r}}
  catch(e){return {err:'Something went wrong with that code. Nothing was used up, so you can try again.'}}}
function promoSheet(){
  const el=openSheet(`<h3>Promo code</h3><p class="muted">Each code works once on a save.</p><input class="txt" id="pcIn" maxlength="40" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" enterkeyhint="done" aria-label="Promo code"><p class="cmsg err" role="alert"></p><div class="foot"><button class="btn pri" id="pcGo">Use code</button></div>`);
  const inp=$('#pcIn',el),er=$('.cmsg',el),b=$('#pcGo',el);let busy=false;
  inp.oninput=()=>{er.textContent=''};inp.focus();
  const go=async()=>{if(busy)return;busy=true;er.textContent='';b.disabled=true;b.textContent='Checking';
    const p=await promoLook(inp.value);busy=false;if(!el.isConnected)return;/* closed while it was checking: nothing is used */
    b.disabled=false;b.textContent='Use code';
    if(p.err){er.textContent=p.err;return}
    if(!promoGive(p.id,p.r))return;
    SFX.win();el.close();refreshHeader();route(view);
    openSheetSimple(`<h3>It worked</h3><p>${esc(p.r.note||'Silas says it was on the step when he got there. He is not taking questions.')}</p><div class="list">${promoRows(p.r).map(([i,n,d])=>`<div class="item">${i?`<span class="ic">${i}</span>`:''}<span class="grow"><div class="nm">${esc(n)}</div>${d?`<div class="ds">${d}</div>`:''}</span></div>`).join('')}</div><div class="foot"><button class="btn pri" data-close>Take it</button></div>`);
    checkMedals()};
  b.onclick=go;inp.onkeydown=e=>{if(e.key==='Enter')go()}}
