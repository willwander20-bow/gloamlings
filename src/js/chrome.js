/* ============ chrome ============ */
const ICON={
 scroll:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16M4 20h16M6 4v16M18 4v16M9.5 9h5M9.5 13h5"/></svg>',
 x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
 chev:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
 out:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V4M8 8l4-4 4 4"/><path d="M5 13v7h14v-7"/></svg>',
 into:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M8 11l4 4 4-4"/><path d="M5 13v7h14v-7"/></svg>',
 gift:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h16v4H4zM6 12v8h12v-8M12 8v12"/><path d="M12 8C9 8 7 7 7 5.500S10 3 12 8c2-5 5-4 5-2.500S15 8 12 8z"/></svg>',
 again:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 1 0 2.500-5.800"/><path d="M4 4v5h5"/></svg>',
 edit:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/></svg>',
 swap:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h14l-4-4M20 16H6l4 4"/></svg>',
 flee:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h5v16h-5"/><path d="M15 12H4l4-4M4 12l4 4"/></svg>',
 coax:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20s-7-4.300-7-9.500A3.900 3.900 0 0 1 12 8a3.900 3.900 0 0 1 7 2.500C19 15.700 12 20 12 20z"/></svg>',
 heal:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4h6v5h5v6h-5v5H9v-5H4V9h5z"/></svg>',
 joy:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8 14c1 1.700 2.400 2.500 4 2.500s3-.8 4-2.500M9 9.500v.1M15 9.500v.1"/></svg>',
 zap:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 3 5 14h6l-1 7 8-11h-6z"/></svg>',
 home:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/></svg>',
 den:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 20v-6a9 9 0 0 1 18 0v6z"/><path d="M8.500 20v-4a3.500 3.500 0 0 1 7 0v4"/></svg>',
 trials:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20z"/><path d="M9 4v13.500M15 6.500V20"/></svg>',
 shop:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h16l-1.3 11.2a2 2 0 0 1-2 1.8H7.3a2 2 0 0 1-2-1.8z"/><path d="M8.5 8a3.5 3.5 0 0 1 7 0"/></svg>',
 guide:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5C4 4.7 4.7 4 5.5 4H11v16H5.5C4.7 20 4 19.3 4 18.5z"/><path d="M20 5.5c0-.8-.7-1.5-1.5-1.5H13v16h5.5c.8 0 1.5-.7 1.5-1.5z"/></svg>',
 feed:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 7c-4-4-9 0-7 6 1.5 4.5 5 7 7 7s5.5-2.5 7-7c2-6-3-10-7-6z"/><path d="M12 7c0-2 1-3.5 3-4"/></svg>',
 play:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.2"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/></svg>',
 rest:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>',
 pack:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 11a7 7 0 0 1 14 0v8a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z"/><path d="M9.5 4.5V4a2.5 2.5 0 0 1 5 0v.5"/><path d="M8.5 21v-5.5h7V21M8.5 10.5h7"/></svg>',
 snd:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v5h3.5L12 19V5L7.5 9.5z"/><path d="M16 9a4 4 0 0 1 0 6"/></svg>',
 sndoff:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v5h3.5L12 19V5L7.5 9.5z"/><path d="M16 9l5 6M21 9l-5 6"/></svg>',
 mus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/></svg>'
};
const TABS=[['home','Home'],['den','Den'],['trials','Trials'],['shop','Shops'],['guide','Guide']];
let view='home';
function refreshHeader(){$('#glints').textContent=S.glints;$('#packBtn').innerHTML=ICON.pack+'Pack';$('#setBtn').innerHTML=GEAR}
/* a dot on Den when something there is waiting for you: an egg to hatch, or a creature ready to evolve */
const denDot=()=>S&&S.onboard&&((S.eggs||[]).some(e=>e.at<=Date.now())||S.crea.some(canEvolve)||tripNew());
/* and on Trials, when a point of interest has something for you (data/places.js) */
const placesDue=id=>(PLACES[id]||[]).some(p=>p.open()&&p.due());
const trialsDot=()=>S&&S.onboard&&Object.keys(PLACES).some(placesDue);
function buildTabs(){$('#tabs .in').innerHTML=TABS.map(([k,l])=>`<button data-tab="${k}" ${k===view?'aria-current="page"':''}><span class="ti">${ICON[k]}${k==='den'&&denDot()||k==='trials'&&trialsDot()?'<i class="dot" role="img" aria-label="Something is ready"></i>':''}</span>${l}</button>`).join('')}
/* Pop-ups come in two kinds. toast(msg) is small talk: no ✕, it fades by itself after a time that grows with
   its length (a tap still clears it early). toast(msg,1) matters: it has a ✕ and stays until tapped.
   What matters: anything about a fight, a favourite, disliked or poisonous food, medals and Gilded Charms,
   an egg ready to hatch, and save trouble. Everything else fades.
   At most TOAST_MAX show at once, newest at the bottom: small talk makes room first, and a ✕ pop-up that
   doesn't fit waits its turn, so none is lost unread. */
const TOAST_MAX=3,TOAST_FADE=400,toastWait=[];
const toastMs=msg=>clamp(2400+55*msg.length,3500,8000);
function toast(msg,keep){let box=$('#toasts');if(!box){box=document.createElement('div');box.id='toasts';box.setAttribute('role','status');box.setAttribute('aria-live','polite');document.body.appendChild(box);
    box.addEventListener('click',e=>{const t=e.target.closest('.toast');if(!t)return;t.remove();if(toastWait.length&&box.querySelectorAll('.keep').length<TOAST_MAX)toast(toastWait.shift(),1)})}
  if(keep){const kept=[...box.querySelectorAll('.keep')];if(toastWait.includes(msg)||kept.some(t=>t.firstElementChild.textContent===msg))return;/* already up, still unread */
    if(kept.length>=TOAST_MAX){toastWait.push(msg);return}}
  const t=document.createElement('button');t.type='button';t.className='toast'+(keep?' keep':'');t.innerHTML=`<span>${esc(msg)}</span>${keep?'<span class="tx" aria-hidden="true">✕</span>':''}`;
  if(keep)t.setAttribute('aria-label',msg+'. Tap to dismiss.');
  while(box.children.length>=TOAST_MAX){const old=box.querySelector('.toast:not(.keep)');if(!old)break;old.remove()}
  box.appendChild(t);
  if(!keep)setTimeout(()=>{t.classList.add('bye');setTimeout(()=>t.remove(),TOAST_FADE)},toastMs(msg))}
function route(v){view=v;buildTabs();refreshHeader();const m=$('#view');m.innerHTML='';window.scrollTo(0,0);({home:renderHome,den:renderDen,trials:renderTrials,shop:renderShop,guide:renderGuide})[v](m);fx(m,'viewin')}
/* Every sheet closes the same four ways: the ✕ (always in view), a tap outside, a swipe down on its top edge, and Back. */
function openSheet(html,onClose){const el=document.createElement('div');el.className='sheet';
  el.innerHTML=`<div class="box" role="dialog" aria-modal="true"><div class="grab" aria-hidden="true"></div><button class="sheetx" type="button" aria-label="Close">${ICON.x}</button>${html}</div>`;
  el.addEventListener('click',e=>{if(e.target===el||e.target.closest('.sheetx'))close()});
  function close(){el.remove();onClose&&onClose()}
  const box=el.firstElementChild,g=box.firstElementChild;let y0=null,dy=0;
  g.addEventListener('pointerdown',e=>{y0=e.clientY;dy=0;g.setPointerCapture(e.pointerId);box.style.transition='none'});
  g.addEventListener('pointermove',e=>{if(y0===null)return;dy=Math.max(0,e.clientY-y0);box.style.transform=`translateY(${dy}px)`});
  const drop=()=>{if(y0===null)return;y0=null;if(dy>90)close();else{box.style.transition='';box.style.transform=''}};
  g.addEventListener('pointerup',drop);g.addEventListener('pointercancel',drop);
  $('#layer').appendChild(el);el.close=close;return el}
/* The phone's Back button (and Escape) steps back inside the game instead of leaving it: close the top sheet, back out
   of a menu, or go Home. Mid-fight it never leaves the fight, since walking out of a boss fight counts as a loss.
   Only on Home with nothing open does Back leave. One spare history entry is kept, set again on the next tap. */
function goBack(){const top=$('#layer').lastElementChild;
  if(top){if(top.close)top.close();else{const b=top.querySelector('#bmenu:not(.idle) [data-back],[data-x]');if(b)b.click()}return true}
  if(view!=='home'&&S&&S.onboard){route('home');return true}return false}
let backSet=false;
function armBack(){if(backSet)return;try{history.pushState({g:1},'');backSet=true}catch(e){}}
if(typeof window!=='undefined'&&window.addEventListener){
  window.addEventListener('popstate',()=>{backSet=false;if(goBack())armBack()});
  window.addEventListener('click',armBack,true);
  window.addEventListener('keydown',e=>{if(e.key==='Escape')goBack()})}
function dayPhase(){const h=new Date().getHours();return h>=5&&h<8?'dawn':h>=8&&h<17?'day':h>=17&&h<20?'dusk':'night'}
const SKY={dawn:['#8aa6d6','#f6c7a6','#6aa070','#487c55'],day:['#8ecfe6','#e1f4ec','#5b9a6f','#3f7a55'],dusk:['#4a3f7a','#f0996e','#47705a','#2f5242'],night:['#0f1633','#2b3b6e','#2f5a4a','#1b3a31']};
