/* The Inkfells (Rune, Lv 59-72). Regions 4 to 6 batch (C10). The boss fields Rune only, never Backlink (that stays
   Kessel's one-time gift), so Rune's pool below Lv 90 is Scrivlet, Marginalia and Signet. She fields two Marginalia; Scrivlet in that slot tested much softer. Sub-bosses draw from
   Rune and its neighbours' schools (Chaos, Order).
   D1 number pass: Ysolde's team is trained (edge 1.08): untrained, a random party at Lv 72 beat her about 8 times in 10. */
BOSSES.inkfells={
 boss:{n:'Archivist Ysolde Thorne',title:'Keeper of the Written Hills',rank:'Region boss',portrait:{seed:'ysolde-thorne',parts:{age:'old',hair:'long',hairCol:'ink',beard:'none',cloth:'stole',head:'hood',mark1:'rune',mark2:'none',mood:'smirk'}},
  team:[['signet',72],['marginalia',71],['marginalia',70]],edge:1.08,glints:790,
  line:'Every stone here was carved by someone who lost to me. There is a blank one with your name pencilled in.',
  lore:'Reads the hills in order, one a day, and is on her third time through. The endings have started to change.'},
 subs:[
  {n:'Wren Ashlock',title:'Taker of Rubbings',rank:'Sub-boss',portrait:{seed:'wren-ashlock',parts:{age:'young',hair:'curly',hairCol:'#5c3b22',beard:'none',cloth:'coat',head:'hat',mark1:'freckles',mark2:'none',mood:'smirk'}},
   team:[['marginalia',62],['voltmoth',61],['murkowl',60]],glints:258,
   line:'Hold still. I\'m copying the rude bits first, then you.',
   lore:'Collects rubbings of every rude stone in the fells for a book that no printer has agreed to print.'},
  {n:'Brother Cadmus Vell',title:'Monk of the Margins',rank:'Sub-boss',portrait:{seed:'cadmus-vell',parts:{age:'prime',hair:'bald',beard:'goatee',cloth:'robe',head:'none',mark1:'paint',mark2:'none',mood:'calm'}},
   team:[['signet',66],['tallywall',65],['voltmoth',64]],glints:274,
   line:'I have annotated your whole party. It is mostly question marks.',
   lore:'Took a vow of silence and has been working around it in the margins ever since.'},
  {n:'Sabine Overleaf',title:'Bearer of the Unbroken Seal',rank:'Sub-boss',portrait:{seed:'sabine-overleaf',parts:{age:'prime',hair:'braid',hairCol:'plum',beard:'none',cloth:'cloak',head:'circlet',mark1:'chinmark',mark2:'earring',mood:'stern'}},
   team:[['marginalia',69],['tallywall',68],['signet',67]],glints:286,
   line:'My seal has never been broken. I am told yours has a hinge.',
   lore:'Carries a sealed letter she has never opened. It is addressed to her.'}
 ]
};
