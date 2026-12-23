/* ============ region shops: today's stock and prices ============ */
/* Data: SHOPS and STOCK (data/shops.js). Only what was bought is saved: S.shop={day,sold:{'reed.tonic':2}}. */
const shopDay=()=>todayKey();
const shopIds=()=>foodRegionOrder().filter(regionOpenById);
const shopSold=()=>{if(!S.shop||S.shop.day!==shopDay())S.shop={day:shopDay(),sold:{}};return S.shop.sold};
const goods=k=>FOOD[k]||ITEMS[k]||CHARMS[k];
const goodsPrice=k=>k==='charm'?CHARM_PRICE:ITEMS[k]?itemPrice(k):FOOD[k].price;
const shipPrice=k=>Math.ceil(goodsPrice(k)*(1+STOCK.ship));
/* a region's own battle item, and everything that can only be had from that region */
const localItem=id=>Object.keys(ITEMS).find(k=>ITEMS[k].local&&ITEMS[k].r===id);
const localGoods=id=>[...marketOf(id),localItem(id),...Object.keys(ITEMS).filter(k=>ITEMS[k].r===id&&!ITEMS[k].local)].filter(Boolean);
/* a number for this shop, item and day in [a,b] */
const shopRoll=(id,k,[a,b])=>a+Math.floor(ptRng(`${shopDay()} ${id} ${k}`)()*(b-a+1));
/* today's three shelves: rows of {k, left (null = never runs out), price, from}, plus `out`, what the region has none of today */
function shopStock(id){const sold=shopSold(),r=ptRng(`${shopDay()} ${id}`);
  const row=(k,range,x)=>({k,left:STOCK.always.includes(k)?null:Math.max(0,shopRoll(id,k,range)-(sold[id+'.'+k]||0)),price:goodsPrice(k),...x});
  const own=[...marketOf(id),localItem(id)].filter(Boolean),may=own.filter(k=>!FOOD[k]||FOOD[k].k!=='hearty');
  const out=r()<STOCK.miss?[may[Math.floor(r()*may.length)]]:[];
  const market=own.filter(k=>!out.includes(k)).map(k=>row(k,STOCK.kind[FOOD[k]?FOOD[k].k:'local']));
  const staples=[...Object.keys(FOOD).filter(k=>!FOOD[k].r),'charm'].map(k=>row(k,STOCK.kind.staple));
  const pharmacy=Object.keys(ITEMS).filter(k=>!ITEMS[k].local&&!ITEMS[k].gift&&(!ITEMS[k].r||ITEMS[k].r===id)).map(k=>row(k,STOCK.pharmacy[k]));
  return {market,staples,pharmacy,out,special:shopSpecials(id).map(({k,from})=>row(k,STOCK.special,{price:shipPrice(k),from}))}}
/* goods from the other regions, in an order that is fixed for the day; a few may come from the next region, still closed */
function shopSpecials(id){const open=shopIds(),all=foodRegionOrder(),next=all.find(x=>!open.includes(x));
  let ahead=open.length>1?STOCK.ahead.more:STOCK.ahead.one;
  return all.filter(x=>x!==id&&(open.includes(x)||x===next)).flatMap(from=>localGoods(from).filter(k=>from!==next||FOOD[k]).map(k=>({k,from,o:ptRng(`${shopDay()} ${id} > ${k}`)()})))
    .sort((a,b)=>a.o-b.o).filter(x=>x.from!==next||ahead-->0).slice(0,STOCK.specials)}
/* buys one; returns true if it went through */
function shopBuy(id,k,special){
  if(k==='bed'){if(S.bed||S.glints<BED_PRICE)return false;S.glints-=BED_PRICE;S.bed=true;return true}
  const st=shopStock(id),x=(special?st.special:[...st.market,...st.staples,...st.pharmacy]).find(y=>y.k===k);
  if(!x||x.left===0||S.glints<x.price||packFull())return false;
  S.glints-=x.price;S.inv[k]=(S.inv[k]||0)+1;if(x.left!==null){const s=shopSold();s[id+'.'+k]=(s[id+'.'+k]||0)+1}return true}
/* the heron, drawn to the same 200x240 board as the portraits */
const heronFace=()=>`<svg viewBox="0 0 200 240" aria-hidden="true"><rect width="200" height="240" fill="#2f6b58"/><path d="M14 240C20 176 60 150 104 152C150 154 180 186 186 240Z" fill="#7f97ab"/><path d="M60 240C62 204 82 180 112 176L128 240Z" fill="#a9bccb"/><path d="M84 178C70 146 118 132 104 98C98 82 104 58 124 56C146 56 152 76 142 92C132 112 142 130 134 150C130 166 122 178 118 186Z" fill="#dfe7ec"/><path d="M108 78C88 66 62 62 34 70C60 72 84 84 102 94Z" fill="#26323e"/><path d="M106 72C112 50 138 46 148 66C136 62 122 66 112 82Z" fill="#26323e"/><path d="M142 74L196 92L140 92Z" fill="#e0a53a"/><path d="M142 84L196 92L140 92Z" fill="#b97f22"/><circle cx="130" cy="77" r="6.500" fill="#ffd25e"/><circle cx="131.500" cy="78" r="3" fill="#16202a"/><path d="M121 72L139 73" stroke="#26323e" stroke-width="4" stroke-linecap="round"/></svg>`;

/* ---- room in the Den and the Pack ---- */
/* S.room={den:{reed:1},pack:{}}: the shops whose expansion has been bought. Filled in lazily, so it needs no save step. */
const roomHas=(what,id)=>!!(S.room&&S.room[what]&&S.room[what][id]);
const roomCap=what=>foodRegionOrder().reduce((a,id,i)=>a+(roomHas(what,id)?ROOM[what].add[i]:0),ROOM[what].start);
const denFull=()=>S.crea.length>=roomCap('den');
const packCount=()=>Object.keys(S.inv).reduce((a,k)=>a+(k==='gilded'?0:Math.max(0,S.inv[k]||0)),0);
const packFull=()=>packCount()>=roomCap('pack');
/* the cheapest expansion still for sale: the first open shop that has one, else the next shop to open */
const roomNext=what=>{const all=foodRegionOrder(),left=all.filter(id=>!roomHas(what,id));return left.find(regionOpenById)||left[0]||''};
const roomWhere=what=>{const id=roomNext(what);return !id?'':regionOpenById(id)?`${SHOPS[id].n} in ${REGION[id].n} sells more room.`:`The shop in ${REGION[id].n} will sell more room.`};
const denFullMsg=()=>['Your Den is full.',roomWhere('den'),'Releasing someone makes room too.'].filter(Boolean).join(' ');
const packFullMsg=()=>['Your Pack is full.',roomWhere('pack'),'Using things up makes room too.'].filter(Boolean).join(' ');
/* something found after a fight: goes in the Pack, or is left behind. Returns the line for the result screen. */
function packFind(k,got){if(packFull())return `${got} No room in your Pack, so it stayed there.`;S.inv[k]=(S.inv[k]||0)+1;return got}
function roomBuy(what,id){const i=foodRegionOrder().indexOf(id);if(!ROOM[what]||i<0||!regionOpenById(id)||roomHas(what,id)||S.glints<ROOM[what].price[i])return false;
  S.glints-=ROOM[what].price[i];S.room=S.room||{};(S.room[what]=S.room[what]||{})[id]=1;return true}
