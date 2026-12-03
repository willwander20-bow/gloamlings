/* ============ portrait parts ============ */
/* Parts for the human portraits of bosses and sub-bosses (2.0). portrait.js draws them.
   Every list is [id, weight] or a plain id list (weight 1). A character picks one of each slot from its seed;
   a character's own `parts` object overrides any slot by id, without changing the other picks.
   Colours are hex. Skin, hair and eyes are plain human ranges; the fantasy tones only appear when a character asks for them. */
const PT_SLOTS=['face','skin','age','hair','hairCol','eyes','eyeCol','brows','nose','mouth','beard','cloth','clothCol','trim','head','mark1','mark2','mood','bg'];
const PT={
 /* face: w,h scale the head; pts are the right half of the outline (x of half-width, y of half-height), top to chin; k is corner softness */
 face:{
  oval:   {w:1,   h:1,   k:.5, pts:[[0,-1],[.6,-.93],[.94,-.55],[1,-.08],[.9,.42],[.62,.82],[.24,1]]},
  round:  {w:1.07,h:.93, k:.5, pts:[[0,-1],[.66,-.92],[.97,-.5],[1,-.02],[.95,.45],[.7,.86],[.3,1]]},
  square: {w:1.04,h:.97, k:.32,pts:[[0,-1],[.64,-.95],[.95,-.6],[1,-.1],[.99,.48],[.86,.84],[.42,1]]},
  long:   {w:.9,  h:1.09,k:.5, pts:[[0,-1],[.6,-.94],[.93,-.58],[.98,-.1],[.9,.45],[.6,.85],[.22,1]]},
  heart:  {w:1.03,h:.98, k:.48,pts:[[0,-.96],[.66,-.95],[.98,-.58],[1,-.14],[.84,.38],[.48,.82],[.12,1]]},
  angular:{w:.97, h:1.02,k:.24,pts:[[0,-1],[.55,-.94],[.86,-.66],[1,-.12],[.86,.42],[.5,.84],[.14,1]]}
 },
 skin:[['#f6dcc6',2],['#efc9a8',3],['#e2b48c',3],['#d3a074',3],['#c08a5e',3],['#a8744a',3],['#8d5d3a',3],['#71462b',3],['#57341f',2],['#3f2516',2]],
 skinFantasy:{ash:'#b9b4b0',grave:'#a9bdb1',gilt:'#e6c98e',dusk:'#a99bc4'},
 age:[['young',3],['prime',4],['old',2]],
 hair:[['bald',2],['buzz',3],['crop',4],['sidepart',4],['swept',3],['fringe',3],['long',4],['wavy',3],['braid',3],['bun',3],['ponytail',3],['crest',2],['curly',3],['topknot',2],['bob',3],['locs',3]],
 hairCol:[['#1b1512',4],['#3a2618',4],['#5c3b22',3],['#7a4a26',2],['#9c4a24',2],['#c9a25e',2],['#d9c08a',1],['#8b847c',2],['#d6d2ca',1]],
 hairDyed:{ink:'#26304f',plum:'#5a2d5e',teal:'#1f5a56',rust:'#a3401e',frost:'#c8d8e6'},
 eyes:[['almond',4],['round',2],['narrow',3],['hooded',3],['wide',2]],
 eyeCol:[['#3b2416',4],['#5b3a1f',3],['#6b6a2e',2],['#3e6a4a',2],['#3b5d82',2],['#6c7d8c',2],['#8a5a1e',1]],
 brows:[['straight',4],['arched',3],['angled',3],['heavy',3],['thin',2],['split',1]],
 nose:[['straight',4],['button',2],['hooked',2],['broad',3],['long',2],['snub',2]],
 mouth:[['line',3],['full',3],['thin',3],['wide',2],['small',2]],
 beard:[['none',14],['stubble',3],['moustache',2],['full',3],['goatee',2],['braided',1],['sideburns',1]],
 cloth:[['robe',3],['coat',3],['armour',2],['cloak',3],['wrap',2],['vest',2],['mantle',2],['stole',2]],
 /* clothCol: 'school' uses the character's school colour; the rest are fixed dyes */
 clothCol:[['school',6],['#2f3338',2],['#e8dcc0',1],['#6e5a34',2],['#5b2a2a',1],['#2f4a3a',1],['#3a3f5c',1]],
 trim:[['#c9a14a',3],['#b8bcc4',3],['#a66a3a',2],['#4a4a4a',1]],
 head:[['none',12],['hood',3],['circlet',2],['band',2],['hat',2]],
 mark:[['none',10],['scar',3],['paint',2],['rune',2],['freckles',2],['patch',1],['specs',1],['monocle',1],['earring',3],['chinmark',1],['mole',2]],
 mood:[['calm',3],['stern',3],['smirk',3],['weary',2],['fierce',2],['wry',2]],
 /* bg: drawn from the school colour; 'school' needs one, so characters without a school pick a dusk tone */
 bg:['#3d4a5c','#4d3d5c','#3d5c52','#5c4a3d','#5c3d44']
};
