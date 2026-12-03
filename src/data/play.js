/* ============ play: preferred games and rewards (2.0) ============ */
/* Each species has one preferred game, fixed so the Guide can teach it: its school's default
   below, unless PLAY_OVERRIDE names one for that species. Game ids match src/js/play/<id>.js.
   Until a game is built (Wave C), a creature that prefers it plays Wisp chase as a stand-in. */
const PLAY_SCHOOL={
 order:'stack-balance',     // structure: things held where they belong
 chaos:'shell-game',        // unpredictable outcomes
 rune:'match-merge',        // exact pieces that only work combined right
 dream:'wisp-chase',        // lights that may not be there
 blood:'rhythm-tap',        // a heartbeat
 void:'toss-aim',           // things thrown into nothing
 light:'timing-stop',       // catching the flash
 shadow:'dodge-runner',     // slipping away unseen
 hollow:'wisp-chase',       // it hunts what shines
 ancestral:'memory-sequence', // names and rites, repeated exactly
 wild:'toss-aim'            // instinct and the pounce
};
/* species id -> game id, where one creature breaks from its school */
const PLAY_OVERRIDE={
 cinderfox:'wisp-chase'     // a fox; it chases lights
};
/* Rewards scale with tier = score / the game's par (a "great" round), capped at PLAY_RULES.tierMax.
   fav: the creature's preferred game (bonus, and the "it loved that" moment the first time).
   other: picked with "Try something else" while the favourite exists (less joy).
   Stand-in (favourite not built yet) uses the plain numbers. */
const PLAY_RULES={
 minEnergy:12, energy:14, belly:5,  // energy cost stays as it was
 tierMax:1.2,
 joyBase:6, joyTier:32, joyCap:45,  // D1: joyCap is the most joy one round can give, after the fav/other multiplier; joyTier 32 keeps a
                                   // non-favourite round under it (44 at tierMax), so a favourite at par (45) still beats one (38)
 bondTier:3,
 xpWin:.5,       // XP at par = half a same-level battle win (foeXp), so it scales with level
 glintsTier:14,  // glints at par
 glintDay:40,    // daily glint cap across all play
 fav:{joy:1.3,bond:1,xp:1.2}, other:{joy:.7,bond:.7,xp:1}
};
