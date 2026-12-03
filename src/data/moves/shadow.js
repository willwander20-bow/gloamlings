/* Shadow school moves (batch 3). Signature: priority strikes, blind, Dread, and Shroud (evasion).
   - Moves go into MV below, ids prefixed 'sh_' (fields: see data/moves.js).
   - New statuses go into STATUS below (fields: see data/statuses.js).
   - SC_LEARN.shadow is the learnset, [[level, moveId], ...] on the 155 scale, weakest first.
   Engine gap: sh_shroud's evade field (chance a foe's aimed move misses its holder) is not read by
   battle.js yet; until it is, Shroud only raises Speed. */
Object.assign(MV,{
 sh_flicker:{n:'Shade Flick',t:'dusk',p:36,a:100,pri:1,d:'Strikes first',sc:'shadow',tier:1,var:{gloamlet:'Gloam Flick'}},
 sh_murk:{n:'Murk',t:'dusk',p:0,a:90,st:{id:'blind'},d:'Blinds the foe',sc:'shadow',tier:1},
 sh_cut:{n:'Night Cut',t:'dusk',p:56,a:95,st:{id:'blind',ch:20},d:'May blind',sc:'shadow',tier:2},
 sh_fade:{n:'Fade',t:'dusk',p:0,a:100,pri:1,st:{id:'sh_shroud',self:true},d:'Hard to hit, faster',sc:'shadow',tier:2,var:{vesperling:'Vesper Fade'}},
 sh_stalk:{n:'Stalk',t:'dusk',p:48,a:100,pri:1,d:'Strikes first',sc:'shadow',tier:2},
 sh_fang:{n:'Dusk Fang',t:'dusk',p:74,a:95,st:{id:'blind',ch:30},d:'May blind',sc:'shadow',tier:3},
 sh_whisper:{n:'Whisper in the Dark',t:'dusk',p:0,a:95,st:{id:'sh_dread'},d:'Fills the foe with dread',sc:'shadow',tier:3,var:{umbralisk:'Umbral Stare'}},
 sh_knife:{n:'Knife in the Dark',t:'dusk',p:70,a:95,pri:1,d:'Strikes first',sc:'shadow',tier:4},
 sh_nightfall:{n:'Nightfall',t:'dusk',p:88,a:90,st:{id:'sh_dread',ch:30},d:'May cause dread',sc:'shadow',tier:4},
 sh_meld:{n:'Shadowmeld',t:'dusk',p:60,a:100,pri:1,st:{id:'sh_shroud',self:true},d:'Strikes first, then hides',sc:'shadow',tier:5},
 sh_eclipse:{n:'Eclipse',t:'dusk',p:95,a:90,st:{id:'blind',ch:50},d:'Often blinds',sc:'shadow',tier:5},
 sh_dark:{n:'Total Dark',t:'dusk',p:128,a:80,st:{id:'sh_dread',ch:40},d:'May cause dread',sc:'shadow',tier:6}
});
Object.assign(STATUS,{
 sh_shroud:{n:'Shroud',i:'🌫️',lbl:'Shrouded',bad:false,dur:[2,3],stack:'refresh',evade:.3,mod:{spd:1.25},txt:{on:'{n} melts into the dark.',off:'{n} steps out of hiding.'}},
 sh_dread:{n:'Dread',i:'😨',lbl:'Dreading',bad:true,dur:[2,3],stack:'refresh',mod:{atk:.8,spd:.9},txt:{on:'Something in the dark unnerves {n}.',off:'{n} shakes off the dread.'}}
});
SC_LEARN.shadow=[[1,'sh_flicker'],[5,'sh_murk'],[9,'headbutt'],[12,'sh_cut'],[18,'sh_fade'],[24,'sh_stalk'],[30,'sh_fang'],[40,'sh_whisper'],[55,'sh_knife'],[70,'sh_nightfall'],[85,'sh_meld'],[100,'sh_eclipse'],[125,'sh_dark']];
