/* Dream school moves (batch 2). Signature: sleep and confusion.
   dr_daze is confusion: a dazed fighter may hit itself instead of acting (confuse field, see statuses.js).
   Nightmare hits a sleeping or drowsy target harder (vs field).
   Learnset is weakest first, because bestFour takes the last four learned. */
Object.assign(MV,{
 dr_wisp:{n:'Mist Tap',t:'dusk',p:38,a:100,sc:'dream',tier:1},
 dr_lull:{n:'Lullaby',t:'dusk',p:0,a:70,sc:'dream',tier:1,st:{id:'sleep'},d:'Puts the foe to sleep'},
 dr_haze:{n:'Haze Wash',t:'tide',p:55,a:95,sc:'dream',tier:2,st:{id:'dr_daze',ch:25},d:'May daze'},
 dr_lucid:{n:'Lucid Turn',t:'dusk',p:0,a:100,sc:'dream',tier:2,st:{id:'dr_lucid',self:true},d:'Raises aim and speed'},
 dr_drift:{n:'Drift Strike',t:'dusk',p:72,a:95,sc:'dream',tier:3,st:{id:'dr_drowse',ch:30},d:'May make drowsy'},
 dr_mirage:{n:'Mirage',t:'dusk',p:0,a:90,sc:'dream',tier:3,st:{id:'dr_daze'},d:'Dazes the foe'},
 dr_reverie:{n:'Reverie Lash',t:'tide',p:86,a:90,sc:'dream',tier:4,fx:'jinx',d:'Lowers Attack'},
 dr_lids:{n:'Heavy Lids',t:'dusk',p:0,a:95,sc:'dream',tier:4,st:{id:'dr_drowse'},d:'Makes the foe drowsy'},
 dr_phantasm:{n:'Phantasm',t:'dusk',p:100,a:90,sc:'dream',tier:5,st:{id:'dr_daze',ch:30},d:'May daze',var:{gloamgem:'Third-Eye Phantasm'}},
 dr_cradle:{n:'Cradle Song',t:'dusk',p:0,a:85,sc:'dream',tier:5,st:{id:'sleep'},d:'Puts the foe to sleep'},
 dr_nightmare:{n:'Nightmare',t:'dusk',p:125,a:85,sc:'dream',tier:6,st:{id:'dr_drowse',ch:40},vs:{sleep:1.5,dr_drowse:1.25},d:'Worse for the sleepy, may make drowsy'},
 dr_dreamfall:{n:'Dreamfall',t:'tide',p:134,a:80,sc:'dream',tier:6,st:{id:'dr_daze',ch:30},d:'May daze',var:{noodlefin:'Long Dream'}}
});
Object.assign(STATUS,{
 dr_daze:{n:'Daze',i:'💫',lbl:'Dazed',bad:true,dur:[2,3],stack:'refresh',confuse:.33,txt:{on:'{n} looks lost.',confuse:'{n} lashes out at itself.',off:'{n} snaps out of it.'}},
 dr_drowse:{n:'Drowse',i:'🥱',lbl:'Drowsy',bad:true,dur:[2,3],stack:'refresh',skip:.3,mod:{spd:.8},txt:{on:'{n} gets drowsy.',skip:'{n} nods off for a moment.',off:'{n} shakes off the drowsiness.'}},
 dr_lucid:{n:'Lucid',i:'👁️',lbl:'Lucid',bad:false,dur:[3,3],stack:'refresh',mod:{acc:1.2,spd:1.2},txt:{on:'{n} sees the shape of the dream.',off:'{n}\'s lucid spell fades.'}}
});
SC_LEARN.dream=[[1,'dr_wisp'],[6,'dr_lull'],[10,'headbutt'],[12,'dr_haze'],[18,'dr_lucid'],[30,'dr_drift'],[38,'dr_mirage'],[55,'dr_reverie'],[65,'dr_lids'],[85,'dr_phantasm'],[100,'dr_cradle'],[125,'dr_nightmare'],[140,'dr_dreamfall']];
