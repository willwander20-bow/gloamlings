/* ============ battle stakes: lasting HP, faint costs, wipes, items ============
   Numbers are in data/stakes.js. A creature keeps its HP between fights as a share of its max (c.hpf, 0 to 1),
   so a level-up or evolution never breaks it. c.worn is set when it faints and cleared once it is back to
   HEAL.ready; a Worn out creature sits out fights, like a sleeping one. */
function hpOf(c){if(typeof c.hpf!=='number'||!(c.hpf>=0))c.hpf=1;return c.hpf}
const wornOut=c=>!!c.worn;
const canFight=c=>!c.sleeping&&!wornOut(c);
/* bigger creatures rest back slower (HEAL.hp); 1 for anything at or below the reference HP */
function hpSize(c){const h=HEAL.hp;if(!h)return 1;return clamp(Math.pow(h.ref/stat(c.sp,c.lv,'hp'),h.pow),h.min,1)}
function hpRate(c){return (c.sleeping?(S.bed?HEAL.bed:HEAL.sleep):HEAL.awake)*hpSize(c)}
/* called from tick: HP comes back over real time; a Worn out creature is fit again at HEAL.ready */
function hpRegen(c,dt){const h=hpOf(c);if(h<1)c.hpf=Math.min(1,h+hpRate(c)/100*dt);if(c.worn&&c.hpf>=HEAL.ready)delete c.worn}
/* HP right now, counting time since the last tick (S.last), for display */
function hpNow(c){const h=hpOf(c);return h>=1?1:Math.min(1,h+hpRate(c)/100*Math.max(0,Date.now()-S.last)/3.6e6)}
/* one line under the HP bar: how long until fit to fight or fully healed */
function hpNote(c){const h=hpNow(c),r=hpRate(c)/100/3.6e6;if(h>=1)return '';
  if(c.worn&&h<HEAL.ready)return `🩹 Worn out: fit to fight in ${timeLeft((HEAL.ready-h)/r)}${c.sleeping?'':' (faster asleep)'}`;
  return `Fully healed in ${timeLeft((1-h)/r)}${c.sleeping?' while it sleeps':''}`}
function hpBar(c){const h=hpNow(c),n=hpNote(c);return bar('HP',h*100,c.worn?'low':'')+(n?`<div class="muted" style="font-size:12.5px;padding-left:2px">${n}</div>`:'')}
/* ---- faint costs ---- */
function faintCost(c){const m=FAINT.sc[SP[c.sp].sc]||{joy:1,energy:1,bond:1},b=FAINT.base;
  c.joy=Math.max(0,c.joy-b.joy*m.joy);c.energy=Math.max(0,c.energy-b.energy*m.energy);c.bond=Math.max(0,c.bond-b.bond*m.bond);
  const worst=Object.keys(m).reduce((a,k)=>m[k]>m[a]?k:a,'joy');return FAINT_LINE[worst].replace('{n}',c.name)}
/* ---- end of a fight: write every party member's HP back, clear the fight-in-progress flag ---- */
function stakesEnd(){if(!B)return;for(const bp of B.party){const c=byId(bp.ref.id);if(!c)continue;
    if(bp.fainted||bp.hp<=0){c.hpf=0;c.worn=true}else{c.hpf=clamp(bp.hp/bp.maxHp,0,1);delete c.worn}}
  delete S.fight}
/* Until Silas's handoff he lets you keep your glints on a wipe (see SILAS_HEAL). */
function wipeCost(){if(silasOn())return 0;const g=Math.floor(S.glints*WIPE.share),lost=WIPE.cap?Math.min(WIPE.cap,g):g;S.glints-=lost;return lost}
/* A fight left open (the app closed mid-fight): a wild one counts as fled, a boss one as a wipe,
   since boss fights can't be run from. Runs from catchUp, only while no fight is on screen. */
function fightLeftOpen(){const f=S.fight;if(!f||B)return;delete S.fight;
  if(f.kind!=='boss'){toast('You slipped away from that fight while nobody was looking.',1);return}
  for(const id of f.party||[]){const c=byId(id);if(c){c.hpf=0;c.worn=true}}
  const lost=wipeCost();S.stats.losses=(S.stats.losses||0)+1;S.silasNote='You walked out of a trial. The trial counted it as a loss. So did I: '+lost+' glints.';
  toast('That trial counts as lost: -'+lost+' glints.',1)}
/* ---- items ---- */
function itemHeld(){return Object.keys(ITEMS).filter(k=>(S.inv[k]||0)>0)}
/* can item k do anything for battle fighter b right now? (b.fainted: only revives; benched only for revives) */
function itemFitsB(k,b,active){const it=ITEMS[k];
  if(b.fainted)return !!it.revive&&!active;
  return !!((it.heal&&b.hp<b.maxHp)||(it.cure&&stBad(b).length))}
async function useItemB(k,i){const it=ITEMS[k],b=B.party[i];S.inv[k]--;B.items=(B.items||0)+1;SFX.buff();
  await say(`You use a ${it.n} on ${b.name}.`,700);
  if(b.fainted){b.fainted=false;b.hp=Math.max(1,Math.round(b.maxHp*it.revive));await say(`${b.name} is back on its feet.`,800);return}
  if(it.heal&&b.hp<b.maxHp){const h=Math.min(b.maxHp-b.hp,Math.round(b.maxHp*it.heal));b.hp+=h;if(b===cur()){floatDmg('me','+'+h);paintHud()}await say(`${b.name} recovers ${h} HP.`,650)}
  if(it.cure&&stBad(b).length){b.sts=b.sts.filter(s=>!stBad(b).includes(s));if(b===cur())paintHud();await say(`${b.name} shakes everything off.`,650)}}
/* outside battle: heal, or revive a Worn out creature. Returns a toast line, or '' when it would do nothing. */
function itemFitsOut(k,c){const it=ITEMS[k];if(!it.out)return false;if(c.worn)return !!(it.revive||it.heal);return !!it.heal&&hpOf(c)<1}
function useItemOut(k,c){const it=ITEMS[k];if(!(S.inv[k]>0)||!itemFitsOut(k,c))return '';S.inv[k]--;
  let h=hpOf(c);if(c.worn&&it.revive)h=Math.max(h,it.revive);if(it.heal)h+=it.heal;c.hpf=Math.min(1,h);if(c.hpf>=HEAL.ready)delete c.worn;
  return `${c.name}: ${c.worn?'still worn out':Math.round(c.hpf*100)+'% HP'}.`}
/* item picker sheet for one creature outside battle */
function healSheet(c,after){const ks=itemHeld().filter(k=>ITEMS[k].out);
  const el=openSheet(`<h3>Heal ${esc(c.name)}</h3><p class="muted" style="margin:-4px 0 10px;font-size:13px">${Math.round(hpNow(c)*100)}% HP${c.worn?' · Worn out':''}. Rest heals for free, just slower.</p>
   ${ks.length?`<div class="list">${ks.map(k=>{const it=ITEMS[k],ok=itemFitsOut(k,c);return `<button class="item" data-it="${k}" ${ok?'':'disabled'}><span class="ic">${it.i}</span><span class="grow"><div class="nm">${it.n}</div><div class="ds">${it.d}</div></span><span class="ct">×${S.inv[k]}</span></button>`}).join('')}</div>`:'<p class="muted">No healing supplies. The Shop sells them, under Supplies.</p>'}
   <div style="height:12px"></div><button class="btn" style="width:100%" data-close>Close</button>`,after);
  el.addEventListener('click',e=>{if(e.target.closest('[data-close]')){el.close();return}const b=e.target.closest('[data-it]');if(!b||b.disabled)return;
    catchUp();const r=useItemOut(b.dataset.it,c);if(r){SFX.buff();toast(r);save()}el.close()})}
/* ---- Gilded Charm: the boss reward ---- */
/* One per region, the first time its boss falls. S.gildedFor[region] marks it given, so a save that cleared
   bosses before the charm existed is paid once on load (gildedCatchUp, from catchUp) and nobody is paid twice. */
function gildedGive(rid){S.gildedFor=S.gildedFor||{};if(S.gildedFor[rid])return false;S.gildedFor[rid]=Date.now();S.inv.gilded=(S.inv.gilded||0)+1;return true}
function gildedCatchUp(){if(B||!S.cleared)return;const n=Object.keys(S.cleared).filter(gildedGive).length;if(n)toast(`✦ ${n===1?'A Gilded Charm':n+' Gilded Charms'} for the trials you already cleared.`,1)}
function gildedCard(){return `<div class="card pad" style="background:var(--accent-soft)"><div style="font-size:34px;line-height:1">✦</div><b>A Gilded Charm.</b><p class="muted" style="margin:4px 0 0">"${esc(GILDED_D)}"</p></div>`}
function gildedChance(f,p){return clamp(GILDED.base+(1-f.hp/f.maxHp)*GILDED.hp+(f.lv<=p.lv?.1:0),GILDED.min,GILDED.max)}
/* ---- Silas patches them up (early game only) ---- */
const silasOn=()=>!S.silasDone;
function silasLeft(){const now=Date.now();S.silasHeals=(S.silasHeals||[]).filter(t=>now-t<3.6e6);return SILAS_HEAL.perHour-S.silasHeals.length}
const partyHurt=()=>S.party.map(byId).filter(Boolean).filter(c=>hpOf(c)<1||c.worn);
function silasHeal(){if(!silasOn()||B)return;catchUp();const hurt=partyHurt();
  if(!hurt.length){setSilas('Everyone is in one piece. I checked twice. Once out of concern, once out of habit.');return}
  if(silasLeft()<1){const next=Math.min(...S.silasHeals)+3.6e6-Date.now();setSilas(`I have patched them up three times this hour. My hands need ${timeLeft(next)}. Try a Fen Salve, or a nap.`);return}
  hurt.forEach(c=>{c.hpf=1;delete c.worn});S.silasHeals.push(Date.now());SFX.buff();
  save();if(view==='home')paintHome();const n=silasLeft();setSilas(`There. ${hurt.length===1?hurt[0].name+' is':'All '+hurt.length+' are'} good as new. ${n?n+' more this hour.':'That was the last one this hour.'}`)}
/* The handoff: the 4th Gloamling joins, or the first boss falls. Runs from checkMedals, never mid-fight. */
function silasCheck(){if(S.silasDone||B||!S.onboard)return;if(S.crea.length<SILAS_HEAL.until&&!(S.cleared&&S.cleared[SILAS_HEAL.boss]))return;
  S.silasDone=Date.now();delete S.silasHeals;const g=SILAS_HEAL.gift;for(const k in g)S.inv[k]=(S.inv[k]||0)+g[k];
  S.silasNote='You have a proper team now. Rotate them: rest the hurt ones, send the fresh ones. I am retiring from nursing.';
  const el=openSheet(`<div class="center"><div style="width:70px;margin:0 auto">${draw('silas','ok')}</div><h3 style="margin-top:6px">Silas hands over the kit</h3><p class="muted">"${S.crea.length>=SILAS_HEAL.until?'Four of them. That is a team, not a pet.':'You beat Old Mudge. You can look after yourself now.'} You can protect yourself now, so I am done patching them up, and I will have to start charging you. Here: ${Object.entries(g).map(([k,n])=>n+' '+ITEMS[k].n+(n>1?'s':'')).join(' and ')}. From now on, rotate: rest the hurt ones in the Den and send in the fresh ones. My fee for dragging you out of a lost fight is half your glints."</p><button class="btn pri" data-close>Got it</button></div>`);
  el.addEventListener('click',e=>{if(e.target.closest('[data-close]'))el.close()});save()}
