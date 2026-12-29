/* ============ boot ============ */
function start(){route('home');playMusic('home');setTimeout(()=>musSoon('battle'),7000);dailyBasket();checkMedals()}
function boot(){
  claimSave();const old=loadLocal();S=Object.assign(fresh(),old||{});if(old&&!old.score){S.music=true;S.score=1}/* music was off by default until there was some worth hearing */if(SAVE_LOCKED)toast("Your saved game could not be read, so it was left untouched. Nothing will be saved this visit. Reload to try again.",1);
  $('#tabs').addEventListener('click',e=>{const b=e.target.closest('[data-tab]');if(b&&S.onboard){SFX.tap();route(b.dataset.tab)}});
  $('#packBtn').onclick=()=>{if(!S.onboard)return;ac();SFX.tap();packSheet()};
  $('#setBtn').onclick=()=>{ac();SFX.tap();guideSettings()};
  $('#view').addEventListener('click',e=>{const a=e.target.closest('[data-a]');if(a){ac();({feed:feedSheet,play:playGame,rest:toggleRest,evolve,claim:claimErrand})[a.dataset.a]();return}if(e.target.closest('#pet'))petIt();if(e.target.closest('#rename'))renameDlg(S.active)});
  refreshHeader();buildTabs();
  if(!S.onboard||!S.crea.length){S.onboard=false;$('#tabs').style.display='none';storyIntro(onboard);const o=setInterval(()=>{if(S.onboard){clearInterval(o);$('#tabs').style.display='';}},400)}
  else{catchUp();start();const go=()=>{if(endingDue())closingScene();else if(S.road)roadScreen();else nestPing()};if(newsDue().length)newsScene(go);else go()}
  setInterval(()=>{if(!S||!S.onboard||B)return;const now=Date.now(),dt=(now-S.last)/3.6e6;for(const c of S.crea)tick(c,dt,c.id===S.active);S.last=now;for(const g of S.eggs||[])if(!g.ping&&g.at<=now){g.ping=true;toast('An egg in your Den is ready to hatch.',1)}tripPing();nestPing();put();paintHome();paintEggs();paintNest();paintTrips();buildTabs()},20000);
  setInterval(()=>{if(view==='home'&&S&&S.onboard&&!B){const c=act();if(c&&c.sleeping)paintMeters(c)}},1000);
  if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(function(){})}
boot();
