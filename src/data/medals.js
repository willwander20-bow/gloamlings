const MEDALS=[
 {id:'hatch',n:'First hatch',d:'Something is alive because of you.',f:s=>s.stats.hatched>=1},
 {id:'five',n:'Five kinds',d:'Own five different species.',f:s=>Object.keys(s.owned).length>=5},
 {id:'wins',n:'Ten wins',d:'Win ten battles.',f:s=>s.stats.wins>=10},
 {id:'evo',n:'Grown up',d:'Evolve a Gloamling.',f:s=>s.stats.evolves>=1},
 {id:'bond',n:'Best friends',d:'Max out a bond.',f:s=>s.crea.some(c=>c.bond>=100)},
 {id:'silas',n:'Silas approves',d:'Receive Silas’s gift.',f:s=>!!s.owned.backlink},
 {id:'guide',n:'Field complete',d:'Record every species.',f:s=>ORDER.every(id=>SP[id].legend||s.seen[id])},
 {id:'clear',n:'Stormcrown',d:'Beat Thane Orrin.',f:s=>!!s.cleared.ridge},
 {id:'metash',n:'The Blue One',d:'Meet the legendary Ashmere.',f:s=>!!s.seen.ashmere},
 {id:'metjax',n:'The Dark One',d:'Meet the legendary Jaxen.',f:s=>!!s.seen.jaxen}
];

