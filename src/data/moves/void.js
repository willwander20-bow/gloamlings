/* Void school moves (batch 2). Signature: strip buffs (Strip status) and ignore guard.
   pierce:true marks moves meant to ignore Guard. The engine does not read it yet (listed in the
   PR as an engine gap), so until then they hit like normal moves.
   vo_fade is a damage-over-time status that Blood shrugs off: living blood refuses emptiness.
   No Void species exist yet, so no line-specific names. Learnset is weakest first. */
Object.assign(MV,{
 vo_erase:{n:'Erase',t:'neutral',p:38,a:100,sc:'void',tier:1},
 vo_unravel:{n:'Unravel',t:'dusk',p:0,a:95,sc:'void',tier:1,st:{id:'expose'},d:'Strips raised stats and Guard'},
 vo_gnaw:{n:'Gnaw of Nothing',t:'dusk',p:56,a:95,sc:'void',tier:2,st:{id:'vo_fade',ch:30},d:'May make the foe fade'},
 vo_undo:{n:'Undo',t:'dusk',p:0,a:90,sc:'void',tier:2,st:{id:'vo_unmade'},d:'Weakens the foe'},
 vo_through:{n:'Pass Through',t:'dusk',p:70,a:95,sc:'void',tier:3,pierce:true,d:'Ignores Guard'},
 vo_fadeout:{n:'Fade Out',t:'dusk',p:0,a:90,sc:'void',tier:3,st:{id:'vo_fade'},d:'Makes the foe fade'},
 vo_maw:{n:'Open Maw',t:'dusk',p:88,a:90,sc:'void',tier:4,st:{id:'expose',ch:30},d:'May strip the foe'},
 vo_absence:{n:'Absence',t:'dusk',p:84,a:95,sc:'void',tier:4,pierce:true,st:{id:'vo_unmade',ch:30},d:'Ignores Guard, may weaken'},
 vo_swallow:{n:'Swallow',t:'dusk',p:100,a:90,sc:'void',tier:5,st:{id:'vo_fade',ch:30},d:'May make the foe fade'},
 vo_nothing:{n:'Nothing Left',t:'dusk',p:108,a:85,sc:'void',tier:5,pierce:true,st:{id:'expose',ch:40},d:'Ignores Guard, may strip'},
 vo_unmake:{n:'Unmake',t:'dusk',p:125,a:85,sc:'void',tier:6,pierce:true,st:{id:'vo_unmade',ch:40},d:'Ignores Guard, may weaken'},
 vo_horizon:{n:'Event Horizon',t:'dusk',p:136,a:80,sc:'void',tier:6,st:{id:'vo_fade',ch:50},d:'May make the foe fade'}
});
Object.assign(STATUS,{
 vo_unmade:{n:'Unmade',i:'🫥',lbl:'Unmade',bad:true,dur:[3,3],stack:'refresh',mod:{def:.75,atk:.9},txt:{on:'Parts of {n} are missing.',off:'{n} fills back in.'}},
 vo_fade:{n:'Fade',i:'🌫️',lbl:'Fading',bad:true,dur:[3,3],stack:'refresh',tick:.05,immune:['blood'],txt:{on:'{n} starts to fade.',tick:'{n} fades a little more.',off:'{n} comes back into focus.'}}
});
SC_LEARN.void=[[1,'vo_erase'],[6,'vo_unravel'],[10,'headbutt'],[12,'vo_gnaw'],[18,'vo_undo'],[30,'vo_through'],[38,'vo_fadeout'],[55,'vo_maw'],[65,'vo_absence'],[85,'vo_swallow'],[100,'vo_nothing'],[125,'vo_unmake'],[140,'vo_horizon']];
