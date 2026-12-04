/* ============ SHOP ============ */
function renderShop(m){
  const row=k=>{const f=FOOD[k];return `<div class="item"><span class="ic">${f.i}</span><span class="grow"><div class="nm">${f.n}</div><div class="ds">${f.d}</div></span><span class="mono muted">×${S.inv[k]||0}</span><button class="btn sm" data-buy="${k}" ${S.glints<f.price?'disabled':''}><i class="glint"></i>${f.price}</button></div>`};
  /* staples everywhere, then each open region's market (per region, so a city market can slot in later) */
  const markets=foodRegionOrder().filter(regionOpenById).map(id=>[foodRegionN(id),marketOf(id)]).filter(x=>x[1].length);
  const rows=`<div class="fgh">Staples</div>${Object.keys(FOOD).filter(k=>!FOOD[k].r).map(row).join('')}${markets.map(([n,ks])=>`<div class="fgh">${esc(n)} market</div>${ks.map(row).join('')}`).join('')}<div class="fgh">Supplies</div>`;
  m.innerHTML=`<div class="sectionh"><h2>Shop</h2><span class="muted">The stall keeper is a heron. It sighs a lot.</span></div>
   <div class="list">${rows}
   ${Object.keys(ITEMS).filter(k=>!ITEMS[k].r||regionOpenById(ITEMS[k].r)).map(k=>{const it=ITEMS[k];return `<div class="item"><span class="ic">${it.i}</span><span class="grow"><div class="nm">${it.n}</div><div class="ds">${it.d}</div></span><span class="mono muted">×${S.inv[k]||0}</span><button class="btn sm" data-buy="${k}" ${S.glints<it.price?'disabled':''}><i class="glint"></i>${it.price}</button></div>`}).join('')}
   <div class="item"><span class="ic">🧿</span><span class="grow"><div class="nm">Coax Charm</div><div class="ds">Used in a wild encounter. Works best on tired creatures.</div></span><span class="mono muted">×${S.inv.charm||0}</span><button class="btn sm" data-buy="charm" ${S.glints<25?'disabled':''}><i class="glint"></i>25</button></div>
   ${S.inv.gilded>0?`<div class="item"><span class="ic">✦</span><span class="grow"><div class="nm">Gilded Charm</div><div class="ds">${GILDED_D}</div></span><span class="mono muted">×${S.inv.gilded}</span><span class="tag" style="background:var(--muted)">Not for sale</span></div>`:''}
   <div class="item"><span class="ic">🛏️</span><span class="grow"><div class="nm">Cosy Bed</div><div class="ds">Rest restores energy half again as fast, and HP faster too. Permanent.</div></span>${S.bed?'<span class="tag" style="background:var(--good)">Owned</span>':`<button class="btn sm" data-buy="bed" ${S.glints<160?'disabled':''}><i class="glint"></i>160</button>`}</div></div>`;
  m.onclick=e=>{const b=e.target.closest('[data-buy]');if(!b)return;const k=b.dataset.buy;const price=k==='bed'?160:k==='charm'?25:ITEMS[k]?ITEMS[k].price:FOOD[k].price;if(S.glints<price)return;S.glints-=price;if(k==='bed')S.bed=true;else S.inv[k]=(S.inv[k]||0)+1;SFX.buy();save();renderShop($('#view'));refreshHeader()}}

