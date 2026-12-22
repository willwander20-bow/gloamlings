/* The Nullreach (Void, Lv 105-120). Regions 7 to 9 batch (C11). Nothing for miles, and it is listening.
   Boss fields Void only. Sub-bosses draw on the region pool: Void and its five neighbours' schools.
   D1 number pass: Margrave Null's team is trained (edge 1.2): Void has one stage-3 below Lv 120, and untrained he lost 9 in 10. */
BOSSES.nullreach={
 boss:{n:'Margrave Null',title:'Rules a great deal of nothing',rank:'Warden of the Nullreach',
  portrait:{seed:9120,parts:{age:'old',head:'circlet',cloth:'mantle',clothCol:'school',mood:'weary',eyes:'hooded',skin:'ash',hair:'bald',beard:'none',mark1:'none',mark2:'none',trim:'#b8bcc4'}},
  team:[['nadirax',120],['gulfmaw',119],['erasure',118]],edge:1.2,glints:1320,
  line:'Listen. That is the sound of everyone who came out here before you. Exactly.',
  lore:'Was granted the largest estate on the continent by someone with a sense of humour. Has kept it immaculate.'},
 subs:[
  {n:'Mapmaker Quill',title:'Has charted the whole Nullreach. The map is blank.',rank:'Surveyor',
   portrait:{seed:9108,parts:{age:'prime',cloth:'coat',head:'hat',mood:'wry',beard:'stubble',mark1:'specs',mark2:'none'}},
   team:[['tidehollow',108],['candorel',107],['lacuna',106]],glints:440,
   line:'It is accurate. There is nothing there. I checked twice and the second time there was less.',
   lore:'Set out to draw the edge of the Nullreach and has not found one. Returns now and then for more paper, and never needs ink.'},
  {n:'Piers Absent',title:'Present on the register, absent in person',rank:'Roll-Caller',
   portrait:{seed:9111,parts:{age:'young',cloth:'wrap',head:'hood',mood:'calm',eyes:'wide',beard:'none',mark1:'none',mark2:'none',skin:'grave'}},
   team:[['absentee',111],['umbralisk',110],['gulfmaw',109]],glints:455,
   line:'I marked you here before you arrived. Do not make me cross you out.',
   lore:'Calls the register every morning to an empty field. Some mornings somebody answers.'},
  {n:'The Unnamed',title:'Left their name somewhere out here',rank:'Hermit',
   portrait:{seed:9114,parts:{age:'old',cloth:'cloak',head:'none',mood:'fierce',beard:'full',mark1:'scar',mark2:'none',hair:'long'}},
   team:[['hoarmourn',114],['erasure',113],['sailfang',112]],glints:465,
   line:'If you find a name lying about, it is probably mine. You will have to beat me for it.',
   lore:'Put a name down for a moment to pick something up. Remembers what they picked up.'},
  {n:'Sir Vacant',title:'Guards the gate to nothing, very well',rank:'Gatekeeper',
   portrait:{seed:9117,parts:{age:'prime',cloth:'armour',head:'none',mood:'stern',beard:'goatee',mark1:'scar',mark2:'none',hair:'crop'}},
   team:[['ambushade',117],['fauxlith',116],['wickle',115]],glints:480,
   line:'None shall pass. There is nothing beyond this gate, mind. It is the principle.',
   lore:'Was told to guard the gate until relieved. The wall it belonged to has gone. The gate is in excellent condition.'}
 ]
};
