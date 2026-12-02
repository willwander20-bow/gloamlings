/* ============ state ============ */
const KEY='gloamlings.v1';
let S=null;
function fresh(){return {v:1,glints:30,inv:{berry:4,bun:1,charm:2},crea:[],active:null,party:[],seen:{},owned:{},cleared:{},stats:{wins:0,hatched:0,evolves:0,plays:0,fed:0},day:'',streak:null,errand:null,eggs:[],bed:false,last:Date.now(),sound:true,music:false,onboard:false,medals:{},saved:0,silasNote:''}}
function loadLocal(){try{const j=localStorage.getItem(KEY);return j?JSON.parse(j):null}catch(e){return null}}
function save(){S.saved=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
window.addEventListener('pagehide',()=>{if(S){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(S&&S.onboard)save()}else if(S&&S.onboard){catchUp();dailyBasket();paintHome();refreshHeader()}});

