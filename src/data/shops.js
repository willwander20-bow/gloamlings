/* ============ region shops ============
   One shop per region, open once the region is. Three shelves: Market (what the region grows, its own battle item, staples
   and charms), Pharmacy, and Specials (goods shipped from other regions).
   Stock is counted per shop and per day and comes back at local midnight. What is in, and how many, is drawn from the date
   and the shop, so it is the same however often the game is reopened. The rules run in js/shops.js.
   n: the sign · by: who keeps it · say: what they say, one a day · face: a portrait (js/portrait.js); Reedbank's keeper is the old Shop's heron. */
const SHOPS={
 reed:{n:'The Rush Stall',by:'A heron',face:null,say:['It sighs, and turns the bread to face you.','It looks at your glints. It looks at you. It sighs.','It has been standing on one leg since you got here.']},
 cinder:{n:'The Warm Shelf',by:'Grandmother Oska',face:{seed:'oska-kiln',parts:{age:'old',hair:'bun',hairCol:'#d6d2ca',beard:'none',cloth:'wrap',mood:'wry',head:'none',mark1:'none',mark2:'none'}},say:['Everything here is older than you. Mind the shelf.','Sit. Eat. Then buy something.','My mother sold that same pot. It came back.']},
 gloam:{n:'The Late Lantern',by:'Tobit Mire',face:{seed:'tobit-mire',parts:{age:'prime',hair:'wavy',beard:'stubble',cloth:'cloak',head:'hood',mood:'weary',mark1:'none',mark2:'none'}},say:['Open after dark. It is always a bit after dark.','Mind the step. There is no step. Mind it anyway.','The frog had the last one. I do not argue with the frog.']},
 ridge:{n:'Whatever Is Left',by:'Fizz Corrigan',face:{seed:'fizz-corrigan',parts:{age:'young',hair:'crest',hairCol:'rust',beard:'none',cloth:'vest',mood:'smirk',mark1:'paint',mark2:'earring',head:'none'}},say:['The wind restocked. Do not ask me with what.','Half off! Half of what is off, I could not tell you.','It was all in order this morning. Then there was a morning.']},
 tallyholm:{n:'Counter Number One',by:'Amberly Tock',face:{seed:'amberly-tock',parts:{age:'prime',hair:'bob',beard:'none',cloth:'coat',mood:'stern',mark1:'specs',mark2:'none',head:'none'}},say:['Take a ticket. There is nobody else. Take a ticket.','That is four left. It was five. I have written it down.','We close at midnight exactly. I will be counting.']},
 inkfells:{n:'Footnotes',by:'Lisbet Vellum',face:{seed:'lisbet-vellum',parts:{age:'prime',hair:'braid',hairCol:'ink',beard:'none',cloth:'robe',mood:'calm',mark1:'rune',mark2:'none',head:'none'}},say:['Read the label. Then read what the label is about.','See also: the shelf behind you.','That one is out of print. Out of stock. Same thing.']},
 lullmere:{n:'The Nodding Shelf',by:'Dorrie Plume',face:{seed:'dorrie-plume',parts:{age:'young',hair:'curly',beard:'none',cloth:'wrap',mood:'weary',mark1:'freckles',mark2:'none',head:'none'}},say:['You have bought this before. Or you will.','Is it Tuesday? It was Tuesday when I dozed off.','Take your time. I am taking mine.']},
 heartmoor:{n:'The Red Counter',by:'Marrick Sorrel',face:{seed:'marrick-sorrel',parts:{age:'prime',hair:'swept',hairCol:'#1b1512',beard:'goatee',cloth:'mantle',mood:'calm',mark1:'none',mark2:'none',head:'none'}},say:['Exact change, please. It knows.','No, that is beetroot. That one is also beetroot.','Fresh today. You can still hear it.']},
 nullreach:{n:'A Shop, Probably',by:'Nobody in particular',face:{seed:'nobody-shop',parts:{skin:'ash',age:'prime',hair:'buzz',beard:'none',cloth:'robe',mood:'calm',head:'hood',mark1:'none',mark2:'none'}},say:['The sign is blank. The prices are not.','You are the first today. There have been no days.','Nothing is on sale. It is very popular.']},
 candlecoast:{n:'The Long Noon',by:'Halvard Bright',face:{seed:'halvard-bright',parts:{age:'old',hair:'sidepart',beard:'full',cloth:'vest',mood:'smirk',mark1:'none',mark2:'none',head:'band'}},say:['We close at sunset. Come back in a month.','Hold it up to the light. Everyone does.','Shade is extra.']},
 veilwood:{n:'Behind You',by:'Somebody called Hush',face:{seed:'hush-behind',parts:{age:'young',hair:'long',hairCol:'#1b1512',beard:'none',cloth:'cloak',head:'hood',mood:'smirk',mark1:'none',mark2:'none'}},say:['I saw you looking at the truffles.','You did not get this from me. You got it from me yesterday.','The shop was over there a moment ago.']}
};
/* STOCK: how many of each a shop has in a day, [least, most]. Anything in `always` never runs out, in any shop, so a player who
   is stuck can always heal, eat and coax. miss: chance that one of the region's delicacy, dish or battle item is not in today.
   ship: what a special costs on top of its home price. ahead: how many specials may come from the next region, before it opens
   (more while only one region is open, when there is nowhere else for them to come from). */
const STOCK={always:['berry','charm','dab','salve'],
 kind:{staple:[3,5],hearty:[4,7],treat:[2,4],dish:[2,3],local:[1,2]},
 pharmacy:{tonic:[3,5],drop:[2,4],wick:[2,3],draught:[1,2]},
 miss:.5,specials:4,special:[1,2],ship:.25,ahead:{one:2,more:1}};
const CHARM_PRICE=25,BED_PRICE=160;
/* ROOM: how much the Den and the Pack hold, and the one expansion of each that every shop sells, in chain order.
   A Den expansion costs about what its region has paid by the time it is beaten, or more later on; a Pack one is small change.
   A save already over a limit keeps everything: it just can't add more. Gifts and Gilded Charms always fit in the Pack. */
const ROOM={
 den:{n:'Den expansion',start:10,add:[10,10,10,10,10,10,10,10,10,10,10],price:[400,1000,2000,3000,5000,7000,9000,11000,13000,16000,20000]},
 pack:{n:'Pack expansion',start:40,add:[10,10,10,10,15,15,15,15,20,20,20],price:[50,120,250,400,600,900,1200,1500,1800,2200,2600]}};
