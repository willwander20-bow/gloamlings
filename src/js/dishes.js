/* ============ healing dishes: one per region, each with its school's own rule ============ */
/* Numbers are in DISH (data/foods.js). feedOne (js/food.js) hands a dish to eatDish. */
const isDish=k=>!!(FOOD[k]&&FOOD[k].dish);
const dishPc=x=>Math.round(x*100)+'%';
/* what the dish does, in one line, for the Shop, the feed sheets and the Guide */
const DISH_RULE={
 flat:d=>`Heals ${d.hp} HP.`,
 share:d=>`Heals ${dishPc(d.heal)}, and ${dishPc(d.others)} for each other party member who is awake and not Worn out.`,
 hungry:d=>`Heals ${dishPc(d.heal)}, but only with Belly under ${d.belly}.`,
 dice:d=>`Heals anywhere from ${dishPc(d.min)} to ${dishPc(d.max)}.`,
 third:d=>`Tops HP up to the next ${Array.from({length:d.steps},(_,i)=>Math.round((i+1)/d.steps*100)).join(', ').replace(/, (\d+)$/,' or $1')}%.`,
 later:d=>`Heals ${dishPc(d.heal)} now and ${dishPc(d.win)} after the eater's next win.`,
 drowsy:d=>`Heals ${dishPc(d.heal)}. Costs ${d.energy} energy.`,
 last:d=>`Heals ${dishPc(d.heal)}, but only under ${dishPc(d.under)} HP.`,
 joyless:d=>`Heals ${dishPc(d.heal)}. Costs ${d.joy} joy.`,
 clear:d=>`No HP. Clears Tired, Sulky and Groggy, and lifts energy and joy to at least ${d.lift}.`,
 night:d=>`Heals ${dishPc(d.day)} by day, ${dishPc(d.night)} after dark.`
};
const dishRule=k=>DISH_RULE[FOOD[k].dish](DISH[FOOD[k].dish]);
const dishMates=c=>S.party.includes(c.id)?S.party.map(byId).filter(x=>x&&x!==c&&!x.sleeping&&!x.worn):[];
/* why the dish would do nothing but feed c right now; '' when it works */
function dishBlock(c,k){const r=FOOD[k].dish,d=DISH[r],h=hpNow(c);
  if(c.belly>DISH.room)return `Too full: needs Belly ${DISH.room} or lower`;
  if(r==='clear')return c.energy>=d.lift&&c.joy>=d.lift&&!groggyDue(c)?'Nothing to clear':'';
  if(c.worn)return 'Worn out: a meal, but no HP';
  if(r==='hungry'&&c.belly>=d.belly)return `Not hungry enough: needs Belly under ${d.belly}`;
  if(r==='share'&&h>=1&&dishMates(c).some(x=>hpNow(x)<1))return '';
  if(r==='later'&&h>=1&&!c.dishWin)return '';
  if(h>=1)return 'Already at full HP';
  if(r==='last'&&h>=d.under)return `Not hurt enough: needs HP under ${dishPc(d.under)}`;
  return ''}
/* the share of max HP the eater gets now */
function dishHeal(c,r){const d=DISH[r],h=hpOf(c);
  if(r==='flat')return d.hp/stat(c.sp,c.lv,'hp',c.bred);
  if(r==='dice')return d.min+Math.random()*(d.max-d.min);
  if(r==='third'){for(let i=1;i<=d.steps;i++)if(i/d.steps>h+.001)return i/d.steps-h;return 0}
  if(r==='night')return isNight()?d.night:d.day;
  return d.heal||0}
function dishHp(c,x){const h=hpOf(c);c.hpf=Math.min(1,h+x);return c.hpf-h}
/* c eats dish k (the pantry count is already taken); returns its line */
function eatDish(c,k){const f=FOOD[k],r=f.dish,d=DISH[r],no=dishBlock(c,k);
  c.belly=Math.min(100,c.belly+f.belly);c.joy=Math.min(100,c.joy+f.joy);
  if(no)return `${c.name} ate it. No help this time. ${no}.`;
  if(r==='clear'){c.energy=Math.max(c.energy,d.lift);c.joy=Math.max(c.joy,d.lift);delete c.wokeAt;return `${c.name} looks clear-eyed again.`}
  const got=dishHp(c,dishHeal(c,r)),o=[`${c.name}: +${Math.max(got>0?1:0,Math.round(got*100))}% HP.`];
  if(r==='share'){const m=dishMates(c).filter(x=>dishHp(x,d.others)>0);if(m.length)o.push(`${m.map(x=>x.name).join(' and ')} had some too.`)}
  if(r==='later'){c.dishWin=1;o.push('The rest comes after its next win.')}
  if(r==='drowsy'){c.energy=Math.max(0,c.energy-d.energy);o.push('It yawns.')}
  if(r==='joyless'){c.joy=Math.max(0,c.joy-d.joy);o.push('It seems a little less pleased about everything.')}
  return o.join(' ')}
/* the second half of a Rune dish: after a win the eater fought in and stayed standing. Returns a victory line or ''. */
function dishWon(c){if(!c.dishWin||c.worn)return '';delete c.dishWin;const g=dishHp(c,DISH.later.win);
  return g>0?`${c.name} finished its ${FOOD.inkDish.n}: +${Math.max(1,Math.round(g*100))}% HP.`:''}
/* one line under a dish in the feed sheet */
const dishNote=(c,k)=>{const no=dishBlock(c,k);return `<div class="ds">${dishRule(k)}${no?` <span class="taste-warn">${no}.</span>`:''}</div>`};
