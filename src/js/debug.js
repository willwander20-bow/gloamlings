/* ============ debug ============ */
/* Test helpers for the browser console, not reachable from the game UI.
   debugHatch('nought',40) adds a creature to the Den as if hatched, marks it seen and owned, and saves. */
function debugHatch(sp,lv=1){if(!SP[sp])return 'no such species: '+sp;if(S.crea.length>=24)return 'Den is full';const c=newCreature(sp,lv);S.crea.push(c);S.seen[sp]=1;S.owned[sp]=1;save();if(typeof view!=='undefined'&&view)route(view);return c.id}
