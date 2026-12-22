/* ============ battle stakes ============
   Losing costs something. All numbers are placeholders for the glint economy pass.
   FAINT: what a creature loses the moment it faints, win or lose. base × the school's multiplier per meter.
     Every school's multipliers add up to the same weight (2 + 1 + 0.5): it takes double on one meter and half on another. */
const FAINT={base:{joy:10,energy:12,bond:1.5},sc:{
 order:{joy:1,energy:.5,bond:2},      // a broken promise; the discipline keeps it on its feet
 void:{joy:.5,energy:1,bond:2},       // it forgets you a little; there was never much joy to lose
 shadow:{joy:1,energy:.5,bond:2},     // it slips away from you, and slipping away is easy for it
 wild:{joy:1,energy:.5,bond:2},       // instinct: don't follow the one who got you hurt
 chaos:{joy:.5,energy:2,bond:1},      // burns hot and crashes; it quite enjoyed the mess
 rune:{joy:1,energy:2,bond:.5},       // every inscription spent; what was written between you stays written
 blood:{joy:1,energy:2,bond:.5},      // life force paid out; the pact holds
 hollow:{joy:.5,energy:2,bond:1},     // the hunger opens up; no hope left to lose
 dream:{joy:2,energy:.5,bond:1},      // wakes from a nightmare; fainting is just sleep to it
 light:{joy:2,energy:1,bond:.5},      // the hope goes out of it; light forgives
 ancestral:{joy:2,energy:1,bond:.5}   // shame in front of the ancestors; family stays family
}};
/* the battle log line for the meter a school is hit hardest on */
const FAINT_LINE={joy:'{n} looks thoroughly miserable.',energy:'{n} is completely spent.',bond:'{n} looks at you differently.'};
/* WIPE: share of glints lost when the whole party faints (rounded down). cap 0 = no ceiling. */
const WIPE={share:.5,cap:0};
/* HEAL: HP regained outside battle, in percent of max HP per hour. A creature that fainted is Worn out
   and sits out fights until it is back to ready (a share of max HP). lvUp: share of max HP a level-up gives back
   (never to a Worn out creature, which still has to rest). */
const HEAL={awake:10,sleep:25,bed:40,ready:.25,lvUp:.25,
  /* Bigger creatures rest back slower: the hourly rate is scaled by (ref / max HP) ^ pow, never above 1 and never below min,
     so anything with ref HP or less (every species up to about Lv 30) heals exactly as before. hp:null switches it off.
     Items stay a share of max HP. */
  hp:{ref:100,pow:.5,min:.5}};
/* What a wild win pays at level lv (battle.js victory uses the same line). Prices that climb with the player
   are set in wild wins at their highest-level Gloamling, so benching the strong ones doesn't make healing cheaper. */
const winPay=lv=>8+lv*2;
/* SILAS_HEAL: tap Silas at Home to heal the whole party to full (Worn out cleared). Heals count per local day.
   Before the handoff: free, perDay a day; and when the whole party is Worn out with none left, he still gets the
   lead back up at rescue HP, every time. The handoff comes when the player has `until` Gloamlings or beats the
   `boss` region's boss; he hands over `gift` once. After it: paid.perDay a day, the nth costing paid.wins[n] wild wins. */
const SILAS_HEAL={perDay:5,rescue:.25,until:4,boss:'reed',gift:{salve:3,wick:1},paid:{perDay:3,wins:[1,3,6]}};
const silasPriceAt=(n,lv)=>SILAS_HEAL.paid.wins[n]*winPay(lv);
/* ITEMS: supplies held in S.inv like the Coax Charm.
   heal: share of max HP restored · flat: HP restored, whatever the size · cure: clears battle afflictions (never Hungry, Tired or Sulky) ·
   revive: brings a fainted / Worn out creature back at that share · out: usable outside battle ·
   r: sold only once that region is open. price: glints; with wins, the price is never below that many wild wins
   at the player's level (itemPriceAt). */
const ITEMS={
 dab:{n:'Moss Dab',i:'🍃',flat:10,out:true,price:15,d:'Restores 10 HP. A pinch of damp moss pressed on the sore bit. Plenty for a small one; a big one barely notices.'},
 salve:{n:'Fen Salve',i:'🌿',heal:.3,out:true,price:30,wins:.5,d:'Restores 30% of max HP. Smells of mint and wet moss.'},
 tonic:{n:'Hearth Tonic',i:'🧪',heal:.6,out:true,price:60,wins:1,d:'Restores 60% of max HP. Warm, thick, faintly smug.'},
 drop:{n:'Clearwater Drop',i:'💧',cure:true,price:18,d:'In battle: clears bleeding, sleep, binds, seals and every other affliction. Food and rest still fix hunger and moods.'},
 wick:{n:'Ember Wick',i:'🕯️',revive:.4,out:true,price:60,d:'Brings a fainted creature back at 40% HP. In battle, only on one waiting on the bench.'},
 draught:{n:'Lantern Draught',i:'✨',heal:1,cure:true,revive:1,out:true,price:90,r:'candlecoast',d:'Full HP, every affliction cleared. Bottled late sunlight.'}
};
const itemPriceAt=(k,lv)=>{const it=ITEMS[k];return it.wins?Math.max(it.price,Math.round(winPay(lv)*it.wins)):it.price};
const ITEM_CAP=3;     // items per fight, wild and boss alike
const ITEM_DROP=.1;   // chance a wild win also drops a Fen Salve
/* GILDED: the boss reward charm. Works like the Coax Charm with a far better rate, and on creatures the Coax
   Charm can't reach. Chance = base + share of HP missing × hp (+ .1 if it is not above your level), clamped to [min,max].
   One is awarded the first time each region's boss falls. Not sold. */
const GILDED={base:.55,hp:.4,min:.5,max:.98};
