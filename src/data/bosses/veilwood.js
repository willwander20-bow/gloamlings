/* Veilwood (Shadow, Lv 136-150). Regions 10 and 11 batch (C12). The last wood before the edge of the map:
   you were followed in and you will be followed out. Its people hide, mislead and stand in for each other.
   The boss fields Shadow only; sub-bosses draw from the region pool (Shadow plus Light and Void guests).
   lore is the character's short background line; the screens show line (first meeting), not lore. */
BOSSES.veilwood={
 boss:{n:'Corin Vesh',title:'The Understudy',rank:'Warden of Veilwood',
  portrait:{seed:'veilwood-corin',parts:{age:'prime',hair:'sidepart',hairCol:'#1b1512',cloth:'cloak',clothCol:'school',head:'none',mood:'wry',beard:'moustache',mark1:'none',mark2:'none'}},
  team:[['umbralisk',150],['ambushade',149],['fauxlith',148]],glints:1650,
  line:'The master of Veilwood could not make it. I will be standing in. I always am.',
  lore:'Nobody has met the true master of Veilwood. Corin has stood in for them for thirty years, and is starting to suspect there is no one to stand in for.'},
 subs:[
  {n:'Wren Ashby',title:'The Second Footstep',rank:'Veilwood sub-boss',
   portrait:{seed:'veilwood-wren',parts:{age:'young',head:'hood',cloth:'cloak',mood:'smirk',beard:'none',mark1:'freckles',mark2:'none'}},
   team:[['fauxlith',139],['nadirax',138],['wickle',137]],glints:570,
   line:'You heard me an hour ago. You decided it was your own echo.',
   lore:'Follows travellers in from the coast one step behind, matching every stride. Most never turn round.'},
  {n:'Mother Corvel',title:'Keeper of Lost Things',rank:'Veilwood sub-boss',
   portrait:{seed:'veilwood-corvel',parts:{age:'old',head:'hood',cloth:'stole',mood:'calm',beard:'none',mark1:'mole',mark2:'none'}},
   team:[['ambushade',142],['erasure',141],['candorel',140]],glints:580,
   line:'Everything that goes missing in the wood ends up with me. You will be no different.',
   lore:'Keeps a cottage full of lost gloves, lost keys and lost travellers. Gives back the gloves.'},
  {n:'Silvan Hatch',title:'The Signpost Man',rank:'Veilwood sub-boss',
   portrait:{seed:'veilwood-silvan',parts:{age:'old',hair:'curly',cloth:'vest',head:'hat',mood:'wry',beard:'goatee',mark1:'none',mark2:'none'}},
   team:[['umbralisk',144],['gulfmaw',143],['glimpsel',142]],glints:590,
   line:'This way. No, the other way. No, I was right the first time.',
   lore:'Repaints the Veilwood signposts every night. No two of them have ever pointed the same way twice.'},
  {n:'Dame Ysolde Marr',title:'Of the Unlit Hall',rank:'Veilwood sub-boss',
   portrait:{seed:'veilwood-ysolde',parts:{age:'prime',hair:'ponytail',cloth:'armour',head:'band',mood:'stern',beard:'none',mark1:'scar',mark2:'none'}},
   team:[['nadirax',147],['umbralisk',146],['meridawn',145]],glints:600,
   line:'Few reach the Hall. Fewer leave it remembering the way.',
   lore:'Guards the last road to the Understudy\'s hall. Has never seen its master either, and has stopped asking.'}
 ]
};
