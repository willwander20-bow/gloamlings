/* Moves. Fields: n name, t 'neutral' or the old element (flavour only: a typed move is cast in the
   caster's school), p power (0 = utility), a accuracy, fx effect, d effect text, pri priority.
   2.0: sc school that teaches it, tier 1-6 (six level bands; nothing in the engine reads it yet),
   st status it applies (see statuses.js), var {speciesId: 'Line-specific name'} for one or two flavour variants.
   Battle fields: pierce:true ignores the target's Guard; sw:[lo,hi] multiplies power by a random value in the range
   (the foe AI counts the middle); vs:{statusId:mult} hits harder when the target has that status.
   heal: share of max HP an fx:'mend' move restores (default .35).
   Damage: a move whose sc matches the attacker's school hits SCHOOL_BONUS times as hard (rules.js); t no longer counts. */
const MV={
 nuzzle:{n:'Nuzzle',t:'neutral',p:38,a:100},headbutt:{n:'Headbutt',t:'neutral',p:56,a:95},
 cinder:{n:'Spit Cinder',t:'ember',p:50,a:100},flare:{n:'Flare Rush',t:'ember',p:59,a:95},singe:{n:'Scorch',t:'ember',p:66,a:90},kindle:{n:'Kindle',t:'ember',p:0,a:100,fx:'focus',d:'Raises Attack'},inferno:{n:'Brand Wave',t:'ember',p:79,a:80},
 leaf:{n:'Leaf Flick',t:'moss',p:50,a:100},snare:{n:'Root Snare',t:'moss',p:28,a:100,fx:'rattle',d:'Lowers Defence'},bramble:{n:'Bramble Lash',t:'moss',p:64,a:95},bask:{n:'Bask',t:'moss',p:0,a:100,fx:'mend',d:'Heals 35%'},overgrow:{n:'Overgrow',t:'moss',p:78,a:85},
 splash:{n:'Drizzle',t:'tide',p:50,a:100},jet:{n:'Brine Jet',t:'tide',p:59,a:95},drench:{n:'Drench',t:'tide',p:64,a:95},tidebrace:{n:'Tide Brace',t:'tide',p:0,a:100,fx:'guard',pri:1,d:'Blocks most damage'},deluge:{n:'Deluge',t:'tide',p:79,a:80},
 nip:{n:'Static Nip',t:'spark',p:50,a:100},zap:{n:'Zap Line',t:'spark',p:59,a:95},jolt:{n:'Jolt',t:'spark',p:65,a:92},charge:{n:'Overcharge',t:'spark',p:0,a:100,fx:'focus',d:'Raises Attack'},arc:{n:'Arc Burst',t:'spark',p:79,a:80},
 gloam:{n:'Gloam Swipe',t:'dusk',p:50,a:100},jinx:{n:'Hex Whisper',t:'dusk',p:28,a:100,fx:'jinx',d:'Lowers Attack'},bite:{n:'Night Bite',t:'dusk',p:63,a:95,fx:'drain',d:'Heals half'},shade:{n:'Shade Veil',t:'dusk',p:0,a:100,fx:'guard',pri:1,d:'Blocks most damage'},pulse:{n:'Umbral Pulse',t:'dusk',p:79,a:80},
 wikilink:{n:'Wikilink',t:'spark',p:58,a:100},dry:{n:'Dry Remark',t:'dusk',p:25,a:100,fx:'jinx',d:'Lowers Attack'},xref:{n:'Cross-Reference',t:'dusk',p:63,a:95,fx:'drain',d:'Heals half'},graph:{n:'Graph View',t:'spark',p:80,a:85}
};
const POOL={ember:['cinder','flare','singe','kindle','inferno'],moss:['leaf','snare','bramble','bask','overgrow'],tide:['splash','jet','drench','tidebrace','deluge'],spark:['nip','zap','jolt','charge','arc'],dusk:['gloam','jinx','bite','shade','pulse']};
/* Per-school learnsets, [[level, moveId], ...] on the 155 scale. Empty until the school move tickets
   fill them; a school with no list falls back to its species' old element pool. */
const SC_LEARN={};
