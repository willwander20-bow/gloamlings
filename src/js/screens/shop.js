/* ============ SHOP ============ */
function renderShop(m){
  const rows=Object.keys(FOOD).map(k=>{const f=FOOD[k];return `<div class="item"><span class="ic">${f.i}</span><span class="grow"><div class="nm">${f.n}</div><div class="ds">${f.d}</div></span><span class="mono muted">×${S.inv[k]||0}</span><button class="btn sm" data-buy="${k}" ${S.glints<f.price?'disabled':''}><i class="glint"></i>${f.price}</button></div>`}).join('');
  m.innerHTML=`<div class="sectionh"><h2>Shop</h2><span class="muted">The stall keeper is a heron. It sighs a lot.</span></div>
   <div class="list">${rows}
   <div class="item"><span class="ic">🧿</span><span class="grow"><div class="nm">Coax Charm</div><div class="ds">Used in a wild encounter. Works best on tired creatures.</div></span><span class="mono muted">×${S.inv.charm||0}</span><button class="btn sm" data-buy="charm" ${S.glints<25?'disabled':''}><i class="glint"></i>25</button></div>
   <div class="item"><span class="ic">🛏️</span><span class="grow"><div class="nm">Cosy Bed</div><div class="ds">Rest restores energy half again as fast. Permanent.</div></span>${S.bed?'<span class="tag" style="background:var(--good)">Owned</span>':`<button class="btn sm" data-buy="bed" ${S.glints<160?'disabled':''}><i class="glint"></i>160</button>`}</div></div>`;
  m.onclick=e=>{const b=e.target.closest('[data-buy]');if(!b)return;const k=b.dataset.buy;const price=k==='bed'?160:k==='charm'?25:FOOD[k].price;if(S.glints<price)return;S.glints-=price;if(k==='bed')S.bed=true;else S.inv[k]=(S.inv[k]||0)+1;SFX.buy();save();renderShop($('#view'));refreshHeader()}}

