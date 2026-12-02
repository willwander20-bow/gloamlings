/* ============ schools of magic ============ */
/* Eleven schools replace the five elements in battle. The old element (sp.t) stays as flavour: art, eggs, snacks. */
const SC={
 order:{n:'Order',c:'#34598d',g:'Pattern',d:'Binds, fixes and keeps. Law, contract and structure hold things to what they are.'},
 chaos:{n:'Chaos',c:'#8d3452',g:'Pattern',d:'Change for its own sake. It breaks patterns and makes outcomes unpredictable.'},
 rune:{n:'Rune',c:'#4b348d',g:'Pattern',d:'Written magic. Exact inscriptions, wards and seals that work only when drawn right.'},
 dream:{n:'Dream',c:'#77348d',g:'Mind & Life',d:'Illusion and sleep. It works on minds and desire rather than on the world.'},
 blood:{n:'Blood',c:'#8d3c34',g:'Mind & Life',d:'Life force spent on purpose. Vitality, pacts and sacrifice, paid in the living.'},
 void:{n:'Void',c:'#55556d',g:'Mind & Life',d:'Absence. It unmakes, swallows and leaves nothing behind.'},
 light:{n:'Light',c:'#aa8d18',g:'Light & Shade',d:'Truth and warmth. It reveals, cleanses and burns off what is false.'},
 shadow:{n:'Shadow',c:'#4f5572',g:'Light & Shade',d:'Concealment. It hides, slips away and deceives sight.'},
 hollow:{n:'Hollow',c:'#348d7f',g:'Lineage, Light & Shade',d:'The restless dead. A hunger that drains warmth, hope and growth.'},
 ancestral:{n:'Ancestral',c:'#8d5e34',g:'Lineage',d:'Names, rites and memory. It calls on the honored dead and the hearth.'},
 wild:{n:'Wild',c:'#348d3c',g:'Lineage',d:'Living nature. Growth and instinct that answer to no bloodline or law.'}
};
const SC_ORDER=Object.keys(SC);
/* [winner, loser, why, bow]: bow curves a long link in the Guide's web; the winner's magic hits the loser for 1.5x; the reverse is resisted (about 0.67x). */
const SC_BEATS=[
 ['order','chaos','Law binds what is changeable: a contract pins a shifting thing in place.'],
 ['chaos','rune','A rune only works if it is exact. Chaos blurs one stroke and the whole inscription fails.'],
 ['rune','order','A sealing rune locks a binding shut, and the written word outranks the spoken rule.'],
 ['light','shadow','Light reveals what shadow hides.'],
 ['shadow','hollow','Hollow hunts what shines, and a shadow-wrapped caster gives it nothing to find.'],
 ['hollow','light','Hollow drains warmth and brightness, and light is the first thing it eats.'],
 ['ancestral','hollow','Ancestral rites name the restless dead and lay them to rest.'],
 ['hollow','wild','Hollow drains living growth into blight and hunger.'],
 ['wild','ancestral','Wild magic answers to no bloodline. The forest grows over graves and old ways.'],
 ['dream','blood','Blood magic needs a clear, willing mind. A dream muddies the intent and the bargain goes wrong.'],
 ['blood','void','Living blood refuses emptiness. Vitality fills what the void tries to hollow.'],
 ['void','dream','Dreams need a mind to run in, and a void leaves nothing to dream on.'],
 ['order','wild','Order tames the wild with fences, calendars and cultivation.',-0.12],
 ['dream','order','Contracts bind waking things. A dream keeps no rules.',-0.3],
 ['wild','rune','Roots and moss crack stone and cover carved marks.',0.1],
 ['rune','void','A ring of inscription holds a boundary against nothing: wards contain a void.',0],
 ['void','light','A void swallows light whole.',0.12],
 ['light','dream','Waking light burns off illusion the way morning ends a dream.',0.1],
 ['chaos','blood','A blood pact has exact terms. Chaos makes the price come out wrong.',0.3],
 ['blood','shadow','A heartbeat cannot hide in the dark. Blood-sense finds the living.',0.1],
 ['shadow','ancestral','Ancestors guard those they can see, and shadow slips out of their sight.',0.18],
 ['ancestral','chaos','Rites and names hold steady when the world will not.',0.1]
];
/* where each school sits in the Guide's web (viewBox 0 0 900 780) */
const SC_POS={order:[140,120],chaos:[290,120],rune:[215,250],dream:[610,120],blood:[760,120],void:[685,250],light:[600,460],shadow:[740,660],hollow:[450,585],ancestral:[300,460],wild:[160,660]};
