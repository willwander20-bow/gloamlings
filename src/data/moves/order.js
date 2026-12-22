Object.assign(MV,{
 or_tap:{n:'Gavel Tap',t:'dusk',p:48,a:100,sc:'order',tier:1,d:'A plain, firm strike'},
 or_firm:{n:'Stand Firm',t:'dusk',p:0,a:100,st:{id:'or_bulwark',self:true},sc:'order',tier:1,d:'Bulwark: Defence up for 3 turns'},
 or_clause:{n:'Binding Clause',t:'dusk',p:38,a:100,st:{id:'bind'},sc:'order',tier:2,d:'Binds: slower, no swapping'},
 or_rule:{n:'Rule Strike',t:'dusk',p:60,a:95,sc:'order',tier:2,var:{hushling:'Hush Strike'},d:'A measured blow'},
 or_edict:{n:'Edict Shield',t:'dusk',p:0,a:100,pri:1,fx:'guard',st:{id:'or_bulwark',self:true},sc:'order',tier:3,var:{shellby:'Shell Statute'},d:'Blocks most damage, then Bulwark'},
 or_writ:{n:'Writ of Stillness',t:'dusk',p:66,a:95,st:{id:'bind',ch:40},sc:'order',tier:3,var:{murkowl:'Hush Order'},d:'40% to bind'},
 or_decree:{n:'Decree',t:'dusk',p:72,a:95,fx:'rattle',sc:'order',tier:4,var:{mantissa:'Final Digit'},d:'Lowers Defence'},
 or_ledger:{n:'Iron Ledger',t:'dusk',p:0,a:90,st:{id:'or_shackle'},sc:'order',tier:4,d:'Shackles: much slower, no swapping'},
 or_tidewall:{n:'Tidewall Mandate',t:'tide',p:78,a:90,st:{id:'or_bulwark',ch:50,self:true},sc:'order',tier:5,var:{shellby:'Shellwall Mandate'},d:'50% to raise Bulwark'},
 or_court:{n:'Court of Dusk',t:'dusk',p:80,a:90,st:{id:'bind',ch:35},sc:'order',tier:5,var:{duskwarden:"Warden's Verdict"},d:'35% to bind'},
 or_law:{n:'Unbending Law',t:'dusk',p:0,a:100,pri:1,fx:'guard',st:{id:'or_shackle'},sc:'order',tier:6,d:'Blocks most damage and shackles the foe'},
 or_judgement:{n:'Final Judgement',t:'dusk',p:95,a:85,st:{id:'or_shackle',ch:30},sc:'order',tier:6,d:'30% to shackle'}
});
Object.assign(STATUS,{
 or_bulwark:{n:'Bulwark',lbl:'Bulwark',bad:false,dur:[3,3],stack:'refresh',mod:{def:1.35},txt:{on:'{n} plants its feet.',off:'{n} eases its stance.'}},
 or_shackle:{n:'Shackle',lbl:'Shackled',bad:true,dur:[3,3],stack:'extend',max:5,trap:true,mod:{spd:.55},txt:{on:'{n} is shackled by the rules.',off:'{n} is released on appeal.'}}
});
SC_LEARN.order=[[1,'or_tap'],[1,'or_firm'],[7,'headbutt'],[12,'or_clause'],[12,'or_rule'],[30,'or_edict'],[30,'or_writ'],[55,'or_decree'],[55,'or_ledger'],[85,'or_tidewall'],[85,'or_court'],[125,'or_law'],[125,'or_judgement']];
