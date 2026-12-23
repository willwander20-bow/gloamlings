/* ============ SHOPS: one per region ============ */
/* A strip of the open regions, then one shop: its keeper and three shelves, one tap apart. Stock and prices: js/shops.js. */
const SHELVES=[['market','Market'],['pharmacy','Pharmacy'],['special','Specials'],['room','Upgrades']];
let shelf='market';
const shopAt=()=>{const ids=shopIds();return ids.includes(S.shopAt)?S.shopAt:ids[ids.length-1]};
/* time until the shelves are filled again: local midnight */
function restockIn(){const n=new Date(),m=new Date(n.getFullYear(),n.getMonth(),n.getDate()+1)-n,h=Math.floor(m/36e5);return h?`${h} h`:`${Math.max(1,Math.ceil(m/6e4))} min`}
function shopRow(x){const t=goods(x.k),f=FOOD[x.k],sold=x.left===0,have=S.inv[x.k]||0;
  return `<div class="item shi${sold?' sold':''}"><span class="ic">${t.i}</span><span class="grow"><div class="nm">${t.n}</div>${x.from?`<div class="ds"><span class="shfrom" style="--c:${mapCol(REGION[x.from])}">From ${esc(REGION[x.from].n)}</span></div>`:''}<div class="ds">${t.d}</div>${f&&f.dish?`<div class="ds"><b>${dishRule(x.k)}</b> Belly ${DISH.room} or lower.</div>`:''}
   <div class="shn">${x.left===null?'Always in':sold?'Gone until tomorrow':`${x.left} left today`}${have?` · you have ${have}`:''}</div></span><button class="btn sm" data-buy="${x.k}" ${sold||S.glints<x.price||packFull()?'disabled':''} aria-label="Buy ${t.n} for ${x.price} glints">${sold?'Sold out':`<i class="glint"></i>${x.price}`}</button></div>`}
/* things you buy once: this shop's Den and Pack expansions, and the bed in the first shop */
function roomRow(what,id){const i=foodRegionOrder().indexOf(id),r=ROOM[what],cap=roomCap(what),has=roomHas(what,id),n=what==='den'?S.crea.length:packCount();
  return `<div class="item shi"><span class="ic">${ICON[what]}</span><span class="grow"><div class="nm">${r.n}</div><div class="ds">${what==='den'?`Room for ${r.add[i]} more Gloamlings.`:`Room for ${r.add[i]} more items.`}</div><div class="shn">${has?`You hold ${n} of ${cap}`:`${cap} now, ${cap+r.add[i]} with this · you have ${n}`}</div></span>${has?'<span class="tag" style="background:var(--good)">Owned</span>':`<button class="btn sm" data-room="${what}" ${S.glints<r.price[i]?'disabled':''} aria-label="Buy ${r.n} for ${r.price[i]} glints"><i class="glint"></i>${r.price[i].toLocaleString('en-US')}</button>`}</div>`}
function shelfHtml(id,st){const list=ks=>`<div class="list">${ks.map(shopRow).join('')}</div>`;
  if(shelf==='room')return `<p class="muted shp">Bought once, kept for good. Every shop sells one of each.</p><div class="list">${roomRow('den',id)}${roomRow('pack',id)}${id===foodRegionOrder()[0]?`<div class="item"><span class="ic">${ico('bed')}</span><span class="grow"><div class="nm">Cosy Bed</div><div class="ds">Rest restores energy half again as fast, and HP faster too. Permanent.</div></span>${S.bed?'<span class="tag" style="background:var(--good)">Owned</span>':`<button class="btn sm" data-buy="bed" ${S.glints<BED_PRICE?'disabled':''}><i class="glint"></i>${BED_PRICE}</button>`}</div>`:''}</div>`;
  if(shelf==='pharmacy')return list(st.pharmacy);
  if(shelf==='special')return `<p class="muted shp">Sent over from other regions. Prices include a quarter extra for shipping.</p>${st.special.length?list(st.special):''}`;
  return `<div class="fgh">From ${esc(REGION[id].n)}</div>${list(st.market)}${st.out.length?`<p class="muted shp">Not in today: ${st.out.map(k=>goods(k).n).join(', ')}.</p>`:''}<div class="fgh">Everyday</div>${list(st.staples)}`}
function renderShop(m){const ids=shopIds(),id=shopAt(),sh=SHOPS[id],st=shopStock(id),next=foodRegionOrder().find(x=>!ids.includes(x)),x0=($('.shstrip',m)||{}).scrollLeft;
  m.innerHTML=`<div class="shstrip" role="group" aria-label="Choose a region's shop">${ids.map(i=>`<button data-shopat="${i}" ${i===id?'aria-current="true"':''}><span class="mnum" style="background:${mapCol(REGION[i])}">${REGION[i].ord}</span>${esc(REGION[i].n)}</button>`).join('')}${next?`<span class="shlock">${esc(REGION[next].n)}: not open yet</span>`:''}</div>
   <div class="card shtop"><div class="shband">${scenery(id,{band:1})}</div><div class="shkeep"><div class="shface">${sh.face?portrait({school:REGION[id].sc,...sh.face}):heronFace()}</div><div class="grow"><h2>${esc(sh.n)}</h2><div class="muted">${esc(sh.by)}</div></div></div>
   <p class="shsay">${esc(sh.say[dayNum(shopDay())%sh.say.length])}</p></div>
   <div class="shtabs" role="tablist">${SHELVES.map(([k,n])=>`<button role="tab" data-shelf="${k}" aria-selected="${k===shelf}">${n}</button>`).join('')}</div>
   ${shelf==='room'?'':`<div class="shnew">${packFull()?`<b class="taste-warn">${esc(packFullMsg())}</b>`:`New stock at midnight, in ${restockIn()} · Pack ${packCount()} of ${roomCap('pack')}`}${guideQ('shops','shops and your Pack')}</div>`}
   ${shelfHtml(id,st)}`;
  const strip=$('.shstrip',m),cur=$('[aria-current]',strip);if(x0!=null)strip.scrollLeft=x0;if(cur){const a=cur.offsetLeft,b=a+cur.offsetWidth;if(a<strip.scrollLeft||b>strip.scrollLeft+strip.clientWidth)strip.scrollLeft=a-16}
  m.onclick=e=>{m.classList.remove('viewin');/* the entrance fade is for arriving, not for every tap */const q=a=>e.target.closest('['+a+']');let b;
    if(b=q('data-shopat')){S.shopAt=b.dataset.shopat;SFX.tap();save();renderShop(m);return}
    if(b=q('data-shelf')){shelf=b.dataset.shelf;SFX.tap();renderShop(m);return}
    if((b=q('data-room'))&&!b.disabled&&roomBuy(b.dataset.room,id)){SFX.buy();save();renderShop(m);refreshHeader();return}
    if((b=q('data-buy'))&&!b.disabled&&shopBuy(id,b.dataset.buy,shelf==='special')){SFX.buy();save();renderShop(m);refreshHeader()}}}
