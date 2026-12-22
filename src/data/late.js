/* ============ the late game: Elders, expeditions, the Night Road ============
   Expeditions open with region 3 (TRIP.slots); the other two once LATE.pieces Wardens are beaten, as region 7 does. The rules run in js/traits.js (in a fight),
   js/elders.js, js/trips.js and js/road.js; every number is here. tools/sim/late.js measures them, tools/late-check.js guards them. */
const LATE={pieces:6};
/* ---- traits: what makes an old one fight differently ----
   Fields the fight reads (js/traits.js): rage: Attack steps gained once, at half HP · hide: braces every nth round ·
   memory: a move used twice running does this share · mend:[every nth round, share of max HP] · slow: Speed multiplier · out: damage multiplier */
const TRAITS={
 scars:{n:'Old Scars',rage:2,d:'At half HP its Attack jumps. Finish it quickly after that.',go:'{n} has been here before. It gets serious.'},
 hide:{n:'Stone Hide',hide:3,d:'It braces every third round. Save your big hits, or bring something that pierces.',go:'{n} settles its weight and braces.'},
 memory:{n:'Long Memory',memory:.5,d:'The same move twice in a row only does half. Mix them up.',go:'{n} has seen that one.'},
 breath:{n:'Deep Breath',mend:[3,.1],d:'It gets its breath back every third round. Don’t let it settle in.',go:'{n} breathes in for a very long time.'},
 weight:{n:'Slow and Certain',slow:.2,out:1.3,d:'It nearly always goes last, and hits hard enough not to mind.'}
};
/* ---- Elders ---- one in 1/chance wanders in region 7 and up, and never more than `pity` wanders apart. edge: HP, Attack and Defence.
   Its level is your strongest's, kept inside the region's own range, plus lv.
   xp and gl: how many ordinary wins it is worth. loot: weights. They can't be coaxed. */
const ELDER={from:7,chance:.1,pity:13,edge:1.15,lv:1,xp:5,gl:3,loot:{gilded:7,draught:18,tonic:45,wick:30}};
const ELDER_SAY=['It looks you over, the way a door looks at weather.','It was old when I was young, and I was never young.','I would take my hat off, but I am using both hands to hold on to it.','Mind your manners. It has outlived better ones.'];
/* ---- expeditions ---- len: hours away, how many ordinary wins' XP that is worth, local foods brought back, chance of a supply
   (local: that region's own battle item), and what it costs: a share of max HP for a creature at the region's top level, belly, energy.
   HP costs more the further it is below that level (tripHard in js/trips.js), less in its school's own region (homeHp), and more or less
   when the region's school is strong or weak against it (strong, weak).
   swing: a trip costs this much more or less than the estimate, rolled as it leaves. Run out of anything and it has to turn back: no
   prizes, and it loses joy and bond (fail).
   home: XP bonus in its school's own region. outgrown: share of the XP and glints from a region whose top level it is over.
   above: it learns from foes at most this many levels over its own. slots: how many can be out at once: one more as each region opens. */
const TRIP={slots:[3,6,9],home:1.25,outgrown:1/4,above:10,gl:.3,swing:.25,homeHp:.8,strong:1.25,weak:.85,easy:.35,fail:{joy:50,bond:15},
 len:{short:{n:'A short walk',h:2,wins:3,food:1,find:.12,hp:.15,belly:12,energy:12},day:{n:'A day out',h:6,wins:8,food:2,find:.3,hp:.35,belly:25,energy:25},far:{n:'A long way',h:12,wins:14,food:4,find:.55,hp:.55,belly:40,energy:40}},
 loot:{local:45,salve:30,charm:20,tonic:22,wick:8}};
/* What happened out there, one line per trip. {n} is its name. */
const TRIP_TALE={
 reed:['{n} followed a heron all day. The heron never noticed. {n} considers this a win.','{n} fell in twice and got out three times. Nobody can explain the third.','{n} sat very still in the reeds until something sat on it.'],
 cinder:['{n} found the warmest rock in Cinder Flats and defended it from everyone.','{n} was given soup by somebody’s grandmother, and then by everybody else’s.','{n} walked across a hot bit. It will not be discussing the walk.'],
 gloam:['{n} followed a lantern into the marsh, then followed a better one out.','{n} heard a bell under the water and rang back.','{n} met a very old frog. They did not speak. It went well.'],
 ridge:['{n} was struck by lightning a little bit. It says it is fine. Its fur is standing up.','{n} raced a cloud along Stormcrown Ridge and came second.','{n} shouted off a cliff and is still waiting for the answer.'],
 tallyholm:['{n} queued for four hours. There was nothing at the front. It was a lovely queue.','{n} walked on the grass in Tallyholm. There is now a form about it.','{n} was counted, stamped, and politely returned.'],
 inkfells:['{n} read a rude word off a standing stone and has been saying it all the way home.','{n} came back with writing on it. It says "this way up".','{n} leaned on a very old inscription. It means something different now.'],
 lullmere:['{n} dreamt it went to Lullmere, woke up in Lullmere, and isn’t sure about the walk back.','{n} rowed across the lake. The other side had left.','{n} slept in a field of sheep and was counted.'],
 heartmoor:['{n} walked in time with the moor for a while, then found it could not stop.','{n} was charged a toll of one tenth. It left them a tenth of a stick.','{n} listened to the ground all day. It says the ground is worried about you.'],
 nullreach:['{n} went out to look at nothing. There was more of it than expected.','{n} left a trail of pebbles. Something tidied them up behind it.','{n} shouted hello into the Nullreach, and somebody shouted "no".'],
 candlecoast:['{n} watched the sun not set. It took eight hours.','{n} helped with a lamp on Candlecoast and has been insufferable since.','{n} found a boat with nobody in it, and waved to be safe.'],
 veilwood:['{n} was followed the whole way. It turned round once. They both apologised.','{n} asked a signpost the way. The signpost asked it back.','{n} came home from Veilwood with two shadows. One has since left.']
};
/* It had to turn back. why: what ran out. */
const TRIP_FAIL={hp:['{n} met something bigger than it expected, and then the something’s mother.','{n} came home on three legs. It has all four. It just wants you to know how it was.'],
 belly:['{n} ran out of food halfway and ate the map.','{n} followed a smell for two hours. It was a boot.'],
 energy:['{n} lay down for a minute. It was found by a farmer.','{n} got as far as the first hill and had words with it.']};
const TRIP_FIND='It also had something in its mouth: {x}.';
/* ---- the Night Road ----
   Fights in a row, each a step. No rest between them: HP carries over and nothing heals but what you pick up. After each step you choose one
   boost of three, then walk on or go home. Going home pays the whole pot, falling pays `fall` of it.
   lv: the first foe's level against your strongest, then up `per` a step. edge: foes' extra HP, Attack and Defence per step.
   steep: after step 20, this much more edge every step, so no walk lasts for ever.
   guard: every nth step an old one waits, with a companion. xp:[a,b]: step n adds (a + b × n) wins of XP to the pot, for everyone who walked. */
const ROAD={lv:-9,per:.6,edge:.008,steep:[20,.03],guard:{every:5,edge:1.05,pot:2},xp:[.6,.05],gl:.7,fall:.5,items:3,cost:{belly:2,energy:3},
 gifts:{5:{tonic:1,wick:1},10:{gilded:1},15:{draught:2},20:{gilded:1},25:{draught:3},30:{gilded:2}}};
/* The boosts. w: how often each is offered · max: how many times it can be taken · one: works at once instead of for the whole road.
   Fields the fight reads, one per copy: out, own, first, low (damage) · in (damage taken) · spd · drain (share of damage dealt that heals). */
const BOONS={
 whet:{n:'Whetstone',ic:'swords',w:10,max:5,out:.12,d:'Everyone hits 12% harder.'},
 coat:{n:'Borrowed Coat',ic:'bulwark',w:10,max:4,in:.1,d:'Everyone takes 10% less damage.'},
 boots:{n:'Somebody’s Boots',ic:'rush',w:7,max:3,spd:.15,d:'Everyone is 15% faster.'},
 crest:{n:'School Crest',ic:'book',w:8,max:3,own:.2,d:'Moves of a creature’s own school hit 20% harder.'},
 blow:{n:'First Word',ic:'bolt',w:8,max:2,first:.6,d:'Each creature’s first hit in a fight does 60% more.'},
 spite:{n:'Spite',ic:'frenzy',w:7,max:2,low:.4,d:'Under a third HP, everyone hits 40% harder.'},
 thirst:{n:'Night Thirst',ic:'love',w:6,max:2,drain:.1,d:'Damage you deal heals the one dealing it by a tenth.'},
 fire:{n:'Travelling Fire',ic:'flame',w:7,max:2,rest:.06,d:'Everyone standing gets 6% HP back after each step.'},
 wind:{n:'Second Wind',ic:'mist',w:6,max:2,save:1,d:'The next time one of yours would faint, it stays up at 25% HP. Works once.'},
 broth:{n:'Roadside Broth',ic:'stew',w:12,one:1,heal:.3,d:'Everyone standing gets 30% HP back, right now.'},
 ember:{n:'Kept Ember',ic:'wick',w:14,one:1,revive:.4,d:'Brings back one who fell, at 40% HP.'},
 purse:{n:'Dropped Purse',ic:'gilded',w:5,one:1,purse:.2,d:'The pot grows by a fifth, right now.'},
 dare:{n:'The Dare',ic:'eye',w:5,one:1,dare:[4,2.5],d:'The next fight is 4 levels higher and pays two and a half times as much.'},
 coin:{n:'Coin in the Road',ic:'dice',w:5,one:1,coin:[.35,.2],d:'Heads, the pot grows by a third. Tails, everyone standing loses a fifth of their HP. It is a fair coin. I checked.'}
};
const ROAD_SAY=['It is only here after dark. It is always after dark somewhere.','I will wait at this end. Somebody has to hold the lamp.','People say it goes all the way round. People also come back early.','You can turn back whenever you like. That is the whole trick of it.'];
