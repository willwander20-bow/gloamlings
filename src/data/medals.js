/* hide(s): true while its name would give something away. The Guide shows it as ??? until then. */
const MEDALS=[
 {id:'hatch',n:'First hatch',d:'Something is alive because of you.',f:s=>s.stats.hatched>=1},
 {id:'five',n:'Five kinds',d:'Own five different species.',f:s=>Object.keys(s.owned).length>=5},
 {id:'wins',n:'Ten wins',d:'Win ten battles.',f:s=>s.stats.wins>=10},
 {id:'evo',n:'Grown up',d:'Evolve a Gloamling.',f:s=>s.stats.evolves>=1},
 {id:'bond',n:'Best friends',d:'Max out a bond.',f:s=>s.crea.some(c=>c.bond>=100)},
 {id:'silas',n:'Silas approves',d:'Receive Silas’s gift.',f:s=>!!s.owned.backlink},
 {id:'guide',n:'Field complete',d:'Record every species.',f:s=>ORDER.every(id=>SP[id].legend||s.seen[id])},
 {id:'clear',n:'Stormcrown',d:'Beat Thane Orrin.',f:s=>!!s.cleared.ridge,hide:()=>!regionOpenById('ridge')},
 {id:'metash',n:'The Blue One',d:'Meet the legendary Ashmere.',f:s=>!!s.seen.ashmere,hide:s=>!s.seen.ashmere},
 {id:'metjax',n:'The Dark One',d:'Meet the legendary Jaxen.',f:s=>!!s.seen.jaxen,hide:s=>!s.seen.jaxen},
 {id:'half',n:'Half a key',d:'Hold six pieces of the gate key.',f:()=>keyCount()>=6},
 {id:'null',n:'Something from nothing',d:'Beat Margrave Null.',f:s=>!!s.cleared.nullreach,hide:()=>!regionOpenById('nullreach')},
 {id:'key',n:'The whole key',d:'Hold all eleven pieces of the gate key.',f:()=>keyCount()>=11},
 {id:'hounds',n:'Good dogs',d:'Have both hounds at your side.',f:s=>!!(s.owned.jaxen&&s.owned.ashmere),hide:s=>!(s.seen.jaxen&&s.seen.ashmere)},
 {id:'end',n:'To the last page',d:'See the story through.',f:s=>!!s.ending},
 {id:'elder',n:'Respect your elders',d:'Beat an Elder.',f:s=>(s.stats.elders||0)>=1,hide:()=>!lateOpen()},
 {id:'trips',n:'Well travelled',d:'Welcome home ten expeditions.',f:s=>(s.stats.trips||0)>=10,hide:()=>!tripSlots()},
 {id:'road',n:'Past the lamps',d:'Clear step 10 of the Night Road.',f:s=>(s.roadBest||0)>=10,hide:()=>!lateOpen()},
 {id:'far',n:'Where the road gives up',d:'Clear step 30 of the Night Road.',f:s=>(s.roadBest||0)>=30,hide:()=>!lateOpen()}
];

