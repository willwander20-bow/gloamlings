/* ============ bosses: data root ============ */
/* One file per region (src/data/bosses/<region id>.js) fills BOSSES.<id> = {boss, subs}. The boss batches
   (C9 to C12) each edit only their own regions' files. A character:
     {n, title, rank, portrait:{seed, parts}, team:[[species, level], ...], glints, line}
   Empty fields fall back in src/js/bosses.js: no name or seed gives a placeholder, an empty team is built
   from the region (sub-bosses: the region's pool; boss: its school only) at the design levels, glints 0 uses
   the default pay. Set stub:true while a character is a placeholder. */
const BOSSES={};
