/* ============ spawn engine tuning (B3) ============ */
/* Starting values for the simulator and final number passes. The engine is src/js/spawn.js.
   SPAWN_MIX, RARITY and each region's mix/extra/ban/day/night are the region model's (data/regions.js);
   these are only the knobs the spawn engine adds on top. */
const SPAWN_TUNE={
 stage:{1:1,2:.4,3:.15},      // later evolutions are rarer: multiplies the line's RARITY weight by stage
 time:{                        // school weight multipliers; night is dusk and night (5 pm to 5 am), day is the rest
  night:{shadow:1.6,hollow:1.6,dream:1.6},
  day:{light:1.6,wild:1.6}},
 favour:2,                     // a region's own day/night species list doubles that creature's weight at that time
 gateSpread:3,                 // a gated creature spawns at its evolution level plus 0 to this many levels (or the region's roll, if higher)
 rarDefault:'Common'           // rarity for a species without one, until the region model tags every species
};
