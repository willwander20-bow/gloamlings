/* ---- move a save between devices (no backend): copy a code, paste it elsewhere ---- */
const BAD_CODE='That code does not hold a save this game can use. Export it again on the other device.';
const SAVE_TAG='GLOAM1:';  // code format marker, not the save version; codes hold any save from v1 up to SAVE_V
function saveCode(){return SAVE_TAG+btoa(unescape(encodeURIComponent(JSON.stringify(S))))}
function parseSaveCode(txt){
  txt=String(txt||'').replace(/\s+/g,'');
  if(!txt)return {err:'Paste a save code first.'};
  if(!txt.startsWith(SAVE_TAG))return {err:'That is not a Gloamlings save code. They start with GLOAM1.'};
  /* most of a save goes on screen as it is, so nothing in it may look like HTML; names and Silas's note are free text, shown escaped */
  let r,html=false;const safe=(k,v)=>{if(/[<>"]/.test(k)||typeof v==='string'&&k!=='name'&&k!=='silasNote'&&/[<>"]/.test(v))html=true;return v};
  try{r=JSON.parse(decodeURIComponent(escape(atob(txt.slice(SAVE_TAG.length)))),safe)}catch(e){return {err:'That code is damaged or incomplete. Copy it again in full.'}}
  if(r&&r.v>SAVE_V)return {err:'That save is from a newer version of the game. Close and reopen the game here to update it, then try again.'};
  if(!r||typeof r!=='object'||!(Number.isInteger(r.v)&&r.v>=1&&r.v<=SAVE_V)||!Array.isArray(r.crea)||!r.crea.length||!r.onboard||typeof r.glints!=='number'||!r.inv||!r.seen||!r.owned)return {err:BAD_CODE};
  if(html||Object.values(r.inv).some(n=>!Number.isFinite(n)))return {err:BAD_CODE};
  /* every creature must be a known species with a numeric level, and the Den holds 120 at most (ROOM in data/shops.js) */
  if(r.crea.length>120||r.crea.some(c=>!c||typeof c!=='object'||!SP[c.sp]||!Number.isFinite(+c.lv)))return {err:BAD_CODE};
  try{return {save:migrate(r)}}catch(e){return {err:BAD_CODE}}}
/* true only when the code really is on the clipboard: someone may be about to erase the save it came from */
async function copyCode(code,ta){try{await navigator.clipboard.writeText(code);return true}catch(x){}
  try{ta.focus();ta.select();return document.execCommand('copy')}catch(x){return false}}
function exportSave(){
  save();const code=saveCode();
  const el=openSheet(`<h3>Export save</h3><p class="muted">Copy this code and keep it somewhere safe, or paste it into Import save on another device. It holds everything: creatures, items, medals.</p><textarea class="code" id="codeOut" readonly rows="5" aria-label="Your save code">${code}</textarea><p class="cmsg" role="status"></p><div class="foot"><button class="btn pri" id="cpy">Copy code</button></div>`);
  const ta=$('#codeOut',el),b=$('#cpy',el),m=$('.cmsg',el);
  b.onclick=async()=>{b.disabled=true;const ok=await copyCode(code,ta);b.disabled=false;
    b.textContent=ok?'Copied':'Copy code';m.classList.toggle('err',!ok);m.textContent=ok?'Paste it somewhere you will find it again.':'Your browser blocked the copy. Hold the code above, choose Select all, then Copy.';
    if(ok)setTimeout(()=>{b.textContent='Copy code'},2500)}}
/* paste a code, then see what it holds next to what it replaces. Also reached from the egg choice, where there is nothing to replace. */
function importSave(){const has=!!(S&&S.onboard);
  const el=openSheet(`<h3>Import save</h3><p class="muted">Paste the code from Export save on your other device.${has?' You will see what is in it before anything is replaced.':''}</p><textarea class="code" id="codeIn" rows="5" placeholder="GLOAM1:..." aria-label="Save code"></textarea><p class="cmsg err" role="alert"></p><div class="foot"><button class="btn pri" id="doImp">Check code</button></div>`);
  const ta=$('#codeIn',el),er=$('.cmsg',el);
  ta.addEventListener('input',()=>{er.textContent=''});
  $('#doImp',el).onclick=()=>{const p=parseSaveCode(ta.value);if(p.err){er.textContent=p.err;return}
    const t0=Date.now(),ok=openSheet(`<h3>${has?'Replace your save?':'Load this save?'}</h3><p>The code holds <b>${saveSum(p.save)}</b>.</p>${has?`<p>This device has <b>${saveSum(S)}</b>. That save will be lost.</p>`:''}<div class="foot"><button class="btn" data-no>Go back</button><button class="btn ${has?'bad':'pri'}" data-yes>${has?'Replace my save':'Load save'}</button></div>`);
    ok.addEventListener('click',e=>{if(e.target.closest('[data-no]'))ok.close();if(e.target.closest('[data-yes]')&&Date.now()-t0>600){ok.close();el.close();useSave(p.save)}})}}
function useSave(s){const was=S&&S.onboard;
  try{if(was)localStorage.setItem(KEY+'.bak',JSON.stringify(S))}catch(x){}/* the save being replaced, in case the code was a mistake */
  S=Object.assign(fresh(),s);SAVE_LOCKED=false;S.saved=Date.now();catchUp();save();
  document.querySelectorAll('#layer>*').forEach(x=>x.remove());/* Settings, or the egg choice */
  if(was)route('home');else start();toast('Save imported.');if(newsDue().length)newsScene()}
function openSheetSimple(h){const el=openSheet(h);el.addEventListener('click',e=>{if(e.target.closest('[data-close]'))el.close()})}

