function learnset(id){const sp=SP[id];if(id==='backlink')return [[1,'wikilink'],[1,'dry'],[8,'headbutt'],[10,'xref'],[16,'shade'],[22,'graph']];const p=POOL[sp.t];return [[1,'nuzzle'],[1,p[0]],[4,p[1]],[7,'headbutt'],[9,p[2]],[14,p[3]],[20,p[4]]]}
function moveset(id,L){const l=learnset(id).filter(x=>x[0]<=L).map(x=>x[1]);return l.slice(-4)}
function stat(id,L,k){const sp=SP[id];let v=STG[sp.s][k]*ARCH[sp.arch][k]*(1+(L-1)*.09)*(sp.boost||1);return Math.floor(k==='hp'?v+8:v)}
