/* Candlecoast (Light, Lv 121-135). Regions 10 and 11 batch (C12). The coast where the sun sets late: lighthouses,
   customs houses and a sundial chapel, run by people who cannot abide a lie. The boss fields Light only;
   sub-bosses draw from the region pool (Light plus Hollow, Void and Shadow guests). lore is the character's
   short background line; the screens show line (first meeting), not lore.
   D1 number pass: Solenne Vey's team is trained (edge 1.2): Light has one final-stage creature, and untrained she lost 9 in 10, softer than her own last sub-boss. */
BOSSES.candlecoast={
 boss:{n:'Solenne Vey',title:'The Lamplighter',rank:'Warden of Candlecoast',
  portrait:{seed:'candlecoast-solenne',parts:{age:'prime',hair:'long',hairCol:'#c9a25e',head:'circlet',cloth:'mantle',clothCol:'school',mood:'calm',beard:'none',mark1:'none',mark2:'earring'}},
  team:[['meridawn',135],['cindergourd',134],['moonmoth',133]],edge:1.2,glints:1490,
  line:'Nothing stays hidden here for long. Let us see what you really are.',
  lore:'Lights every lamp on the coast at dusk, which here is very late. Can tell a lie by the shadow it throws.'},
 subs:[
  {n:'Pell Marrow',title:'Keeper of the Low Light',rank:'Candlecoast sub-boss',
   portrait:{seed:'candlecoast-pell',parts:{age:'old',beard:'full',head:'hat',cloth:'coat',mood:'weary',mark1:'none',mark2:'none'}},
   team:[['tidehollow',124],['candorel',123],['moonmoth',122]],glints:510,
   line:'Lamp\'s been lit since four. Sun\'s still up. Neither of us is going home.',
   lore:'Has kept the Low Light for forty years. It has never once been dark when he lit it.'},
  {n:'Odile Fenn',title:'Assessor of the Salt House',rank:'Candlecoast sub-boss',
   portrait:{seed:'candlecoast-odile',parts:{age:'prime',hair:'bun',cloth:'vest',mood:'stern',beard:'none',mark1:'specs',mark2:'none'}},
   team:[['meridawn',127],['gulfmaw',126],['nadirax',125]],glints:520,
   line:'Declare everything. I will know if you don\'t, and so will the window.',
   lore:'Weighs every cargo that lands on the coast, and every excuse that comes with it. The excuses come out lighter.'},
  {n:'Brother Ansel Day',title:'Of the Long Afternoon',rank:'Candlecoast sub-boss',
   portrait:{seed:'candlecoast-ansel',parts:{age:'prime',hair:'bald',cloth:'robe',head:'none',mood:'calm',beard:'stubble',mark1:'none',mark2:'none'}},
   team:[['umbralisk',129],['cindergourd',128],['wickle',127]],glints:530,
   line:'The dial says it is still noon. It has said so since Tuesday. Shall we?',
   lore:'Tends the sundial chapel on the point, where the shadow of the gnomon has not moved in living memory.'},
  {n:'Captain Isaut Brack',title:'Pilot of the Glasswater',rank:'Candlecoast sub-boss',
   portrait:{seed:'candlecoast-isaut',parts:{age:'prime',hair:'braid',head:'hat',cloth:'coat',clothCol:'#3a3f5c',mood:'smirk',beard:'none',mark1:'scar',mark2:'earring'}},
   team:[['nadirax',132],['hoarmourn',131],['meridawn',130]],glints:540,
   line:'I have never lied to a ship. I only never told one where the rocks were.',
   lore:'Guides ships through the Glasswater shallows by lamplight, for a fee. Has a reputation, and calls it accurate.'}
 ]
};
