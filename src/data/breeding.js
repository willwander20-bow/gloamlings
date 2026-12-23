/* ============ breeding: every number ============ */
/* Rules in js/breeding.js. Checked by node tools/breed-check.js.
     ord    opens once the Warden of this region (its place in the chain) is beaten
     lv     lowest and highest level a parent can be; bond: the least it needs
     gl     the price, the same at every level
     away   hours the parents are gone, at an average of lv[0] and of lv[1], evenly in between
     hatch  hours the egg takes once they are back; rest: days until each parent can breed again (both rolled when they leave)
     lean   how far the toss for which parent it takes after leans to the higher one, per level between them; leanMax: at most
     up     what the same school adds to all four stats; moves: how many a baby brings from its other parent, if that one is of another school
     xp     how much faster it learns until it reaches the level of its lower parent */
const BREED={ord:3,lv:[30,99],bond:50,gl:500,away:[12,18],hatch:[8,10],rest:[12,21],lean:.005,leanMax:.15,up:.05,moves:2,xp:2};
