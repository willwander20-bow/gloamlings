/* ============ evolution requirements ============ */
/* Each species that evolves carries its own evoLv and evoBond (155-level scale) in species.js.
   A school can add one flavoured condition on top. Progress lives on the creature (c.ev) and
   starts again from zero each time it evolves. Built: Dream, Blood, Order, Shadow.
   Chaos, Rune, Void, Light and Hollow are proposals waiting on Justin; Ancestral and Wild wait for regions.
   The numbers are starting values for the simulator pass. */
const EVO_COND={
 dream:{k:'sleep',need:{1:8,2:20},n:'Real sleep'},
 blood:{k:'wins',need:{1:12,2:30},n:'Battle wins'},
 order:{k:'care',need:{1:5,2:10},n:'Care streak'},
 shadow:{k:'night',need:{1:1,2:1},n:'A level-up after dark'}
};
/* The 1.x rule (one level and bond per stage, on the old 30-level scale). Kept only so a creature that
   had already met it when 2.0 arrived can still evolve. Nothing new is judged by it. */
const EVO_OLD={1:{lv:10,bond:30},2:{lv:22,bond:60}};
/* How close a creature must be before Silas notices a requirement (shares of the target). */
const EVO_SEE={lv:.75,bond:.6};
/* Wild minimum level for an evolved species that has no earlier form (lines use the earlier form's evoLv). */
const EVO_WILD_MIN={2:30,3:90};
