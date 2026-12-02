/* sw:[lo,hi] is Chaos's swingy power: the engine is meant to multiply p by a random value in that range.
   Until battle.js reads it (listed as an engine gap in the PR), these moves hit at plain p. */
Object.assign(MV,{
 ch_spark:{n:'Wild Spark',t:'spark',p:40,a:100,sw:[.5,1.5],sc:'chaos',tier:1,var:{zipwing:'Zipzap'},d:'Power swings from 20 to 60'},
 ch_jitter:{n:'Jitter',t:'neutral',p:0,a:95,st:{id:'ch_scramble'},sc:'chaos',tier:1,d:'Scrambles: may mix up orders, less accurate'},
 ch_coin:{n:'Coin-Flip Jolt',t:'spark',p:62,a:95,sw:[.3,1.7],sc:'chaos',tier:2,var:{zapbean:'Bean Toss'},d:'Power swings from 19 to 105'},
 ch_rile:{n:'Rile Up',t:'neutral',p:0,a:90,st:{id:'frenzy'},sc:'chaos',tier:2,d:'Frenzies the foe: stronger but erratic'},
 ch_overload:{n:'Overload',t:'neutral',p:0,a:100,st:{id:'ch_surge',self:true},sc:'chaos',tier:3,d:'Surge: Attack up, Defence and aim down'},
 ch_scatter:{n:'Scatterbolt',t:'spark',p:76,a:85,sw:[.4,1.6],st:{id:'ch_scramble',ch:25},sc:'chaos',tier:3,var:{voltmoth:'Mothstorm Scatter'},d:'Swingy, 25% to scramble'},
 ch_roulette:{n:'Ember Roulette',t:'ember',p:88,a:90,sw:[.2,1.8],sc:'chaos',tier:4,var:{cinderbun:'Bunfire Roulette'},d:'Power swings from 18 to 158'},
 ch_madcap:{n:'Madcap Dive',t:'spark',p:94,a:90,st:{id:'frenzy',self:true},sc:'chaos',tier:4,var:{skybeak:'Skyfall Madcap'},d:'Big hit, then the user goes into a frenzy'},
 ch_maybe:{n:'Storm of Maybe',t:'spark',p:105,a:85,sw:[.3,1.7],sc:'chaos',tier:5,d:'Power swings from 32 to 179'},
 ch_static:{n:'Static Riot',t:'spark',p:96,a:90,st:{id:'ch_scramble',ch:40},sc:'chaos',tier:5,var:{thunderveil:'Veil of Static'},d:'40% to scramble'},
 ch_entropy:{n:'Entropy',t:'neutral',p:125,a:80,sw:[.1,2],sc:'chaos',tier:6,var:{jaxen:'Jackpot'},d:'Power swings from 12 to 250'},
 ch_unravel:{n:'Unravel',t:'spark',p:110,a:90,st:{id:'frenzy',ch:50},sc:'chaos',tier:6,d:'50% to frenzy the foe'}
});
Object.assign(STATUS,{
 ch_scramble:{n:'Scramble',i:'🎲',lbl:'Scrambled',bad:true,dur:[2,2],stack:'refresh',ignore:.3,mod:{acc:.85},txt:{on:'{n} gets its wires crossed.',ignore:'{n} mixes up its orders.',off:'{n} unscrambles.'}},
 ch_surge:{n:'Surge',i:'⚡',lbl:'Surging',bad:false,dur:[2,3],stack:'refresh',mod:{atk:1.3,def:.8,acc:.9},txt:{on:'{n} crackles with too much power.',off:'{n} powers down.'}}
});
SC_LEARN.chaos=[[1,'ch_spark'],[1,'ch_jitter'],[7,'headbutt'],[12,'ch_coin'],[12,'ch_rile'],[30,'ch_overload'],[30,'ch_scatter'],[55,'ch_roulette'],[55,'ch_madcap'],[85,'ch_maybe'],[85,'ch_static'],[125,'ch_entropy'],[125,'ch_unravel']];
