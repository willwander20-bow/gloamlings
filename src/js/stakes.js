/* ============ battle stakes: lasting HP, faint costs, wipes, items ============
   Numbers are in data/stakes.js. A creature keeps its HP between fights as a share of its max (c.hpf, 0 to 1),
   so a level-up or evolution never breaks it. c.worn is set when it faints and cleared once it is back to
   HEAL.ready; a Worn out creature sits out fights, like a sleeping one. */
function hpOf(c){if(typeof c.hpf!=='number'||!(c.hpf>=0))c.hpf=1;return c.hpf}
const wornOut=c=>!!c.worn;
const canFight=c=>!c.sleeping&&!wornOut(c);
/* bigger creatures rest back slower (HEAL.hp); 1 for anything at or below the reference HP */
function hpSize(c){const h=HEAL.hp;if(!h)return 1;return clamp(Math.pow(h.ref/stat(c.sp,c.lv,'hp',c.bred),h.pow),h.min,1)}
function hpRate(c){return (c.sleeping?(S.bed?HEAL.bed:HEAL.sleep):HEAL.awake)*hpSize(c)}
/* The Get-well Kettle. warmHours: what dt hours since the last tick (S.last) are worth in recovery, counting only the part the
   kettle was on for. warmMs: how long, from now, until h ordinary hours of recovery have passed. */
const kettleMs=()=>Math.max(0,(S.kettle||0)-Date.now());
function warmHours(dt){return S.kettle?dt+(KETTLE.x-1)*clamp((S.kettle-S.last)/3.6e6,0,dt):dt}
function warmMs(h){const on=kettleMs()/3.6e6;return (h<=on*KETTLE.x?h/KETTLE.x:h-on*(KETTLE.x-1))*3.6e6}
const sinceTick=()=>warmHours(Math.max(0,Date.now()-S.last)/3.6e6);
/* The Housewarming Hamper: everyone, wherever they are. It only ever raises a meter. */
function hamperOn(){if(!(S.inv.hamper>0))return false;catchUp();S.inv.hamper--;S.hamper=Date.now();
  for(const c of S.crea){c.hpf=1;delete c.worn;for(const k of ['belly','joy','energy'])c[k]=Math.max(c[k],HAMPER.to)}return true}
function kettleOn(){if(!(S.inv.kettle>0))return false;catchUp();S.inv.kettle--;S.kettle=Date.now()+kettleMs()+KETTLE.h*3.6e6;return true}
/* called from tick: HP comes back over real time; a Worn out creature is fit again at HEAL.ready */
function hpRegen(c,dt){const h=hpOf(c);if(h<1)c.hpf=Math.min(1,h+hpRate(c)/100*warmHours(dt));if(c.worn&&c.hpf>=HEAL.ready)delete c.worn}
/* HP right now, counting time since the last tick (S.last), for display */
function hpNow(c){const h=hpOf(c);return h>=1?1:Math.min(1,h+hpRate(c)/100*sinceTick())}
/* one line under the HP bar: how long until fit to fight or fully healed */
function hpNote(c){const h=hpNow(c),r=hpRate(c)/100;if(h>=1)return '';
  if(c.worn&&h<HEAL.ready)return `${ico('bandage')} Worn out: fit to fight in ${timeLeft(warmMs((HEAL.ready-h)/r))}${c.sleeping?'':' (faster asleep)'}`;
  return `Fully healed in ${timeLeft(warmMs((1-h)/r))}${c.sleeping?' while it sleeps':''}`}
function hpBar(c){const h=hpNow(c),n=hpNote(c);return bar('HP',h*100,c.worn?'low':'')+(n?`<div class="muted" style="font-size:12.5px;padding-left:2px">${n}</div>`:'')}
/* ---- faint costs ---- */
function faintCost(c){const m=FAINT.sc[SP[c.sp].sc]||{joy:1,energy:1,bond:1},b=FAINT.base;
  c.joy=Math.max(0,c.joy-b.joy*m.joy);c.energy=Math.max(0,c.energy-b.energy*m.energy);c.bond=Math.max(0,c.bond-b.bond*m.bond);
  const worst=Object.keys(m).reduce((a,k)=>m[k]>m[a]?k:a,'joy');return FAINT_LINE[worst].replace('{n}',c.name)}
/* ---- end of a fight, however it ends: write every party member's HP back, clear the fight-in-progress flag, and count the
   time the fight took for everyone, so the Den rests on while the party is out ---- */
function stakesEnd(){if(!B)return;for(const bp of B.party){const c=byId(bp.ref.id);if(!c)continue;
    if(bp.fainted||bp.hp<=0){c.hpf=0;c.worn=true}else{c.hpf=clamp(bp.hp/bp.maxHp,0,1);delete c.worn}}
  delete S.fight;catchUp()}
/* Until Silas's handoff he lets you keep your glints on a wipe (see SILAS_HEAL). */
function wipeCost(){if(silasOn())return 0;const g=Math.floor(S.glints*WIPE.share),lost=WIPE.cap?Math.min(WIPE.cap,g):g;S.glints-=lost;return lost}
/* A fight left open (the app closed mid-fight): a wild one counts as fled, a boss one as a wipe,
   since boss fights can't be run from. Runs from catchUp, only while no fight is on screen. */
function fightLeftOpen(){const f=S.fight;if(!f||B)return;delete S.fight;
  if(f.kind==='road')return roadLeftOpen();
  if(f.kind!=='boss'){toast('You slipped away from that fight while nobody was looking.',1);return}
  for(const id of f.party||[]){const c=byId(id);if(c){c.hpf=0;c.worn=true}}
  const lost=wipeCost();S.stats.losses=(S.stats.losses||0)+1;S.silasNote='You walked out of a trial. The trial counted it as a loss. So did I: '+lost+' glints.';
  toast('That trial counts as lost: -'+lost+' glints.',1)}
/* ---- items ---- */
/* the player's level for prices: their highest-level Gloamling */
const topLv=()=>Math.max(1,...S.crea.map(c=>c.lv));
const itemPrice=k=>itemPriceAt(k,topLv());
const healsHp=it=>!!(it.heal||it.flat);
/* share of max HP item it restores on a creature with maxHp */
const itemShare=(it,maxHp)=>it.heal||(it.flat?it.flat/maxHp:0);
/* a level-up gives back HEAL.lvUp of max HP, unless it is Worn out (giveXp calls this) */
function lvHeal(c){if(!c.worn)c.hpf=Math.min(1,hpOf(c)+HEAL.lvUp)}
/* what can be used on somebody, in a fight or from Heal */
function itemHeld(){return Object.keys(ITEMS).filter(k=>(S.inv[k]||0)>0&&!ITEMS[k].team)}
/* can item k do anything for battle fighter b right now? (b.fainted: only revives; benched only for revives) */
function itemFitsB(k,b,active){const it=ITEMS[k];
  if(b.fainted)return !!it.revive&&!active;
  if(it.st)return !!active&&!B.trick&&stWould(it.foe?foe():b,it.st)==='ok';
  return !!((healsHp(it)&&b.hp<b.maxHp)||(it.cure&&stBad(b).length))}
async function useItemB(k,i){const it=ITEMS[k],b=B.party[i];S.inv[k]--;B.items=(B.items||0)+1;SFX.buff();
  await say(`You use a ${it.n} on ${(it.foe?foe():b).name}.`,700);
  if(it.st){await stApply(it.foe?foe():b,it.st);return}
  if(b.fainted){b.fainted=false;b.hp=Math.max(1,Math.round(b.maxHp*it.revive));await say(`${b.name} is back on its feet.`,800);return}
  if(healsHp(it)&&b.hp<b.maxHp){const h=Math.min(b.maxHp-b.hp,Math.max(1,Math.round(b.maxHp*itemShare(it,b.maxHp))));b.hp+=h;if(b===cur()){floatDmg('me','+'+h);paintHud()}await say(`${b.name} recovers ${h} HP.`,650)}
  if(it.cure&&stBad(b).length){b.sts=b.sts.filter(s=>!stBad(b).includes(s));if(b===cur())paintHud();await say(`${b.name} shakes everything off.`,650)}}
/* outside battle: heal, or revive a Worn out creature. Returns a toast line, or '' when it would do nothing. */
function itemFitsOut(k,c){const it=ITEMS[k];if(!it.out)return false;if(c.worn)return !!(it.revive||healsHp(it));return healsHp(it)&&hpOf(c)<1}
/* HP share after using item k on c outside battle */
function itemAfter(k,c,h=hpOf(c)){const it=ITEMS[k];if(c.worn&&it.revive)h=Math.max(h,it.revive);return Math.min(1,h+itemShare(it,stat(c.sp,c.lv,'hp',c.bred)))}
function useItemOut(k,c){const it=ITEMS[k];if(!(S.inv[k]>0)||!itemFitsOut(k,c))return '';S.inv[k]--;
  c.hpf=itemAfter(k,c);if(c.hpf>=HEAL.ready)delete c.worn;
  return `${c.name}: ${c.worn?'still worn out':Math.round(c.hpf*100)+'% HP'}.`}
/* item picker sheet for one creature outside battle */
function healSheet(c,after){const ks=itemHeld().filter(k=>ITEMS[k].out);
  const el=openSheet(`<h3>Heal ${esc(c.name)}</h3><p class="muted" style="margin:-4px 0 10px;font-size:13px">${Math.round(hpNow(c)*100)}% HP${c.worn?' · Worn out':''}. Rest heals for free, just slower.</p>
   ${ks.length?`<div class="list">${ks.map(k=>{const it=ITEMS[k],ok=itemFitsOut(k,c);return `<button class="item" data-it="${k}" ${ok?'':'disabled'}><span class="ic">${it.i}</span><span class="grow"><div class="nm">${it.n}</div><div class="ds">${it.d}</div></span><span class="ct">×${S.inv[k]}</span></button>`}).join('')}</div>`:'<p class="muted">No healing supplies. Every region\'s shop has a pharmacy.</p>'}`,after);
  el.addEventListener('click',e=>{if(e.target.closest('[data-close]')){el.close();return}const b=e.target.closest('[data-it]');if(!b||b.disabled)return;
    catchUp();const r=useItemOut(b.dataset.it,c);if(r){SFX.buff();toast(r);save()}el.close()})}
/* ---- Gilded Charm: the boss reward ---- */
/* One per region, the first time its boss falls. S.gildedFor[region] marks it given, so a save that cleared
   bosses before the charm existed is paid once on load (gildedCatchUp, from catchUp) and nobody is paid twice. */
function gildedGive(rid){S.gildedFor=S.gildedFor||{};if(S.gildedFor[rid])return false;S.gildedFor[rid]=Date.now();S.inv.gilded=(S.inv.gilded||0)+1;return true}
function gildedCatchUp(){if(B||!S.cleared)return;const n=Object.keys(S.cleared).filter(gildedGive).length;if(n)toast(`${n===1?'A Gilded Charm':n+' Gilded Charms'} for the trials you already cleared.`,1)}
function gildedCard(){return `<div class="card pad" style="background:var(--accent-soft)"><div style="font-size:40px;line-height:1">${ico('gilded')}</div><b>A Gilded Charm.</b><p class="muted" style="margin:4px 0 0">"${esc(GILDED_D)}"</p></div>`}
function gildedChance(f,p){return clamp(GILDED.base+(1-f.hp/f.maxHp)*GILDED.hp+(f.lv<=p.lv?.1:0),GILDED.min,GILDED.max)}
/* ---- Silas patches them up ---- */
/* Heals count per local day (todayKey, so they come back at midnight). Before the handoff they are free and
   SILAS_HEAL.perDay; after it, SILAS_HEAL.paid.perDay at a price that climbs with each one and with your level. */
const silasOn=()=>!S.silasDone;
function silasUsed(){delete S.silasHeals;const d=todayKey();if(!S.silasDay||S.silasDay.d!==d)S.silasDay={d,n:0};return S.silasDay.n}
const silasCap=()=>silasOn()?SILAS_HEAL.perDay:SILAS_HEAL.paid.perDay;
const silasLeft=()=>Math.max(0,silasCap()-silasUsed());
/* the next paid heal's price, in glints (after the handoff only) */
const silasPrice=()=>silasPriceAt(Math.min(silasUsed(),SILAS_HEAL.paid.perDay-1),topLv());
function tilMidnight(){const d=new Date(),m=new Date(d.getFullYear(),d.getMonth(),d.getDate()+1);return timeLeft(m-d)}
const partyHurt=()=>S.party.map(byId).filter(Boolean).filter(c=>hpOf(c)<1||c.worn);
const partyAllWorn=()=>{const p=S.party.map(byId).filter(Boolean);return p.length&&p.every(c=>c.worn)};
function silasPatch(hurt){hurt.forEach(c=>{c.hpf=1;delete c.worn});S.silasDay.n++;SFX.buff();save();if(view==='home')paintHome()}
function silasHeal(){if(B)return;catchUp();const hurt=partyHurt();
  if(!hurt.length){setSilas('Everyone is in one piece. I checked twice. Once out of concern, once out of habit.');return}
  const left=silasLeft(),who=hurt.length===1?hurt[0].name+' is':'All '+hurt.length+' are';
  if(silasOn()){
    if(left<1){
      if(partyAllWorn()){const c=byId(S.party.find(id=>byId(id)));c.hpf=Math.max(hpOf(c),SILAS_HEAL.rescue);if(c.hpf>=HEAL.ready)delete c.worn;SFX.buff();save();if(view==='home')paintHome();
        setSilas(`That was my ${SILAS_HEAL.perDay} for today, but I am not leaving you with nobody. ${c.name} is back up at ${Math.round(c.hpf*100)}%. Go gently.`);return}
      setSilas(`That was ${SILAS_HEAL.perDay} today. My hands are back at midnight, in ${tilMidnight()}. Until then: rest, a Moss Dab, or a dish.`);return}
    silasPatch(hurt);const n=silasLeft();setSilas(`There. ${who} good as new. ${n?n+' more today.':'That was the last one today.'}`);return}
  if(left<1){setSilas(`Three a day, and that was three. I open again at midnight, in ${tilMidnight()}. Rest them, or swap in fresh ones.`);return}
  const p=silasPrice();
  if(S.glints<p){setSilas(`Patching the party up is ${p} glints. You have ${S.glints}. Rest is free; I am not.`);return}
  const nx=left>1?silasPriceAt(silasUsed()+1,topLv()):0;
  const el=openSheet(`<div class="center"><div style="width:64px;margin:0 auto">${draw('silas','ok')}</div><h3 style="margin-top:6px">Patch up the party?</h3><p class="muted">"Everyone back to full, Worn out or not. ${left} of ${SILAS_HEAL.paid.perDay} left today.${nx?` The next one is ${nx}.`:' After this I am done until midnight.'}"</p></div><div class="foot"><button class="btn pri" data-ok>Pay ${p} glints</button></div>`);
  el.addEventListener('click',e=>{if(e.target.closest('[data-close]')){el.close();return}if(!e.target.closest('[data-ok]'))return;el.close();
    catchUp();const h=partyHurt(),pp=silasPrice();if(!h.length||silasLeft()<1||S.glints<pp)return;S.glints-=pp;silasPatch(h);refreshHeader();
    const n=silasLeft();setSilas(`There. ${h.length===1?h[0].name+' is':'All '+h.length+' are'} good as new. ${pp} glints, thank you. ${n?n+' more today, at '+silasPrice()+'.':'That was the last one today.'}`)})}
/* The handoff: the 4th Gloamling joins, or the first boss falls. Runs from checkMedals, never mid-fight. */
function silasCheck(){if(S.silasDone||B||!S.onboard)return;if(S.crea.length<SILAS_HEAL.until&&!(S.cleared&&S.cleared[SILAS_HEAL.boss]))return;
  S.silasDone=Date.now();delete S.silasHeals;S.silasDay={d:todayKey(),n:0};const g=SILAS_HEAL.gift;for(const k in g)S.inv[k]=(S.inv[k]||0)+g[k];
  S.silasNote='You have a proper team now. Rotate them: rest the hurt ones, send the fresh ones. My patching costs money these days.';
  const el=openSheet(`<div class="center"><div style="width:70px;margin:0 auto">${draw('silas','ok')}</div><h3 style="margin-top:6px">Silas hands over the kit</h3><p class="muted">"${S.crea.length>=SILAS_HEAL.until?'Four of them. That is a team, not a pet.':'You beat Old Mudge. You can look after yourself now.'} You can protect yourself now, so I will have to start charging you. Here: ${Object.entries(g).map(([k,n])=>n+' '+ITEMS[k].n+(n>1?'s':'')).join(' and ')}, on the house. After that, I still patch the party up ${SILAS_HEAL.paid.perDay} times a day, but it costs, and each one costs more than the last. Dragging you out of a lost fight costs half your glints. So rotate: rest the hurt ones in the Den and send in the fresh ones."</p><button class="btn pri" data-close>Got it</button></div>`);
  el.addEventListener('click',e=>{if(e.target.closest('[data-close]'))el.close()});save()}
