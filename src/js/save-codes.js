/* ---- move a save between devices (no backend): copy a code, paste it elsewhere ---- */
const BAD_CODE='That code is not a usable Gloamlings save.';
const SAVE_TAG='GLOAM1:';  // code format marker, not the save version; codes hold any save from v1 up to SAVE_V
function saveCode(){return SAVE_TAG+btoa(unescape(encodeURIComponent(JSON.stringify(S))))}
function parseSaveCode(txt){
  txt=String(txt||'').replace(/\s+/g,'');
  if(!txt)return {err:'Paste a save code first.'};
  if(!txt.startsWith(SAVE_TAG))return {err:'That is not a Gloamlings save code.'};
  /* most of a save goes on screen as it is, so nothing in it may look like HTML; names and Silas's note are free text, shown escaped */
  let r,html=false;const safe=(k,v)=>{if(/[<>"]/.test(k)||typeof v==='string'&&k!=='name'&&k!=='silasNote'&&/[<>"]/.test(v))html=true;return v};
  try{r=JSON.parse(decodeURIComponent(escape(atob(txt.slice(SAVE_TAG.length)))),safe)}catch(e){return {err:'That code is damaged or incomplete. Copy it again in full.'}}
  if(!r||typeof r!=='object'||!(Number.isInteger(r.v)&&r.v>=1&&r.v<=SAVE_V)||!Array.isArray(r.crea)||!r.crea.length||!r.onboard||typeof r.glints!=='number'||!r.inv||!r.seen||!r.owned)return {err:BAD_CODE};
  if(html||Object.values(r.inv).some(n=>!Number.isFinite(n)))return {err:BAD_CODE};
  /* every creature must be a known species with a numeric level, and the Den holds 120 at most (ROOM in data/shops.js) */
  if(r.crea.length>120||r.crea.some(c=>!c||typeof c!=='object'||!SP[c.sp]||!Number.isFinite(+c.lv)))return {err:BAD_CODE};
  try{return {save:migrate(r)}}catch(e){return {err:BAD_CODE}}}
function exportSave(){
  save();const code=saveCode();
  const el=openSheet(`<h3>Export save</h3><p class="muted" style="font-size:13px">Copy this code, then use Import save on your other device. It holds everything: creatures, items, medals.</p><textarea id="codeOut" readonly rows="5" style="width:100%;font:12px monospace;border-radius:10px;border:1px solid var(--line);background:var(--panel);color:inherit;padding:8px">${code}</textarea><div class="row" style="justify-content:center;gap:8px;margin-top:10px"><button class="btn pri" id="cpy">Copy code</button><button class="btn" data-close>Close</button></div>`);
  const ta=el.querySelector('#codeOut');
  el.addEventListener('click',e=>{if(e.target.closest('[data-close]'))el.close();if(e.target.closest('#cpy')){ta.select();let ok=false;try{ok=document.execCommand('copy')}catch(x){}try{if(navigator.clipboard){navigator.clipboard.writeText(code);ok=true}}catch(x){}toast(ok?'Copied.':'Select the code and copy it.')}})}
function importSave(){
  const el=openSheet(`<h3>Import save</h3><p class="muted" style="font-size:13px">Paste a save code. <b>This replaces the save on this device.</b></p><textarea id="codeIn" rows="5" placeholder="GLOAM1:..." style="width:100%;font:12px monospace;border-radius:10px;border:1px solid var(--line);background:var(--panel);color:inherit;padding:8px"></textarea><p id="codeErr" role="alert" style="color:var(--bad,#d66);font-size:13px;min-height:1em;margin:6px 0 0"></p><div class="row" style="justify-content:center;gap:8px;margin-top:6px"><button class="btn pri" id="doImp">Replace my save</button><button class="btn" data-close>Cancel</button></div>`);
  const ta=el.querySelector('#codeIn'),er=el.querySelector('#codeErr'),go=el.querySelector('#doImp');let armed=false;
  ta.addEventListener('input',()=>{armed=false;er.textContent='';go.textContent='Replace my save'});
  el.addEventListener('click',e=>{
    if(e.target.closest('[data-close]'))el.close();
    if(e.target.closest('#doImp')){const p=parseSaveCode(ta.value);if(p.err){er.textContent=p.err;armed=false;go.textContent='Replace my save';return}
      if(!armed){armed=true;go.textContent='Tap again to replace';er.textContent='Found '+p.save.crea.length+' Gloamling'+(p.save.crea.length===1?'':'s')+' and '+p.save.glints+' glints. Your current save will be lost.';return}
      try{if(S&&S.onboard)localStorage.setItem(KEY+'.bak',JSON.stringify(S))}catch(x){}/* the save being replaced, in case the code was a mistake */
      S=Object.assign(fresh(),p.save);SAVE_LOCKED=false;S.saved=Date.now();catchUp();save();el.close();route('home');toast('Save imported.')}})}
function openSheetSimple(h){const el=openSheet(h);el.addEventListener('click',e=>{if(e.target.closest('[data-close]'))el.close()})}

