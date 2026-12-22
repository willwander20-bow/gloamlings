/* ============ schools of magic ============ */
/* Eleven schools replace the five elements in battle. The old element (sp.t) stays as flavour: art, eggs, snacks. */
/* c is the colour, ink is what sits on it (white unless given). Colours are picked to stay apart for colour-blind players too, so check a change against deutan and protan vision. */
const SC={
 order:{n:'Order',c:'#1f5fc9',g:'Pattern',d:'Binds, fixes and keeps. Law, contract and structure hold things to what they are.'},
 chaos:{n:'Chaos',c:'#e25c00',g:'Pattern',d:'Change for its own sake. It breaks patterns and makes outcomes unpredictable.'},
 rune:{n:'Rune',c:'#3b2a9e',g:'Pattern',d:'Written magic. Exact inscriptions, wards and seals that work only when drawn right.'},
 dream:{n:'Dream',c:'#a35be0',g:'Mind & Life',d:'Illusion and sleep. It works on minds and desire rather than on the world.'},
 blood:{n:'Blood',c:'#b3161f',g:'Mind & Life',d:'Life force spent on purpose. Vitality, pacts and sacrifice, paid in the living.'},
 void:{n:'Void',c:'#1d1a26',g:'Mind & Life',d:'Absence. It unmakes, swallows and leaves nothing behind.'},
 light:{n:'Light',c:'#f2c230',ink:'#2b2000',g:'Light & Shade',d:'Truth and warmth. It reveals, cleanses and burns off what is false.'},
 shadow:{n:'Shadow',c:'#6b7486',g:'Light & Shade',d:'Concealment. It hides, slips away and deceives sight.'},
 hollow:{n:'Hollow',c:'#0b9a8a',g:'Lineage, Light & Shade',d:'The restless dead. A hunger that drains warmth, hope and growth.'},
 ancestral:{n:'Ancestral',c:'#4a2f1a',g:'Lineage',d:'Names, rites and memory. It calls on the honored dead and the hearth.'},
 wild:{n:'Wild',c:'#3b8f1f',g:'Lineage',d:'Living nature. Growth and instinct that answer to no bloodline or law.'}
};
const SC_ORDER=Object.keys(SC);
/* School symbols: 24x24 glyphs drawn on a disc in the school's colour by scBadge(). W is the school's ink, K is its colour. */
const SC_SYM={
 order:'<path fill="none" stroke="W" stroke-width="2.3" stroke-linejoin="round" d="M5.6 5.6h12.8v12.8H5.6z"/><path fill="W" d="M9.2 9.2h5.6v5.6H9.2z"/>',
 chaos:'<path fill="W" d="M10.2 3.2 13 8l5.6-3.4-1.8 5.3 4 2.9-5 .9 1.5 6-4.9-3.5-3.9 4.2-.4-5-5.1-1.1 4.2-2.7-2.6-5.1 4.7 1.7z"/>',
 rune:'<path fill="none" stroke="W" stroke-width="2.4" stroke-linejoin="miter" d="M12 3.6v16.8M12 7.4 16.8 12 12 16.6 7.2 12z"/>',
 dream:'<path fill="W" d="M13.6 4.4A8 8 0 1 0 19.4 15 6.8 6.8 0 0 1 13.6 4.4z"/><path fill="W" d="m17.2 5.6.9 2.2 2.2.9-2.2.9-.9 2.2-.9-2.2-2.2-.9 2.2-.9z"/>',
 blood:'<path fill="W" d="M12 3.6c2.6 4 5.4 6.8 5.4 10.4a5.4 5.4 0 0 1-10.8 0c0-3.6 2.8-6.4 5.4-10.4z"/><path fill="none" stroke="K" stroke-width="1.6" stroke-linecap="round" d="M9.3 14.2a2.7 2.7 0 0 0 2.3 2.6"/>',
 void:'<circle cx="12" cy="12" r="5.7" fill="none" stroke="W" stroke-width="3"/>',
 light:'<circle cx="12" cy="12" r="3.7" fill="W"/><path stroke="W" stroke-width="2.2" stroke-linecap="round" d="M12 3.8v1.8M12 18.4v1.8M3.8 12h1.8M18.4 12h1.8M6.2 6.2l1.3 1.3M16.5 16.5l1.3 1.3M6.2 17.8l1.3-1.3M16.5 7.5l1.3-1.3"/>',
 shadow:'<path fill="W" d="M3.8 8.2c2.8-.9 5.4-.8 8.2.6 2.8-1.4 5.4-1.5 8.2-.6.3 5-1.6 8.3-4.7 8.3-1.7 0-2.6-1.7-3.5-1.7s-1.8 1.7-3.5 1.7c-3.1 0-5-3.3-4.7-8.3z"/><path fill="K" d="M6.3 11c1.5-.5 3.1 0 3.9 1.7-1.7.9-3.4.3-3.9-1.7zM17.7 11c-1.5-.5-3.1 0-3.9 1.7 1.7.9 3.4.3 3.9-1.7z"/>',
 hollow:'<path fill="W" d="M12 4c-4.2 0-6.9 2.8-6.9 6.4 0 2.4 1.1 4 2.9 4.9V19h8v-3.7c1.8-.9 2.9-2.5 2.9-4.9C18.9 6.8 16.2 4 12 4z"/><circle cx="9.2" cy="10.9" r="1.9" fill="K"/><circle cx="14.8" cy="10.9" r="1.9" fill="K"/><path stroke="K" stroke-width="1.2" d="M12 16v3.2"/>',
 ancestral:'<path fill="W" d="M12 3.4 20.2 10.6h-2.2v8.6H6v-8.6H3.8z"/><path fill="K" d="M12 9c2.2 2.5 3 3.9 3 5.3a3 3 0 0 1-6 0c0-1.4.8-2.8 3-5.3z"/>',
 wild:'<g fill="W"><path d="M12 11.4c2.7 0 5 2.6 5 5 0 1.7-1.2 2.5-2.5 2.5-1 0-1.6-.5-2.5-.5s-1.5.5-2.5.5C8.2 18.9 7 18.1 7 16.4c0-2.4 2.3-5 5-5z"/><ellipse cx="5.8" cy="11.4" rx="1.7" ry="2.2" transform="rotate(-24 5.8 11.4)"/><ellipse cx="9.5" cy="7.3" rx="1.8" ry="2.5" transform="rotate(-8 9.5 7.3)"/><ellipse cx="14.5" cy="7.3" rx="1.8" ry="2.5" transform="rotate(8 14.5 7.3)"/><ellipse cx="18.2" cy="11.4" rx="1.7" ry="2.2" transform="rotate(24 18.2 11.4)"/></g>'
};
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
