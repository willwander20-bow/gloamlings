Object.assign(MV,{
 ru_scratch:{n:'Scratch Glyph',t:'moss',p:48,a:100,sc:'rune',tier:1,d:'A quick carved mark'},
 ru_inscribe:{n:'Inscribe',t:'dusk',p:0,a:100,st:{id:'ru_inscribed',self:true},sc:'rune',tier:1,d:'Inscribed: Attack and aim up for 3 turns'},
 ru_seal:{n:'Sealing Mark',t:'dusk',p:0,a:95,st:{id:'seal'},sc:'rune',tier:2,d:"Seals the foe's last move"},
 ru_etch:{n:'Etched Stone',t:'moss',p:61,a:95,sc:'rune',tier:2,var:{geodrake:'Geode Etch'},d:'A precise, heavy strike'},
 ru_brand:{n:'Runebrand',t:'dusk',p:62,a:95,st:{id:'seal',ch:35},sc:'rune',tier:3,d:'35% to seal a move'},
 ru_redraw:{n:'Erase and Redraw',t:'dusk',p:0,a:100,fx:'cleanse',st:{id:'ru_inscribed',self:true},sc:'rune',tier:3,d:'Clears afflictions, then Inscribed'},
 ru_lock:{n:'Lockrune',t:'dusk',p:0,a:90,st:{id:'ru_lock'},sc:'rune',tier:4,d:'Locks a second move and blocks stat raises'},
 ru_quake:{n:'Glyphquake',t:'moss',p:74,a:90,fx:'rattle',sc:'rune',tier:4,var:{geodrake:'Geoglyph Quake'},d:'Lowers Defence'},
 ru_script:{n:'Binding Script',t:'dusk',p:80,a:90,st:{id:'seal',ch:40},sc:'rune',tier:5,var:{grimoryx:'Closing Chapter'},d:'40% to seal a move'},
 ru_sigil:{n:'Cinder Sigil',t:'ember',p:76,a:100,st:{id:'ru_inscribed',ch:50,self:true},sc:'rune',tier:5,d:'50% to become Inscribed'},
 ru_truename:{n:'True Name',t:'moss',p:93,a:100,sc:'rune',tier:6,d:'Exact. Never misses unless blinded'},
 ru_grandseal:{n:'Grand Seal',t:'dusk',p:88,a:90,st:{id:'ru_lock',ch:50},sc:'rune',tier:6,d:'50% to lock a move'}
});
Object.assign(STATUS,{
 ru_inscribed:{n:'Inscribed',lbl:'Inscribed',bad:false,dur:[3,3],stack:'refresh',mod:{atk:1.15,acc:1.2},txt:{on:'{n} draws a rune on itself.',off:"{n}'s rune fades."}},
 ru_lock:{n:'Lockrune',lbl:'Locked',bad:true,dur:[2,2],stack:'refresh',seal:true,noBuff:true,txt:{on:"{n} can't use {mv} or steady itself.",off:'The lockrune on {mv} breaks.'}}
});
SC_LEARN.rune=[[1,'ru_scratch'],[1,'ru_inscribe'],[7,'headbutt'],[12,'ru_seal'],[12,'ru_etch'],[30,'ru_brand'],[30,'ru_redraw'],[55,'ru_lock'],[55,'ru_quake'],[85,'ru_script'],[85,'ru_sigil'],[125,'ru_truename'],[125,'ru_grandseal']];
