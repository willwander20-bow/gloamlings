/* ============ bosses: data root ============ */
/* One file per region (src/data/bosses/<region id>.js) fills BOSSES.<id> = {boss, subs}. The boss batches
   (C9 to C12) each edit only their own regions' files. A character:
     {n, title, rank, portrait:{seed, parts}, team:[[species, level], ...], glints, line, lore}
   line shows on the challenge screen; lore is their short background, read by the guide book. Their scenes: data/story-scenes.js.
   edge (optional, default 1): a trained team. Its creatures' HP, Attack and Defence are multiplied by it, and the
   challenge screen says so. The D1 number pass uses it where a school is too thin to build a harder team.
   Empty fields fall back in src/js/bosses.js: no name or seed gives a placeholder, an empty team is built
   from the region (sub-bosses: the region's pool; boss: its school only) at the design levels, glints 0 uses
   the default pay. Set stub:true while a character is a placeholder. */
const BOSSES={};
