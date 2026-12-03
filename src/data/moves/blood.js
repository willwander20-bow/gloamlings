/* Blood school moves (batch 2). Signature: bleed and drain, with a price paid in the caster's own HP.
   bl_rush is a boon that raises Attack but costs HP every round; Open Vein makes the caster bleed.
   Exsanguinate hits a bleeding target harder (vs field).
   Learnset is weakest first, because bestFour takes the last four learned. */
Object.assign(MV,{
 bl_nick:{n:'Nick',t:'neutral',p:36,a:100,sc:'blood',tier:1,st:{id:'bleed',ch:30},d:'May cause bleeding',var:{sailfang:'Fin Nick'}},
 bl_sip:{n:'Sip',t:'dusk',p:40,a:100,sc:'blood',tier:1,fx:'drain',d:'Heals half'},
 bl_letting:{n:'Bloodletting',t:'tide',p:56,a:95,sc:'blood',tier:2,st:{id:'bleed',ch:50},d:'May cause bleeding'},
 bl_rush:{n:'Bloodrush',t:'dusk',p:0,a:100,sc:'blood',tier:2,st:{id:'bl_rush',self:true},d:'Attack up, costs HP each round'},
 bl_leech:{n:'Leech Bite',t:'dusk',p:70,a:95,sc:'blood',tier:3,fx:'drain',d:'Heals half'},
 bl_rake:{n:'Vein Rake',t:'tide',p:62,a:95,sc:'blood',tier:3,st:{id:'bleed'},d:'Causes bleeding'},
 bl_pulse:{n:'Pulse Drain',t:'dusk',p:86,a:90,sc:'blood',tier:4,fx:'drain',st:{id:'bleed',ch:30},d:'Heals half, may cause bleeding'},
 bl_hemo:{n:'Hemorrhage',t:'tide',p:92,a:85,sc:'blood',tier:4,st:{id:'bleed',ch:50},d:'May cause bleeding'},
 bl_feast:{n:'Feast',t:'dusk',p:100,a:90,sc:'blood',tier:5,fx:'drain',d:'Heals half'},
 bl_vein:{n:'Open Vein',t:'tide',p:118,a:90,sc:'blood',tier:5,st:{id:'bleed',self:true},d:'Huge hit, the user bleeds'},
 bl_exsang:{n:'Exsanguinate',t:'dusk',p:125,a:85,sc:'blood',tier:6,fx:'drain',st:{id:'bleed',ch:40},vs:{bleed:1.5},d:'Heals half, worse for the bleeding',var:{sailfang:'Red Sail'}},
 bl_price:{n:'Lifeprice',t:'tide',p:136,a:80,sc:'blood',tier:6,st:{id:'bl_rush',self:true},d:'Then Bloodrush'}
});
Object.assign(STATUS,{
 bl_rush:{n:'Bloodrush',i:'❤️‍🔥',lbl:'Bloodrush',bad:false,dur:[3,3],stack:'refresh',tick:.05,mod:{atk:1.35},txt:{on:'{n}\'s blood runs hot.',tick:'{n} pays in blood.',off:'{n}\'s pulse slows.'}}
});
SC_LEARN.blood=[[1,'bl_nick'],[6,'bl_sip'],[10,'headbutt'],[12,'bl_letting'],[18,'bl_rush'],[30,'bl_leech'],[38,'bl_rake'],[55,'bl_pulse'],[65,'bl_hemo'],[85,'bl_feast'],[100,'bl_vein'],[125,'bl_exsang'],[140,'bl_price']];
