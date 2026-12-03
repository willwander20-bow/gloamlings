/* ============ state ============ */
const KEY='gloamlings.v1';  // storage key stays put; the save's own version is S.v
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
function fresh(){return {v:SAVE_V,glints:30,inv:{berry:4,bun:1,charm:2},crea:[],active:null,party:[],seen:{},owned:{},cleared:{},stats:{wins:0,hatched:0,evolves:0,plays:0,fed:0},day:'',streak:null,errand:null,eggs:[],bed:false,last:Date.now(),sound:true,music:false,onboard:false,medals:{},saved:0,silasNote:'',play:{hi:{},gl:0,glDay:'',loved:{}}}}
function loadLocal(){try{const j=localStorage.getItem(KEY);return j?migrate(JSON.parse(j)):null}catch(e){return null}}
function save(){S.saved=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
window.addEventListener('pagehide',()=>{if(S){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(S&&S.onboard)save()}else if(S&&S.onboard){catchUp();dailyBasket();paintHome();refreshHeader()}});

