/* Stormcrown Ridge (Chaos, Lv 33-45). Regions 4 to 6 batch (C10).
   Thane Orrin keeps his name and fields Chaos only. Chaos is thin below Lv 90 (Voltmoth and Cinderbun are its only
   second stages). D1 number pass: the second Voltmoth made fights long (20 rounds) and still lost 9 in 10, so the
   third slot is Zapbean and the team is trained (edge 1.25). Sub-bosses draw from the ridge's wild list. */
BOSSES.ridge={
 boss:{n:'Thane Orrin',title:'Thane of Stormcrown',rank:'Region boss',portrait:{seed:'orrin-thane',parts:{age:'old',hair:'long',hairCol:'#d6d2ca',beard:'braided',cloth:'mantle',head:'circlet',mark1:'scar',mood:'fierce'}},
  team:[['voltmoth',45],['cinderbun',44],['zapbean',43]],edge:1.25,glints:500,
  line:'The weather up here doesn\'t take turns. I\'ve always admired that about it.',
  lore:'Won the title in an argument with a thunderstorm. Both sides claim it, and they meet yearly to discuss it.'},
 subs:[
  {n:'Kestrel Vane',title:'Keeper of the Lightning Rod',rank:'Sub-boss',portrait:{seed:'kestrel-vane',parts:{age:'young',hair:'swept',hairCol:'frost',beard:'none',cloth:'coat',head:'none',mark1:'paint',mark2:'earring',mood:'smirk'}},
   team:[['voltmoth',37],['cinderfox',36],['zipwing',35]],glints:158,
   line:'I stand on the highest rock in every storm. On purpose. Ask me why after.',
   lore:'Has been struck by lightning eleven times and describes nine of them as useful.'},
  {n:'Brannoch Hale',title:'Avalanche Warden',rank:'Sub-boss',portrait:{seed:'brannoch-hale',parts:{age:'prime',hair:'crop',hairCol:'#3a2618',beard:'full',cloth:'armour',head:'hood',mark1:'none',mark2:'none',mood:'stern'}},
   team:[['cinderfox',41],['murkowl',40],['zipwing',39]],glints:174,
   line:'Every rock on this ridge is waiting for a reason to fall. Don\'t be the reason.',
   lore:'Speaks softly for a living. Once sneezed in spring, and there is a valley named after it.'}
 ]
};
