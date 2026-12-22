/* ============ chrome ============ */
const ICON={
 home:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/></svg>',
 den:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="9" r="3.5"/><circle cx="16.5" cy="10.5" r="2.7"/><path d="M2.5 20c.6-3.6 3-5.5 5.5-5.5s4.9 1.9 5.5 5.5"/><path d="M14 16c.8-.8 1.7-1.2 2.7-1.2 2 0 3.8 1.5 4.3 4.2"/></svg>',
 trials:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 3.5l6 6-9.8 9.8H4.7v-6z"/><path d="M12 6l6 6"/><path d="M3 21l3-3"/></svg>',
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
const TABS=[['home','Home'],['den','Den'],['trials','Trials'],['shop','Shop'],['guide','Guide']];
let view='home';
function refreshHeader(){$('#glints').textContent=S.glints;$('#packBtn').innerHTML=ICON.pack+'Pack';$('#sndBtn').innerHTML=S.sound?ICON.snd:ICON.sndoff;$('#sndBtn').setAttribute('aria-pressed',S.sound);$('#musBtn').innerHTML=ICON.mus;$('#musBtn').style.opacity=S.music&&S.sound?1:.45;$('#musBtn').setAttribute('aria-pressed',!!S.music)}
function buildTabs(){$('#tabs .in').innerHTML=TABS.map(([k,l])=>`<button data-tab="${k}" ${k===view?'aria-current="page"':''}>${ICON[k==='trials'?'trials':k]}${l}</button>`).join('')}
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
function route(v){view=v;buildTabs();refreshHeader();const m=$('#view');m.innerHTML='';({home:renderHome,den:renderDen,trials:renderTrials,shop:renderShop,guide:renderGuide})[v](m)}
function openSheet(html,onClose){const el=document.createElement('div');el.className='sheet';el.innerHTML=`<div class="box" role="dialog" aria-modal="true">${html}</div>`;el.addEventListener('click',e=>{if(e.target===el)close()});function close(){el.remove();onClose&&onClose()}$('#layer').appendChild(el);el.close=close;return el}
function dayPhase(){const h=new Date().getHours();return h>=5&&h<8?'dawn':h>=8&&h<17?'day':h>=17&&h<20?'dusk':'night'}
const SKY={dawn:['#8aa6d6','#f6c7a6','#6aa070','#487c55'],day:['#8ecfe6','#e1f4ec','#5b9a6f','#3f7a55'],dusk:['#4a3f7a','#f0996e','#47705a','#2f5242'],night:['#0f1633','#2b3b6e','#2f5a4a','#1b3a31']};
function applySky(el){const ph=dayPhase(),s=SKY[ph];el.classList.remove('dawn','day','dusk','night');el.classList.add(ph);el.style.setProperty('--sky1',s[0]);el.style.setProperty('--sky2',s[1]);el.style.setProperty('--ground',s[2]);el.style.setProperty('--ground2',s[3])}
const REEDS='<svg class="reeds" viewBox="0 0 400 180" preserveAspectRatio="none" aria-hidden="true"><g fill="#1f4a3a" opacity=".55"><path d="M20,180 Q22,90 14,50 Q28,100 26,180Z"/><path d="M40,180 Q46,110 44,70 Q54,120 50,180Z"/><path d="M360,180 Q356,80 366,40 Q372,100 368,180Z"/><path d="M380,180 Q382,120 392,90 Q394,130 390,180Z"/><path d="M340,180 Q338,130 332,100 Q348,140 346,180Z"/><ellipse cx="14" cy="50" rx="5" ry="16"/><ellipse cx="366" cy="40" rx="5" ry="16"/></g></svg>';

