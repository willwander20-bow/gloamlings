/* ============ state ============ */
const KEY='gloamlings.v1';  // storage key stays put; the save's own version is S.v
const BAK=KEY+'.pre2';  // raw copy of the save as it was before the first migration to a newer version
const SAVE_V=5;
/* v1: level cap 30. v2: level cap 155 (levels carry over unchanged). v3: learned moves and an equipped four. v4: play state (per-game high scores, daily glint cap, favourites found). v5: 2.0 regions (Wave B step: cleared flags normalised; the food rework adds its snack conversion here). A save from a newer game is left as it is. */
function migrate(s){if(!s||typeof s!=='object')return s;const v=s.v||1;if(v>SAVE_V)return s;
  if(v<2){for(const c of s.crea||[]){c.lv=clamp(Math.floor(+c.lv||1),1,MAX_LV);c.xp=Math.max(0,+c.xp||0)}}
  if(v<3){for(const c of s.crea||[]){if(c&&SP[c.sp])ensureMoves(c)}}
  if(v<4){s.play=s.play||{hi:{},gl:0,glDay:'',loved:{}}}
  if(v<5){/* region ids reed, cinder, gloam, ridge are unchanged, so cleared flags carry over as they are; only the shape is checked */
    if(!s.cleared||typeof s.cleared!=='object')s.cleared={};for(const k in s.cleared)if(!s.cleared[k])delete s.cleared[k];
    /* food rework: old snack conversion is foodMigrate (js/food.js), run on every load just below: it only rewrites keys that are no longer foods, so a v5 save made before it shipped converts too */}
  /* evolution progress (no version bump: it only fills in creatures that lack it, so it composes with other steps) */
  for(const c of s.crea||[])if(c&&SP[c.sp])evT(c);
  foodMigrate(s);/* food rework: old snacks and favourites (js/food.js), same no-bump pattern */
  s.v=SAVE_V;return s}
let S=null;
function fresh(){return {v:SAVE_V,glints:50,inv:{berry:4,bun:1,charm:3,dab:3},crea:[],active:null,party:[],seen:{},owned:{},cleared:{},stats:{wins:0,hatched:0,evolves:0,plays:0,fed:0},day:'',streak:null,errand:null,eggs:[],nest:null,bed:false,last:Date.now(),sound:true,music:true,score:1,onboard:false,medals:{},saved:0,silasNote:'',play:{hi:{},gl:0,glDay:'',loved:{}}}}
/* A stored save that cannot be read or migrated is left alone: SAVE_LOCKED stops every write until the page is reloaded or a save is imported. */
let SAVE_LOCKED=false,lastSaveWarn=0;
function loadLocal(){let j=null;
  try{j=localStorage.getItem(KEY)}catch(e){return null}
  if(!j)return null;
  try{const raw=JSON.parse(j);
    if(raw&&(raw.v||1)<SAVE_V){try{if(!localStorage.getItem(BAK))localStorage.setItem(BAK,j)}catch(e){}}/* the way back: 1.x code cannot read a v5 save */
    return migrate(raw)}
  catch(e){SAVE_LOCKED=true;return null}}
/* One open copy of the game owns the save: the one opened last (it writes its id to TAB when it loads). An older copy left
   open, say a browser tab behind the home-screen app, would write its old state over the newer save, so it stops
   saving and offers to take over, which reloads it from the stored save. */
const TAB=KEY+'.tab',TAB_ID=uid();
function claimSave(){try{localStorage.setItem(TAB,TAB_ID)}catch(e){}}
function ownSave(){if(SAVE_LOCKED)return false;let t=null;try{t=localStorage.getItem(TAB)}catch(e){}
  if(!t||t===TAB_ID)return true;
  SAVE_LOCKED=true;const el=document.createElement('div');el.className='ov';el.style.zIndex=100;
  el.innerHTML='<div class="in center"><h3>Gloamlings is open somewhere else</h3><p class="muted" style="margin:0">Only one copy can save at a time, so this one has stopped. Nothing is lost: playing here picks up the latest save.</p><button class="btn pri">Play here</button></div>';
  el.querySelector('button').onclick=()=>location.reload();document.body.appendChild(el);return false}
/* The one place the save is written. Warns (at most once a minute) when storage is full or blocked. */
function put(){if(!S||!ownSave())return;
  try{localStorage.setItem(KEY,JSON.stringify(S))}
  catch(e){const t=Date.now();if(t-lastSaveWarn>6e4){lastSaveWarn=t;if(typeof toast==='function')toast('Could not save. Export your save from Settings so you do not lose progress.',1)}}}
function save(){if(!S)return;S.saved=Date.now();put()}
window.addEventListener('pagehide',put);
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(S&&S.onboard)save()}else if(S&&S.onboard&&ownSave()){catchUp();dailyBasket();paintHome();refreshHeader()}});

