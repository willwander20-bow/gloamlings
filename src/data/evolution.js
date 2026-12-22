/* ============ evolution requirements ============ */
/* Each species that evolves carries its own evoLv and evoBond (155-level scale) in species.js.
   A school can add one flavoured condition on top. Progress lives on the creature (c.ev) and
   starts again from zero each time it evolves. Every school has one. Ancestral and Wild use regions (B5).
   The numbers are starting values for the simulator pass. */
const EVO_COND={
 dream:{k:'sleep',need:{1:24,2:60}},   // hours actually asleep (counted until it wakes)
 blood:{k:'wins',need:{1:175,2:700}},  // battle wins it fought in; set above what the level alone takes
 order:{k:'care',need:{1:14,2:30}},    // days in a row fed or played with (best run)
 shadow:{k:'night',need:{1:3,2:5}},    // level-ups after dark at or above its evolution level
 chaos:{k:'luck',need:{1:8,2:8}},      // once level and bond are met, each win has a 1 in N chance
 void:{k:'away',need:{1:7,2:14}},      // days in a row left in the Den, out of the party and not at home (best stretch)
 light:{k:'light',need:{1:1,2:1}},     // favourite food discovered, and it evolves in daylight (8 am to 5 pm)
 ancestral:{k:'homeb',need:{1:25,2:50}}, // battles won in its home region, with it in the party
 wild:{k:'roam',need:{1:3,2:6}},       // different regions where it was in the party for a wild encounter
 rune:{k:'exact',need:{1:40,2:120}},   // wins it fought in with four moves set, every one of them Rune
 hollow:{k:'famish',need:{1:15,2:40}}  // wins it fought in while Hungry (the care status, belly under CARE.hungry.belly)
};
/* Home region per school, from the approved continent page. Used only while a region lacks its own sc
   (the region data model adds sc to every region); a region's sc always wins. */
const EVO_HOME={wild:['reed','Reedbank'],ancestral:['cinder','Cinder Flats'],hollow:['gloam','Gloam Marsh'],chaos:['ridge','Stormcrown Ridge'],
 order:['tallyholm','Tallyholm'],rune:['inkfells','The Inkfells'],dream:['lullmere','Lullmere'],blood:['heartmoor','Heartmoor'],
 void:['nullreach','The Nullreach'],light:['candlecoast','Candlecoast'],shadow:['veilwood','Veilwood']};
/* The 1.x rule (one level and bond per stage, on the old 30-level scale). Kept only so a creature that
   had already met it when 2.0 arrived can still evolve. Nothing new is judged by it. */
const EVO_OLD={1:{lv:10,bond:30},2:{lv:22,bond:60}};
/* How close a creature must be before Silas notices a requirement (shares of the target). */
const EVO_SEE={lv:.75,bond:.6};
/* Wild minimum level for an evolved species that has no earlier form (lines use the earlier form's evoLv). */
const EVO_WILD_MIN={2:30,3:90};
