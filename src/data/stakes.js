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
   team: works on every Gloamling at once, from the Pack · gift: never sold or found, only given (promo codes) ·
   r: sold only once that region is open. price: glints; with wins, the price is never below that many wild wins
   at the player's level (itemPriceAt). */
const ITEMS={
 dab:{n:'Moss Dab',flat:10,out:true,price:15,d:'Restores 10 HP. A pinch of damp moss pressed on the sore bit. Plenty for a small one; a big one barely notices.'},
 salve:{n:'Fen Salve',heal:.3,out:true,price:30,wins:.5,d:'Restores 30% of max HP. Smells of mint and wet moss.'},
 tonic:{n:'Hearth Tonic',heal:.6,out:true,price:60,wins:1,d:'Restores 60% of max HP. Warm, thick, faintly smug.'},
 drop:{n:'Clearwater Drop',cure:true,price:18,d:'In battle: clears bleeding, sleep, binds, seals and every other affliction. Food and rest still fix hunger and moods.'},
 wick:{n:'Ember Wick',revive:.4,out:true,price:60,d:'Brings a fainted creature back at 40% HP. In battle, only on one waiting on the bench.'},
 draught:{n:'Lantern Draught',heal:1,cure:true,revive:1,out:true,price:90,r:'candlecoast',d:'Full HP, every affliction cleared. Bottled late sunlight.'},
 kettle:{n:'Get-well Kettle',team:true,gift:true,d:'For 6 hours, all your Gloamlings get HP back 5 times as fast, and rest 5 times as fast too. It whistles when it is proud of itself.'},
 hamper:{n:'Housewarming Hamper',team:true,gift:true,d:'One use. Every Gloamling gets full HP, Worn out or not, and any belly, joy or energy below 69 comes up to 69, just short of Radiant.'},
 /* one battle item per region (local), sold only in its shop: st puts one of the region's school statuses on the creature
    that is out, or with foe, on the one it faces. One a fight, and it does not cost the turn: at the cost of a turn every
    one of them lowered the win rate against bosses (tools/sim/items.js). It still counts toward ITEM_CAP. */
 bulb:{n:'Riverroot Bulb',st:'wi_root',local:true,r:'reed',price:20,d:'Heals a little each turn for 4 turns. No swapping or fleeing while it holds. Plant it under somebody.'},
 button:{n:'Ancestor\u2019s Button',st:'an_ward',local:true,r:'cinder',price:24,d:'Defence up for 3 turns. Off a very old coat. The coat is still watching.'},
 fog:{n:'Bottled Marsh Chill',st:'ho_chill',foe:true,local:true,r:'gloam',price:28,d:'Chills the foe: slower, and hits softer. Uncork it facing away from you.'},
 jar:{n:'Storm in a Jar',st:'ch_scramble',foe:true,local:true,r:'ridge',price:32,d:'The foe misses more and sometimes muddles its orders, for 2 turns. The jar is doing most of the work.'},
 brace:{n:'Regulation Brace',st:'or_bulwark',local:true,r:'tallyholm',price:36,d:'Defence well up for 3 turns. Posture, enforced.'},
 stencil:{n:'Rune Stencil',st:'ru_inscribed',local:true,r:'inkfells',price:40,d:'Attack and aim up for 3 turns. Stay inside the lines.'},
 lens:{n:'Dream Lens',st:'dr_lucid',local:true,r:'lullmere',price:44,d:'Speed and aim up for 3 turns. Everything is slower on the other side. You are not.'},
 thimble:{n:'Red Thimble',st:'bl_rush',local:true,r:'heartmoor',price:48,d:'Attack far up for 3 turns, paid for in HP. It only asks for a little.'},
 pocket:{n:'Pocket of Nothing',st:'expose',foe:true,local:true,r:'nullreach',price:52,d:'Strips the foe of everything it has raised, and stops it raising more for 2 turns.'},
 noon:{n:'Noon in a Tin',st:'li_radiant',local:true,r:'candlecoast',price:56,d:'Attack and aim up for 3 turns. Open away from the eyes.'},
 shade:{n:'Loose Shadow',st:'sh_shroud',local:true,r:'veilwood',price:60,d:'Faster, and some hits miss, for 2 or 3 turns. The owner has not noticed yet.'}
};
const itemPriceAt=(k,lv)=>{const it=ITEMS[k];return it.wins?Math.max(it.price,Math.round(winPay(lv)*it.wins)):it.price};
/* KETTLE: the Get-well Kettle multiplies HP recovery and the energy sleep gives back by x for h hours. S.kettle is when it
   runs out; a second one adds its hours to the end. Its item text says both numbers. */
const KETTLE={x:5,h:6};
/* HAMPER: the Housewarming Hamper raises belly, joy and energy to this (Radiant starts at 70). Its item text says the number.
   Who gets one is in data/news.js: `gift` on a release's entry. */
const HAMPER={to:69};
const ITEM_CAP=3;     // items per fight, wild and boss alike
const ITEM_DROP=.1;   // chance a wild win also drops a Fen Salve
/* GILDED: the boss reward charm. Works like the Coax Charm with a far better rate, and on creatures the Coax
   Charm can't reach. Chance = base + share of HP missing × hp (+ .1 if it is not above your level), clamped to [min,max].
   One is awarded the first time each region's boss falls. Not sold. */
const GILDED={base:.55,hp:.4,min:.5,max:.98};
