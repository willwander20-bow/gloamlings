/* Wild school moves (ticket "School moves, batch 4").
   Signature: entangle and heal-over-time that grows. Wild ties the foe down with Entangle
   (shared status, data/statuses.js) and heals the way plants do:
   Bloom stacks up to 3 times, so tending it keeps growing the heal; Rooted heals more but the user
   can't swap or flee while it lasts. Both are boons (bad:false), so Void's Strip removes them.
   - Moves go into MV below, ids prefixed 'wi_' (fields: see data/moves.js).
   - New statuses go into STATUS below (fields: see data/statuses.js).
   - SC_LEARN.wild is the learnset, [[level, moveId], ...] on the 155 scale, weakest first. */
Object.assign(MV,{
 wi_seed:{n:'Seed Spit',t:'moss',p:40,a:100,sc:'wild',tier:1,var:{pipsprout:'Pip Shot'}},
 wi_creep:{n:'Creeping Vine',t:'moss',p:22,a:100,st:{id:'entangle'},sc:'wild',tier:1,d:'Entangles'},
 wi_pounce:{n:'Feral Pounce',t:'neutral',p:64,a:95,sc:'wild',tier:2},
 wi_bud:{n:'Budding',t:'moss',p:0,a:100,st:{id:'wi_bloom',self:true},sc:'wild',tier:2,var:{sprig:'Photosynthesise',capling:'Spore Puff'},d:'Bloom: heals each round, stacks to 3'},
 wi_thicket:{n:'Thicket Lash',t:'moss',p:72,a:95,st:{id:'entangle',ch:40},sc:'wild',tier:3,d:'40%: Entangles'},
 wi_root:{n:'Take Root',t:'moss',p:0,a:100,st:{id:'wi_root',self:true},sc:'wild',tier:3,d:'Heals 8% a round, but no swapping'},
 wi_sap:{n:'Sapdrink',t:'moss',p:76,a:95,st:{id:'wi_bloom',ch:50,self:true},sc:'wild',tier:4,d:'50%: Bloom on self'},
 wi_stampede:{n:'Stampede',t:'neutral',p:88,a:85,sc:'wild',tier:4,var:{solstag:'Solstice Charge'}},
 wi_howl:{n:'Pack Howl',t:'neutral',p:0,a:100,fx:'focus',sc:'wild',tier:5,d:'Raises Attack'},
 wi_strangle:{n:'Strangler Fig',t:'moss',p:94,a:90,st:{id:'entangle',ch:60},sc:'wild',tier:5,var:{elderbramble:'Elder Bramble'},d:'60%: Entangles'},
 wi_heartwood:{n:'Heartwood',t:'moss',p:112,a:90,st:{id:'wi_bloom',self:true},sc:'wild',tier:6,d:'Hits, then Bloom on self'},
 wi_greentide:{n:'Green Tide',t:'moss',p:128,a:85,st:{id:'entangle',ch:50},sc:'wild',tier:6,var:{ashmere:'Grey Tide'},d:'50%: Entangles'}
});
Object.assign(STATUS,{
 wi_bloom:{n:'Bloom',i:'🌸',lbl:'Bloom',bad:false,dur:[3,3],stack:'stack',max:3,tick:-.035,txt:{on:'{n} starts to bloom.',tick:'{n} grows back a little.',off:'{n}\'s bloom wilts.'}},
 wi_root:{n:'Rooted',i:'🌳',lbl:'Rooted',bad:false,dur:[4,4],stack:'refresh',tick:-.08,trap:true,mod:{spd:.85},txt:{on:'{n} puts down roots.',tick:'{n} drinks from the ground.',off:'{n} pulls up its roots.'}}
});
SC_LEARN.wild=[[1,'wi_seed'],[1,'wi_creep'],[8,'headbutt'],[12,'wi_pounce'],[14,'wi_bud'],[30,'wi_thicket'],[34,'wi_root'],[55,'wi_sap'],[58,'wi_stampede'],[85,'wi_howl'],[88,'wi_strangle'],[125,'wi_heartwood'],[128,'wi_greentide']];
