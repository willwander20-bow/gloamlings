/* ============ points of interest ============
   What a region has to visit besides its fights. A new feature goes here, run by somebody who lives there, rather than on a
   tab or a screen of its own. The region sheet (js/screens/map.js) lists a region's shop first, then these.
     n     the sign; by: who runs it; d: one line about it
     face  a portrait (js/portrait.js); say: what they say, one a day
     open  is it open yet; until then the row says `shut`
     due   something there is waiting for the player: a dot on Trials, on the map and on the row
     go    opens it */
const PLACES={
 gloam:[{id:'breeder',n:'The Broody House',by:'Nan Puddock',d:'Two go in. Some time later, an egg.',shut:'Opens once the Warden here is beaten',
  face:{seed:'nan-puddock',parts:{age:'old',hair:'curly',hairCol:'#d6d2ca',beard:'none',cloth:'wrap',mood:'wry',head:'none',mark1:'specs',mark2:'mole'}},
  say:['I change the straw and I mind my business.','You would be surprised who asks for the quiet room.','I had a frog book in last week. On its own. I did not ask.'],
  open:()=>breedOpen(),due:()=>S.nestSeen!==2||nestReady(),go:()=>breederSheet()}]
};
