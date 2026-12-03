/* Ancestral school moves (ticket "School moves, batch 4").
   Signature: ward and regeneration. The line stands behind you: Ward raises Defence for a few turns,
   Hearthwarm heals a flat share every round for a long time, Honored raises Attack and Defence together.
   All three are boons (bad:false), so Void's Strip removes them and Cleanse leaves them alone.
   - Moves go into MV below, ids prefixed 'an_' (fields: see data/moves.js).
   - New statuses go into STATUS below (fields: see data/statuses.js).
   - SC_LEARN.ancestral is the learnset, [[level, moveId], ...] on the 155 scale, weakest first. */
Object.assign(MV,{
 an_spark:{n:'Hearth Spark',t:'ember',p:50,a:100,sc:'ancestral',tier:1},
 an_call:{n:'Name Call',t:'neutral',p:0,a:100,st:{id:'an_ward',self:true},sc:'ancestral',tier:1,var:{totemarch:'Totem Call'},d:'Ward: Defence up for 3 turns'},
 an_heirloom:{n:'Heirloom Strike',t:'neutral',p:63,a:95,sc:'ancestral',tier:2},
 an_tend:{n:'Tend the Fire',t:'ember',p:0,a:100,st:{id:'an_hearth',self:true},sc:'ancestral',tier:2,var:{ingleward:'Inglenook'},d:'Heals 3% a round for 5 turns'},
 an_kinblow:{n:'Kinblow',t:'neutral',p:69,a:95,st:{id:'an_ward',ch:30,self:true},sc:'ancestral',tier:3,var:{cinderfox:'Fox-Kin Pounce'},d:'30%: Ward on self'},
 an_vigil:{n:'Vigil',t:'neutral',p:0,a:100,fx:'guard',pri:1,st:{id:'an_ward',self:true},sc:'ancestral',tier:3,var:{cairnold:'Cairn Vigil'},d:'Blocks most damage, then Ward'},
 an_ashes:{n:'Ash of Elders',t:'ember',p:70,a:95,st:{id:'an_hearth',ch:25,self:true},sc:'ancestral',tier:4,d:'25%: Hearthwarm on self'},
 an_rest:{n:'Lay to Rest',t:'neutral',p:71,a:95,fx:'jinx',sc:'ancestral',tier:4,d:'Lowers Attack'},
 an_lineage:{n:'Long Lineage',t:'neutral',p:84,a:90,sc:'ancestral',tier:5},
 an_kiln:{n:'Kiln Heart',t:'ember',p:0,a:100,fx:'mend',heal:.2,st:{id:'an_hearth',self:true},sc:'ancestral',tier:5,var:{kilnhound:'Furnace Heart'},d:'Heals 20%, then Hearthwarm'},
 an_rite:{n:'Rite of Names',t:'neutral',p:0,a:100,st:{id:'an_honor',self:true},sc:'ancestral',tier:6,d:'Honored: Attack and Defence up for 3 turns'},
 an_pyre:{n:'Ancestor Pyre',t:'ember',p:88,a:85,sc:'ancestral',tier:6,var:{smolt:'Little Pyre'}}
});
Object.assign(STATUS,{
 an_ward:{n:'Ward',i:'🛡️',lbl:'Warded',bad:false,dur:[3,3],stack:'refresh',mod:{def:1.25},txt:{on:'The old names stand behind {n}.',off:'{n}\'s ward fades.'}},
 an_hearth:{n:'Hearthwarm',i:'🔥',lbl:'Hearth',bad:false,dur:[5,5],stack:'refresh',tick:-.03,txt:{on:'{n} is warmed by the hearth.',tick:'{n} mends by the fire.',off:'{n}\'s hearth burns low.'}},
 an_honor:{n:'Honored',i:'🏺',lbl:'Honored',bad:false,dur:[3,3],stack:'refresh',mod:{atk:1.25,def:1.25},txt:{on:'Every ancestor of {n} answers at once.',off:'{n}\'s ancestors fall quiet.'}}
});
SC_LEARN.ancestral=[[1,'an_spark'],[1,'an_call'],[8,'headbutt'],[12,'an_heirloom'],[14,'an_tend'],[30,'an_kinblow'],[34,'an_vigil'],[55,'an_ashes'],[58,'an_rest'],[85,'an_lineage'],[88,'an_kiln'],[125,'an_rite'],[128,'an_pyre']];
