/* ============ status effects (battle only, never saved) ============
   Each status is data. Fields:
   n: name, i: icon, lbl: short HUD label, bad: true for afflictions (cleanse removes them), false for boons (strip removes them)
   dur: [min,max] turns; turns count down at the end of each round while the creature is out
   stack: 'refresh' (reset turns) | 'extend' (add turns, up to max) | 'stack' (add a stack, up to max, effects scale) | 'ignore' (no effect if already on)
   max: stack cap for 'stack', turn cap for 'extend'
   immune: types (and, later, schools) that shrug it off
   tick: share of max HP lost each round (per stack); negative heals
   mod: multipliers on atk, def, spd, acc (acc only touches moves aimed at the foe, so a blinded creature can still guard, heal or cleanse)
   skip: chance to lose the turn; ignore: chance to ignore orders and use a random move
   trap: cannot swap or flee; seal: one move is disabled; noBuff: stat raises and Guard fail
   onApply: 'strip' removes raised stats, Guard and boons when it lands
   care: a care status, set at the start of a fight from the creature's needs (see CARE below); it lasts the whole fight, shows no turn count, and cleanse and strip leave it alone
   txt: battle log lines, {n} is the creature's name, {mv} the sealed move. on: applied, tick: each round, off: wears off, skip: lost turn, ignore: ignored orders
   Tuning is provisional: the school move tickets and the simulator pass set the real numbers. */
const STATUS={
 bleed:{n:'Bleed',i:'🩸',lbl:'Bleed',bad:true,dur:[3,3],stack:'stack',max:3,tick:.06,txt:{on:'{n} is bleeding.',tick:'{n} bleeds.',off:'{n} stops bleeding.'}},
 sleep:{n:'Sleep',i:'💤',lbl:'Asleep',bad:true,dur:[1,3],stack:'ignore',skip:1,txt:{on:'{n} drifts off.',skip:'{n} is fast asleep.',off:'{n} wakes up.'}},
 bind:{n:'Bind',i:'⛓️',lbl:'Bound',bad:true,dur:[3,3],stack:'refresh',trap:true,mod:{spd:.75},txt:{on:'{n} is bound. No running.',off:'{n} slips free.'}},
 seal:{n:'Seal',i:'🔒',lbl:'Sealed',bad:true,dur:[3,3],stack:'refresh',seal:true,txt:{on:'{n} can\'t use {mv}.',off:'{mv} is unsealed.'}},
 expose:{n:'Strip',i:'🕳️',lbl:'Exposed',bad:true,dur:[2,2],stack:'refresh',onApply:'strip',noBuff:true,txt:{on:'{n} is stripped bare.',off:'{n} can steady itself again.'}},
 blind:{n:'Blind',i:'🌑',lbl:'Blinded',bad:true,dur:[3,3],stack:'refresh',mod:{acc:.6},txt:{on:'{n} can\'t see a thing.',off:'{n} can see again.'}},
 wither:{n:'Wither',i:'🥀',lbl:'Withered',bad:true,dur:[4,4],stack:'refresh',tick:.03,mod:{atk:.85,def:.85},txt:{on:'{n} begins to wither.',tick:'{n} withers.',off:'{n} perks up.'}},
 entangle:{n:'Entangle',i:'🌿',lbl:'Tangled',bad:true,dur:[3,3],stack:'extend',max:5,immune:['moss'],mod:{spd:.5},txt:{on:'{n} is tangled up.',off:'{n} tears loose.'}},
 frenzy:{n:'Frenzy',i:'🌀',lbl:'Frenzied',bad:true,dur:[2,3],stack:'refresh',ignore:.5,mod:{atk:1.2},txt:{on:'{n} goes wild.',ignore:'{n} ignores you completely.',off:'{n} calms down.'}}
};
/* ============ care statuses ============
   Set on party fighters when a fight starts (careApply in js/status.js), from belly, energy and joy at that moment.
   Groggy is the one with turns: a creature woken within CARE.groggyMin minutes of a fight starts groggy, and it wears off.
   Thresholds and numbers are provisional; the simulator pass sets the real ones. */
Object.assign(STATUS,{
 hungry:{n:'Hungry',i:'🍽️',lbl:'Hungry',bad:true,care:true,mod:{atk:.85},txt:{on:'{n} is running on empty.'}},
 tired:{n:'Tired',i:'🥱',lbl:'Tired',bad:true,care:true,skip:.12,mod:{spd:.8},txt:{on:'{n} can barely keep its eyes open.',skip:'{n} nods off for a moment.'}},
 sulky:{n:'Sulky',i:'😤',lbl:'Sulky',bad:true,care:true,ignore:.3,txt:{on:'{n} is in a mood.',ignore:'{n} ignores you. Pointedly.'}},
 groggy:{n:'Groggy',i:'😪',lbl:'Groggy',bad:true,dur:[2,2],stack:'refresh',skip:.3,mod:{spd:.85},txt:{on:'{n} was asleep a minute ago and wants you to know it.',skip:'{n} is still waking up.',off:'{n} is properly awake now.'}},
 radiant:{n:'Radiant',i:'✨',lbl:'Radiant',bad:false,care:true,mod:{atk:1.08,spd:1.05},txt:{on:'{n} is fed, rested and smug about it.'}}
});
/* When each care status applies. Sulky's ignore chance is cap × (1 − bond/100 × bondCut): about 30% at bond 0, about 9% at bond 100. */
const CARE={hungry:{belly:30},tired:{energy:25},sulky:{joy:30,cap:.3,bondCut:.7},radiant:{all:70},groggyMin:60};
