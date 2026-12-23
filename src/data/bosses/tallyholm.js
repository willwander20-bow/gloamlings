/* Tallyholm (Order, Lv 46-58). Regions 4 to 6 batch (C10). The boss fields Order only; sub-bosses draw from
   Order and its neighbours' schools (Chaos, Hollow, Rune, Dream).
   D1 number pass: Provost Strand's team is trained (edge 1.08): untrained, a random party at Lv 58 beat her about 8 times in 10. */
BOSSES.tallyholm={
 boss:{n:'Provost Mirela Strand',title:'The Measured Hand',rank:'Region boss',portrait:{seed:'mirela-strand',parts:{age:'prime',hair:'bun',hairCol:'#1b1512',beard:'none',cloth:'robe',head:'circlet',mark1:'specs',mark2:'none',mood:'calm'}},
  team:[['mainspring',58],['tallywall',57],['mantissa',56]],edge:1.08,glints:640,
  line:'Everything in Tallyholm has its place. I have been looking for yours. It is outside.',
  lore:'Measured Tallyholm once, found it a hand’s width too long, and had it corrected.'},
 subs:[
  {n:'Clerk Imbry Fosse',title:'Keeper of the Queue',rank:'Sub-boss',portrait:{seed:'imbry-fosse',parts:{age:'old',hair:'sidepart',beard:'moustache',cloth:'vest',head:'none',mark1:'monocle',mark2:'none',mood:'weary'}},
   team:[['tallywall',50],['gloamgem',49],['voltmoth',48]],glints:210,
   line:'Take a number. Yours is four thousand one hundred and twelve. We are serving six.',
   lore:'Started the queue to find out what people were waiting for. It turned out to be the queue.'},
  {n:'Odile Marchbank',title:'Clockwright of the Third Bell',rank:'Sub-boss',portrait:{seed:'odile-marchbank',parts:{age:'prime',hair:'ponytail',hairCol:'#9c4a24',beard:'none',cloth:'wrap',head:'band',mark1:'freckles',mark2:'none',mood:'wry'}},
   team:[['mainspring',54],['barrowroot',53],['mantissa',52]],glints:226,
   line:'You are eleven seconds late. I can prove it, and I will.',
   lore:'Built the Third Bell because the first two disagreed. Now all three do, but by a known amount.'}
 ]
};
