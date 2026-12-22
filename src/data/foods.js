/* ============ foods (2.0) ============ */
/* Three staples sold everywhere, then three foods per region: a hearty one (mostly belly), a delicacy (mostly joy)
   and a dish that heals (k:'dish', see DISH below).
   r: the region that grows it (its market sells it once the region is open; wild fights there can drop it).
   k: 'staple', 'hearty', 'treat' or 'dish'. Prices and meter values are placeholders for the final number pass.
   Who likes what lives in data/tastes.js. */
const FOOD={
 berry:{n:'Fenberry',i:'🫐',k:'staple',belly:22,joy:2,price:6,d:'Plain, reliable, slightly tart.'},
 stew:{n:'Hearty Stew',i:'🍲',k:'staple',belly:44,joy:4,price:18,d:'Fills the belly and the silence.'},
 bun:{n:'Honey Bun',i:'🥮',k:'staple',belly:10,joy:18,price:12,d:'Mostly a mood.'},
 reedLoaf:{n:'Cattail Loaf',i:'🍞',r:'reed',k:'hearty',belly:36,joy:5,price:12,d:'Baked from reeds. Tastes like a riverbank, in a good way.'},
 reedComb:{n:'Wild Honeycomb',i:'🍯',r:'reed',k:'treat',belly:14,joy:18,price:16,d:'Wild bees, wild prices, wilder looks from the bees.'},
 reedDish:{n:'Mint and Minnow Salad',i:'🥗',r:'reed',k:'dish',dish:'flat',belly:30,joy:12,price:24,d:'Mostly leaves. The minnow is a garnish and knows it.'},
 cinderBake:{n:'Hearthstone Bake',i:'🥧',r:'cinder',k:'hearty',belly:38,joy:5,price:14,d:'Cooked on a stone that has been warm for nine hundred years.'},
 cinderPepper:{n:'Ember Pepper',i:'🌶️',r:'cinder',k:'treat',belly:14,joy:19,price:18,d:'An old family recipe. The family were mostly volcanoes.'},
 cinderDish:{n:'Hearthside Pot',i:'🥘',r:'cinder',k:'dish',dish:'share',belly:30,joy:12,price:28,d:'One pot, the whole family, no arguing at the table.'},
 gloamBroth:{n:'Marsh Broth',i:'🥣',r:'gloam',k:'hearty',belly:40,joy:5,price:16,d:'Thick, grey, and better than it looks. It would have to be.'},
 gloamPlum:{n:'Gloam Plum',i:'🍇',r:'gloam',k:'treat',belly:15,joy:20,price:20,d:'Ripens by lantern light. Best eaten after dark.'},
 gloamDish:{n:'Lantern Curry',i:'🍛',r:'gloam',k:'dish',dish:'hungry',belly:30,joy:12,price:32,d:'Finds the hollow place and sits in it.'},
 ridgeJerky:{n:'Stormcrown Jerky',i:'🥓',r:'ridge',k:'hearty',belly:40,joy:6,price:18,d:'Dried by lightning. Chewy in an exciting way.'},
 ridgeZing:{n:'Zing Drop',i:'🍬',r:'ridge',k:'treat',belly:15,joy:21,price:22,d:'Fizzes, then changes flavour halfway through. Nobody is sure to what.'},
 ridgeDish:{n:'Forked Noodles',i:'🍜',r:'ridge',k:'dish',dish:'dice',belly:30,joy:12,price:36,d:'You get what you get, and you get it all at once.'},
 tallyBread:{n:'Tally Flatbread',i:'🫓',r:'tallyholm',k:'hearty',belly:42,joy:6,price:20,d:'Scored into exact squares. Breaking it unevenly is frowned upon.'},
 tallyBiscuit:{n:'Ledger Biscuit',i:'🍪',r:'tallyholm',k:'treat',belly:15,joy:22,price:25,d:'Twelve crumbs exactly. Somebody counted.'},
 tallyDish:{n:'Audited Lunch',i:'🍱',r:'tallyholm',k:'dish',dish:'third',belly:30,joy:12,price:40,d:'Eleven compartments, all accounted for. It rounds you up.'},
 inkMash:{n:'Inkroot Mash',i:'🍠',r:'inkfells',k:'hearty',belly:42,joy:6,price:22,d:'Stains the tongue a scholarly blue.'},
 inkCandy:{n:'Glyph Candy',i:'🍭',r:'inkfells',k:'treat',belly:15,joy:22,price:28,d:'Each one spells a word. Most of the words are rude.'},
 inkDish:{n:'Annotated Pancakes',i:'🥞',r:'inkfells',k:'dish',dish:'later',belly:30,joy:12,price:44,d:'The syrup says "continued overleaf".'},
 lullDumpling:{n:'Drowsy Dumplings',i:'🥟',r:'lullmere',k:'hearty',belly:44,joy:6,price:24,d:'Eat three and wake up somewhere comfortable.'},
 lullPudding:{n:'Moonmilk Pudding',i:'🍮',r:'lullmere',k:'treat',belly:16,joy:23,price:30,d:'Tastes of whatever you dreamt last night. Results vary.'},
 lullDish:{n:'Featherbed Cake',i:'🍰',r:'lullmere',k:'dish',dish:'drowsy',belly:30,joy:12,price:48,d:'Soft enough to sleep on. Several have.'},
 heartRoast:{n:'Moorbeet Roast',i:'🥩',r:'heartmoor',k:'hearty',belly:44,joy:7,price:26,d:'Red all the way through. The moor approves.'},
 heartCherry:{n:'Pulse Cherry',i:'🍒',r:'heartmoor',k:'treat',belly:16,joy:23,price:32,d:'Beats faintly. Eat it before it gets attached.'},
 heartDish:{n:'Last Pulse Ragu',i:'🍝',r:'heartmoor',k:'dish',dish:'last',belly:30,joy:12,price:52,d:'Tastes of iron and stubbornness.'},
 nullBowl:{n:'Nullgrain Bowl',i:'🍚',r:'nullreach',k:'hearty',belly:46,joy:7,price:28,d:'Tastes of nothing at all and fills you right up.'},
 nullCream:{n:'Quiet Cream',i:'🍦',r:'nullreach',k:'treat',belly:16,joy:24,price:34,d:'A cone of nothing in particular. Somehow the best thing all week.'},
 nullDish:{n:'Waffle of Holes',i:'🧇',r:'nullreach',k:'dish',dish:'joyless',belly:30,joy:0,price:56,d:'All of the holes, none of the waffle.'},
 candleFish:{n:'Sun-Crisp Fish',i:'🐟',r:'candlecoast',k:'hearty',belly:46,joy:7,price:30,d:'Cooked by the late sun, which took its time.'},
 candleMelon:{n:'Glowmelon Slice',i:'🍉',r:'candlecoast',k:'treat',belly:16,joy:24,price:36,d:'Glows faintly. So will you, briefly.'},
 candleDish:{n:'Clearlight Fondue',i:'🫕',r:'candlecoast',k:'dish',dish:'clear',belly:30,joy:12,price:60,d:'Everything looks better from this side of the cheese.'},
 veilMush:{n:'Veilcap Mushrooms',i:'🍄',r:'veilwood',k:'hearty',belly:48,joy:7,price:32,d:'Picked in the dark by someone you never saw.'},
 veilTruffle:{n:'Nightshade Truffle',i:'🍫',r:'veilwood',k:'treat',belly:16,joy:25,price:38,d:'Nobody admits to selling it. Everyone admits to buying it.'},
 veilDish:{n:'Midnight Skewers',i:'🍢',r:'veilwood',k:'dish',dish:'night',belly:30,joy:12,price:64,d:'By day it is just a stick with secrets.'}
};
/* The healing dishes. FOOD[k].dish names the rule, one per region, taken from its school. Shares are of max HP.
   A dish heals only if there is room for all of it (Belly at `room` or lower), and never heals a Worn out creature.
   Dishes sit outside tastes: no species loves, likes, dislikes or is poisoned by one, and nothing is learned from it.
   They are bought at the region's market and never drop. The rules run in js/dishes.js. */
const DISH={room:70,
 flat:{hp:10},                        // Wild: the same handful for everyone, in plain HP
 share:{heal:.14,others:.05},         // Ancestral: the party eats together
 hungry:{heal:.3,belly:50},           // Hollow: only with Belly under this
 dice:{min:.01,max:.35},              // Chaos: a roll every time
 third:{steps:3},                     // Order: up to the next even step
 later:{heal:.1,win:.14},             // Rune: the rest after the eater's next win
 drowsy:{heal:.28,energy:20},         // Dream: costs energy
 last:{heal:.35,under:.3},            // Blood: only under this share of HP
 joyless:{heal:.28,joy:15},           // Void: costs joy
 clear:{lift:50},                     // Light: no HP; lifts energy and joy to at least this, clears Groggy
 night:{day:.14,night:.26}            // Shadow: better after dark
};
/* The five 1.x snacks, converted on load to the nearest new food of their old element's school, keeping the name where
   a new food has it: Ember to Ancestral (Ember Pepper), Moss to Wild (Wild Honeycomb), Tide to Hollow (Marsh Broth),
   Spark to Chaos (Zing Drop, same name), and Gloam Plum stays Gloam Plum (its name outranks Dusk's move to Shadow). */
const OLD_SNACK={snEmber:'cinderPepper',snMoss:'reedComb',snTide:'gloamBroth',snSpark:'ridgeZing',snDusk:'gloamPlum'};
/* What each reaction does on top of the food's own belly and joy (dislike and poison give none of the food's joy). Floors stop a bad meal from pushing a meter below a
   recoverable level (it never lifts a value already below the floor). Poison fills only `belly`, not the food's own value. */
const TASTE_FX={
 love:{joy:14,bond:3,lbl:'Loves',i:'💗'},
 like:{joy:6,bond:1,lbl:'Likes',i:'🙂'},
 neutral:{joy:0,bond:.6,lbl:'Neutral',i:'·'},
 dislike:{joy:-10,bond:-1,floor:20,lbl:'Dislikes',i:'😖'},
 poison:{belly:5,joy:-15,energy:-15,bond:-4,floor:20,lbl:'Poison',i:'☠️'}
};
const FOOD_DROP=.25;/* chance a won wild fight drops one of the region's foods */
