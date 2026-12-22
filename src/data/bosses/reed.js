/* Reedbank (Wild, Lv 2-10). Boss and sub-boss written in the regions 1 to 3 batch (C9).
   Old Mudge keeps his name and his Wild team; the sub-boss draws from the Reedbank wild list. */
BOSSES.reed={
 boss:{n:'Old Mudge',title:'Elder of the Shallows',rank:'Boss of Reedbank',
  portrait:{seed:'old-mudge',parts:{age:'old',face:'round',hair:'bald',beard:'full',hairCol:'#d6d2ca',head:'hat',cloth:'coat',clothCol:'school',mood:'wry',mark1:'freckles',mark2:'none'}},
  team:[['sprig',10],['capling',9],['pipsprout',8]],glints:70,
  line:'Sit down a minute. The reeds have been watching you, and so have I. Let us see what you have grown.',
  lore:'Was asked to mind the shallows for an afternoon. Nobody came back to say the afternoon was over, and the frogs have started bringing problems.'},
 subs:[
  {n:'Pell Rushwick',title:'Keeper of the Low Ferry',rank:'Sub-boss',
   portrait:{seed:'pell-rushwick',parts:{age:'young',hair:'ponytail',beard:'none',cloth:'vest',head:'band',mood:'smirk',mark1:'paint'}},
   team:[['zipwing',6],['shellby',5]],glints:34,
   line:'The ferry is free. Getting off it costs a fight. Old Mudge says that is how you learn to swim.',
   lore:'Inherited the ferry, the rope and one rule about fares. Has never learned to swim and considers this private.'}
 ]
};
