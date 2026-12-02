/* Hollow school moves (batch 3). Signature: wither and drain, plus Chill (saps energy) and Blight (stacking rot).
   The dead don't rot: Hollow creatures are immune to Chill and Blight.
   - Moves go into MV below, ids prefixed 'ho_' (fields: see data/moves.js).
   - New statuses go into STATUS below (fields: see data/statuses.js).
   - SC_LEARN.hollow is the learnset, [[level, moveId], ...] on the 155 scale, weakest first. */
Object.assign(MV,{
 ho_touch:{n:'Cold Touch',t:'tide',p:40,a:100,sc:'hollow',tier:1,var:{drip:'Cold Drip'}},
 ho_wilt:{n:'Wilt',t:'neutral',p:0,a:95,st:{id:'wither'},d:'Withers the foe',sc:'hollow',tier:1},
 ho_gnaw:{n:'Gnaw',t:'tide',p:52,a:95,fx:'drain',st:{id:'ho_chill',ch:20},d:'Heals half, may chill',sc:'hollow',tier:2,var:{brinefin:'Brine Gnaw'}},
 ho_gravechill:{n:'Grave Chill',t:'tide',p:0,a:95,st:{id:'ho_chill'},d:'Chills the foe',sc:'hollow',tier:2},
 ho_siphon:{n:'Siphon Warmth',t:'tide',p:62,a:95,st:{id:'wither',ch:30},d:'May wither',sc:'hollow',tier:2},
 ho_blight:{n:'Blight',t:'moss',p:70,a:95,st:{id:'ho_blight',ch:40},d:'May blight',sc:'hollow',tier:3},
 ho_rot:{n:'Rot Seed',t:'moss',p:0,a:90,st:{id:'ho_blight'},d:'Blights the foe (stacks)',sc:'hollow',tier:3},
 ho_devour:{n:'Devour Hope',t:'tide',p:80,a:90,fx:'drain',d:'Heals half',sc:'hollow',tier:4},
 ho_frost:{n:'Deathfrost',t:'tide',p:85,a:90,st:{id:'ho_chill',ch:40},d:'May chill',sc:'hollow',tier:4,var:{tidehollow:'Drowned Tide'}},
 ho_harrow:{n:'Harrowing',t:'tide',p:95,a:90,st:{id:'ho_blight',ch:50},d:'Often blights',sc:'hollow',tier:5},
 ho_feast:{n:'Grave Feast',t:'tide',p:100,a:85,fx:'drain',d:'Heals half',sc:'hollow',tier:5},
 ho_hunger:{n:'Endless Hunger',t:'tide',p:125,a:80,st:{id:'wither',ch:60},d:'Often withers',sc:'hollow',tier:6}
});
Object.assign(STATUS,{
 ho_chill:{n:'Chill',i:'🥶',lbl:'Chilled',bad:true,dur:[2,3],stack:'extend',max:5,immune:['hollow'],mod:{spd:.7,atk:.9},txt:{on:'A grave chill seeps into {n}.',off:'{n} warms up.'}},
 ho_blight:{n:'Blight',i:'🍂',lbl:'Blighted',bad:true,dur:[3,3],stack:'stack',max:3,immune:['hollow'],tick:.025,mod:{def:.85},txt:{on:'Blight creeps over {n}.',tick:'{n} rots a little.',off:'The blight on {n} dries up.'}}
});
SC_LEARN.hollow=[[1,'ho_touch'],[5,'ho_wilt'],[9,'headbutt'],[12,'ho_gnaw'],[18,'ho_gravechill'],[24,'ho_siphon'],[30,'ho_blight'],[40,'ho_rot'],[55,'ho_devour'],[70,'ho_frost'],[85,'ho_harrow'],[100,'ho_feast'],[125,'ho_hunger']];
