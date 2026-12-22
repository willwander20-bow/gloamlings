/* sw:[lo,hi] is Chaos's swingy power: each hit multiplies p by a random value in that range.
   The foe AI weighs these moves at the middle of the range. */
Object.assign(MV,{
 ch_spark:{n:'Wild Spark',t:'spark',p:45,a:100,sw:[.6,1.4],sc:'chaos',tier:1,var:{zipwing:'Zipzap'},d:'Power swings from 27 to 63'},
 ch_jitter:{n:'Jitter',t:'spark',p:0,a:95,st:{id:'ch_scramble'},sc:'chaos',tier:1,d:'Scrambles: may mix up orders, less accurate'},
 ch_coin:{n:'Coin-Flip Jolt',t:'spark',p:55,a:95,sw:[.6,1.4],sc:'chaos',tier:2,var:{zapbean:'Bean Toss',haplet:'Tail Roll',hazardillo:'Tail Roll'},d:'Power swings from 33 to 77'},
 ch_rile:{n:'Rile Up',t:'spark',p:0,a:90,st:{id:'frenzy'},sc:'chaos',tier:2,d:'Frenzies the foe: stronger but erratic'},
 ch_overload:{n:'Overload',t:'spark',p:0,a:100,st:{id:'ch_surge',self:true},sc:'chaos',tier:3,d:'Surge: Attack up, Defence and aim down'},
 ch_scatter:{n:'Scatterbolt',t:'spark',p:61,a:85,sw:[.6,1.4],st:{id:'ch_scramble',ch:25},sc:'chaos',tier:3,var:{voltmoth:'Mothstorm Scatter'},d:'Swingy, 25% to scramble'},
 ch_roulette:{n:'Ember Roulette',t:'ember',p:67,a:90,sw:[.6,1.4],sc:'chaos',tier:4,var:{cinderbun:'Bunfire Roulette'},d:'Power swings from 40 to 94'},
 ch_madcap:{n:'Madcap Dive',t:'spark',p:77,a:90,st:{id:'frenzy',self:true},sc:'chaos',tier:4,var:{skybeak:'Skyfall Madcap'},d:'Big hit, then the user goes into a frenzy'},
 ch_maybe:{n:'Storm of Maybe',t:'spark',p:75,a:85,sw:[.6,1.4],sc:'chaos',tier:5,var:{cataclodon:'Landslide of Maybe'},d:'Power swings from 45 to 105'},
 ch_static:{n:'Static Riot',t:'spark',p:78,a:90,st:{id:'ch_scramble',ch:40},sc:'chaos',tier:5,var:{thunderveil:'Veil of Static'},d:'40% to scramble'},
 ch_entropy:{n:'Entropy',t:'spark',p:84,a:80,sw:[.6,1.4],sc:'chaos',tier:6,var:{jaxen:'Jackpot'},d:'Power swings from 50 to 118'},
 ch_unravel:{n:'Unravel',t:'spark',p:85,a:90,st:{id:'frenzy',ch:50},sc:'chaos',tier:6,d:'50% to frenzy the foe'}
});
Object.assign(STATUS,{
 ch_scramble:{n:'Scramble',lbl:'Scrambled',bad:true,dur:[2,2],stack:'refresh',ignore:.3,mod:{acc:.85},txt:{on:'{n} gets its wires crossed.',ignore:'{n} mixes up its orders.',off:'{n} unscrambles.'}},
 ch_surge:{n:'Surge',lbl:'Surging',bad:false,dur:[2,3],stack:'refresh',mod:{atk:1.3,def:.8,acc:.9},txt:{on:'{n} crackles with too much power.',off:'{n} powers down.'}}
});
SC_LEARN.chaos=[[1,'ch_spark'],[1,'ch_jitter'],[7,'headbutt'],[12,'ch_coin'],[12,'ch_rile'],[30,'ch_overload'],[30,'ch_scatter'],[55,'ch_roulette'],[55,'ch_madcap'],[85,'ch_maybe'],[85,'ch_static'],[125,'ch_entropy'],[125,'ch_unravel']];
