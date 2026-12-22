/* Lullmere (Dream, Lv 73-88). Regions 7 to 9 batch (C11). A lake that is never quite where you left it.
   Boss fields Dream only. Sub-bosses draw on the region pool: Dream, plus Order, Blood and Void from the borders.
   D1 number pass: Mother Lull's team is trained (edge 1.05): once Dream fights sped up, a random party at Lv 88 beat her about 3 times in 4. */
BOSSES.lullmere={
 boss:{n:'Mother Lull',title:'Keeper of the Wandering Lake',rank:'Warden of Lullmere',
  portrait:{seed:7088,parts:{age:'old',head:'hood',cloth:'robe',clothCol:'school',mood:'calm',eyes:'hooded',skin:'dusk',hairCol:'#d6d2ca',hair:'long',beard:'none',mark1:'paint',mark2:'none'}},
  team:[['mirajack',88],['nodwool',87],['gloamgem',86]],edge:1.05,glints:970,
  line:'The lake has moved again. It does that when someone is about to lose. Shall we find out who?',
  lore:'Sang the lake to sleep once and has been responsible for it ever since. It wanders when she does not finish the verse.'},
 subs:[
  {n:'Ferryman Odo',title:'Rows to wherever the shore went',rank:'Ferrywarden',
   portrait:{seed:7077,parts:{age:'prime',cloth:'coat',head:'hat',mood:'weary',beard:'full',mark1:'none',mark2:'earring'}},
   team:[['mainspring',77],['gloamgem',76],['nodwool',75]],glints:320,
   line:'The ferry runs on time. The lake does not. One of us is going to have to give.',
   lore:'Keeps to a timetable on a lake that will not. Arrives exactly on time at places that have left.'},
  {n:'Wendle Nodd',title:'Counts the sheep so you do not have to',rank:'Night Tallier',
   portrait:{seed:7081,parts:{age:'young',cloth:'wrap',head:'none',mood:'smirk',eyes:'round',mark1:'freckles',mark2:'specs',beard:'none'}},
   team:[['nodwool',81],['tallywall',80],['mirajack',79]],glints:335,
   line:'Four hundred and twelve. Four hundred and thirteen. You, I suppose, are four hundred and fourteen.',
   lore:'Counts sheep for people who are too busy to. Has not slept since taking the job, and finds this funny on the whole.'},
  {n:'Merrin Dozing',title:'Undefeated, and mostly asleep',rank:'Sleepwalker',
   portrait:{seed:7084,parts:{age:'prime',cloth:'stole',head:'band',mood:'weary',eyes:'hooded',hair:'wavy',hairCol:'plum',beard:'none',mark1:'none',mark2:'none'}},
   team:[['mirajack',84],['gloamgem',83],['lacuna',82]],glints:345,
   line:'Mm? No, carry on. I fight better like this. Nobody has worked out why.',
   lore:'Entered a tournament by accident, asleep, and won it. Has been afraid to wake up in case it stops working.'}
 ]
};
