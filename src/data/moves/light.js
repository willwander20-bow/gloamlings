/* Light school moves (batch 3). Signature: cleanse and blind, with Sear burning off what is false.
   - Moves go into MV below, ids prefixed 'li_' (fields: see data/moves.js).
   - New statuses go into STATUS below (fields: see data/statuses.js).
   - SC_LEARN.light is the learnset, [[level, moveId], ...] on the 155 scale, weakest first. */
Object.assign(MV,{
 li_glint:{n:'Glint',t:'dusk',p:50,a:100,sc:'light',tier:1,var:{wickle:'Wick Spark'}},
 li_flash:{n:'Flash',t:'dusk',p:0,a:90,st:{id:'blind'},d:'Blinds the foe',sc:'light',tier:1,var:{moonmoth:'Moonflash'}},
 li_ray:{n:'Kindled Ray',t:'ember',p:58,a:95,st:{id:'li_sear',ch:20},d:'May sear',sc:'light',tier:2},
 li_dawnwash:{n:'Dawnwash',t:'ember',p:0,a:100,fx:'cleanse',st:{id:'li_halo',self:true},d:'Cleanses self, raises Defence',sc:'light',tier:2},
 li_glare:{n:'Glare',t:'dusk',p:61,a:95,st:{id:'blind',ch:30},d:'May blind',sc:'light',tier:2},
 li_lantern:{n:'Lantern Beam',t:'ember',p:68,a:95,st:{id:'li_sear',ch:30},d:'May sear',sc:'light',tier:3,var:{cindergourd:'Gourd Lantern'}},
 li_warmth:{n:'Warm Light',t:'ember',p:0,a:100,fx:'mend',d:'Heals 35%',sc:'light',tier:3},
 li_truth:{n:'Truthsear',t:'ember',p:74,a:90,st:{id:'li_sear',ch:40},d:'May sear',sc:'light',tier:4,var:{clawrora:'Daybreak Hook'}},
 li_dawn:{n:'Blinding Dawn',t:'dusk',p:70,a:90,st:{id:'blind',ch:50},d:'Often blinds',sc:'light',tier:4},
 li_noon:{n:'High Noon',t:'dusk',p:83,a:85,st:{id:'li_halo',self:true,ch:30},d:'May raise own Defence',sc:'light',tier:5},
 li_sanctify:{n:'Sanctify',t:'ember',p:0,a:100,fx:'cleanse',st:{id:'li_radiant',self:true},d:'Cleanses self, sharpens aim and Attack',sc:'light',tier:5},
 li_sunfall:{n:'Sunfall',t:'ember',p:95,a:80,st:{id:'li_sear',ch:50},d:'Often sears',sc:'light',tier:6,var:{helioclast:'Suncrack'}}
});
Object.assign(STATUS,{
 li_sear:{n:'Sear',lbl:'Seared',bad:true,dur:[3,3],stack:'refresh',tick:.04,mod:{def:.9},txt:{on:'{n} is seared by the light.',tick:'{n} smoulders.',off:'{n} cools off.'}},
 li_halo:{n:'Halo',lbl:'Haloed',bad:false,dur:[3,3],stack:'refresh',mod:{def:1.3},txt:{on:'A halo settles over {n}.',off:'{n}\'s halo fades.'}},
 li_radiant:{n:'Radiance',lbl:'Shining',bad:false,dur:[3,3],stack:'refresh',mod:{atk:1.15,acc:1.15},txt:{on:'{n} shines with purpose.',off:'{n}\'s glow dims.'}}
});
SC_LEARN.light=[[1,'li_glint'],[5,'li_flash'],[9,'headbutt'],[12,'li_ray'],[18,'li_dawnwash'],[24,'li_glare'],[30,'li_lantern'],[40,'li_warmth'],[55,'li_truth'],[70,'li_dawn'],[85,'li_noon'],[100,'li_sanctify'],[125,'li_sunfall']];
