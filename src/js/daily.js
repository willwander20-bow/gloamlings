/* ---- daily streak and errand ---- */
const dayNum=k=>{const [y,m,d]=k.split('-').map(Number);return Math.round(Date.UTC(y,m-1,d)/864e5)};
function updateStreak(){const t=dayNum(todayKey());let s=S.streak;
  if(!s||typeof s.n!=='number')s=S.streak={n:0,best:0,last:0,forgave:-99};
  if(s.last===t)return {kind:'same'};
  let kind='start';
  if(!s.last){s.n=1}
  else{const gap=t-s.last;
    if(gap===1){s.n++;kind='up'}
    else if(gap===2&&t-s.forgave>=7){s.n++;s.forgave=t;kind='forgiven'}
    else{kind=s.n>1?'lost':'start';s.n=1}}
  s.last=t;s.best=Math.max(s.best||0,s.n);return {kind}}
function streakLine(k){const n=S.streak?S.streak.n:0;
  const t={up:'Day '+n+' of your streak.',forgiven:'You missed a day, but Silas covered for you. Day '+n+' of your streak. He can only do that once a week.',lost:'The streak broke. Back to day 1.',start:'Day 1. A streak starts here.'}[k];
  return t?`<p class="muted" style="margin-top:-4px">${ico('flame')} ${t}</p>`:''}
