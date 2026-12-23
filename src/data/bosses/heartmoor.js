/* Heartmoor (Blood, Lv 89-104). Regions 7 to 9 batch (C11). The ground has a pulse.
   Boss fields Blood only. Sub-bosses draw on the region pool: Blood, plus Dream and Void from the borders. */
BOSSES.heartmoor={
 boss:{n:'The Red Abbess',title:'Has counted every heartbeat on the moor',rank:'Warden of Heartmoor',
  portrait:{seed:8104,parts:{age:'old',head:'hood',cloth:'robe',clothCol:'school',mood:'stern',eyes:'narrow',brows:'heavy',beard:'none',mark1:'rune',mark2:'none',trim:'#c9a14a'}},
  team:[['sailfang',104],['thrummox',103],['tithewing',102]],glints:1145,
  line:'Every heart on this moor keeps time with mine. Yours is running a little fast.',
  lore:'Put a hand to the ground as a novice and felt it answer. Has not entirely taken the hand away.'},
 subs:[
  {n:'Reeve Brann',title:'Takes one tenth, and the receipt',rank:'Tithe-Reeve',
   portrait:{seed:8093,parts:{age:'prime',cloth:'vest',head:'none',mood:'smirk',beard:'moustache',mark1:'monocle',mark2:'none',hair:'sidepart'}},
   team:[['tithewing',93],['gulfmaw',92],['gloamgem',91]],glints:380,
   line:'Nothing personal. One tenth of everything, payable now. Your creatures count as everything.',
   lore:'Collects one tenth of everything and passes on nine tenths of that. The arithmetic gets thin towards the end.'},
  {n:'Old Hesketh',title:'Keeps time with the moor',rank:'Pulse-Keeper',
   portrait:{seed:8097,parts:{age:'old',cloth:'cloak',head:'band',mood:'calm',beard:'braided',mark1:'paint',mark2:'none',hair:'locs'}},
   team:[['thrummox',97],['nodwool',96],['lacuna',95]],glints:400,
   line:'Hear that? Boom, boom. The moor and I have kept this beat for forty years. Try to keep up.',
   lore:'Drums with the moor at dawn and dusk. Missed a beat once, years ago, and so did the moor.'},
  {n:'Corvina Vell',title:'Signs in red and reads the small print aloud',rank:'Oathbinder',
   portrait:{seed:8100,parts:{age:'prime',cloth:'mantle',head:'circlet',mood:'wry',eyes:'almond',beard:'none',mark1:'chinmark',mark2:'earring',hair:'braid',hairCol:'#1b1512'}},
   team:[['sailfang',100],['erasure',99],['ichorn',98]],glints:410,
   line:'Clause four: the loser carries the winner home. I would read clause five before you agree.',
   lore:'Writes the oaths that other people swear. Has never signed one and will not be drawn on why.'}
 ]
};
