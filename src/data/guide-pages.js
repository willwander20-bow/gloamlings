/* ============ Guide: How to play pages (2.0, C13) ============ */
/* Written once, in Silas's voice. Every number is read from the live system at render time (the bodies are
   functions), so a tuning pass changes the Guide with it. Where a rule's number sits inline in code rather than
   in a table, the comment names the function it mirrors: change both together.
   Fields: id (the "?" markers open pages by id), n title, i icon, body() html. */
const GUIDE_PAGES=[
 {id:'care',n:'Care and meters',i:'🍽️',body:()=>{const P=DRAIN.party,D=DRAIN.den,pc=x=>Math.round(x*100);return `
  <p>Three meters, all out of 100. I check them so you don't have to. You should check them anyway.</p>
  <ul><li><b>Belly</b> goes down fastest. Food fills it.</li><li><b>Joy</b> goes down a bit slower. Petting, play, favourite foods and winning fill it.</li><li><b>Energy</b> goes down slowest. Sleep is the only real fix, and games and fights cost some.</li></ul>
  <p>Meters drain in real time, even with the game closed. Creatures in your party drain at ${pc(P.rate)}% of the base rate and stop at ${P.floor}. Creatures in the Den drain at ${pc(D.rate)}% and stop at ${D.floor}. Nobody starves while you are at work. They will tell you about it later.</p>
  <h4>Mood</h4><p>Mood is read off the meters:</p>
  <ul><li><b>Radiant</b>: every meter 70 or more.</li><li><b>Content</b>: nothing below the lines below.</li><li><b>Hungry</b>, <b>Bored</b> or <b>Drowsy</b>: belly under 30, joy under 30, or energy under 25.</li><li><b>Sulking</b>: any meter under 15. A sulking creature will not evolve.</li></ul>
  <h4>Sleep</h4><p>Put it to bed from Home and energy and HP refill until both are full, then it wakes up on its own. A Cosy Bed from the Shop makes that half again as fast. Wake one early and send it into a fight within ${CARE.groggyMin} minutes, and it starts groggy. Sleeping creatures sit fights out.</p>
  <h4>Why it matters in a fight</h4><p>Care shows up in battle as care statuses, set when the fight starts:</p>
  <ul><li>${STATUS.hungry.i} <b>Hungry</b> (belly under ${CARE.hungry.belly}): hits softer.</li><li>${STATUS.tired.i} <b>Tired</b> (energy under ${CARE.tired.energy}): slower, sometimes nods off and loses a turn.</li><li>${STATUS.sulky.i} <b>Sulky</b> (joy under ${CARE.sulky.joy}): sometimes ignores you. Bond makes that rarer.</li><li>${STATUS.radiant.i} <b>Radiant</b> (every meter ${CARE.radiant.all} or more): a little stronger and faster.</li></ul>
  <h4>When one faints</h4><p>Fainting costs a creature ${FAINT.base.joy} joy, ${FAINT.base.energy} energy and ${FAINT.base.bond} bond, win or lose, and each school takes double on one of them and half on another. Low meters then show up as care statuses in the next fight.</p>
  <ul>${['joy','energy','bond'].map(k=>`<li>Hit hardest on <b>${k}</b>: ${Object.keys(FAINT.sc).filter(s=>FAINT.sc[s][k]===2).map(s=>SC[s].n).join(', ')}.</li>`).join('')}</ul>`}},
 {id:'bond',n:'Bond',i:'💗',body:()=>`
  <p>Bond is how much it trusts you, out of 100. It moves slowly. That is the point of it.</p>
  <h4>What raises it</h4><ul><li>Petting it, a little at a time.</li><li>Feeding it: ${TASTE_FX.love.lbl.toLowerCase()} food raises it most, liked food a bit, anything else barely.</li><li>Playing with it, more for a better round and more again for its favourite game.</li><li>Fighting with it. Creatures that went out in a battle you won gain more than ones that sat on the bench.</li></ul>
  <h4>What lowers it</h4><ul><li>Food it dislikes, and much more for food that disagrees with it.</li><li>Letting belly or joy fall under 12. Bond slips every hour it stays that way.</li></ul>
  <h4>What it does</h4><ul><li>Every evolution needs a bond level. Each species has its own.</li><li>A sulky creature ignores orders less often the higher its bond.</li></ul>`},
 {id:'battle',n:'Battles',i:'⚔️',body:()=>`
  <p>Up to three creatures fight, one at a time. Each round you pick a move, a swap, a Coax Charm or running away, and the foe picks a move.</p>
  <h4>Who goes first</h4><p>A move with priority goes first. Otherwise the faster creature goes first, almost always. Speed drops from statuses count.</p>
  <h4>Damage</h4><ul><li>Attack against Defence, times the move's power, times a level factor, so a fight at Lv 5 takes about as many hits as one at Lv 150.</li>
   <li><b>School matchup</b>: strong hits do 1.5 times damage, resisted hits about two thirds. Neutral moves ignore schools. See Schools.</li>
   <li><b>Same school</b>: a move from its user's own school does ${Math.round((SCHOOL_BONUS-1)*100)} percent more. Neutral moves like Headbutt don't get it.</li>
   <li>About 1 hit in 16 is a sharp one: half again as hard.</li>
   <li><b>Guard</b> cuts the next hit to 40% until the round ends. Piercing moves ignore it.</li>
   <li>Attack and Defence can be raised or lowered up to 3 steps each. Each step is worth about a fifth.</li></ul>
  <h4>HP between fights</h4><p>HP carries from one fight to the next. A creature that faints is <b>Worn out</b> and sits fights out until it is back to ${Math.round(HEAL.ready*100)}% HP. HP comes back on its own: ${HEAL.awake}% an hour awake, ${HEAL.sleep}% asleep, ${HEAL.bed}% in the Cosy Bed. Items are faster.</p>
  <h4>Items</h4><p>Healing supplies are in the Shop under Supplies. In a fight, Items uses one on anyone in the party; it costs your turn, and you get ${ITEM_CAP} a fight. Outside a fight, Heal is on each creature in the Den and in Care for party.</p><ul>${Object.values(ITEMS).map(it=>`<li>${it.i} <b>${it.n}</b>: ${it.d}</li>`).join('')}</ul>
  <h4>Swapping and running</h4><p>Swapping costs your turn: the foe still acts. Running from a wild fight works 4 times in 5. You can't run from a boss, and some statuses stop both.</p>
  <h4>Winning and losing</h4><ul><li>A win pays glints. Wild fights pay more the higher the foe's level, and bosses pay their own purse.</li><li>Creatures that fought and stayed up get all the XP, ones that fought and fainted get 70%, and the bench gets 40%. Boss fights give half again as much XP.</li><li>A creature that faints pays for it, win or lose: joy, energy and bond, and which one hurts most depends on its school. See Care and meters.</li><li>Lose the whole party and I drag you out and take ${Math.round(WIPE.share*100)}% of your glints for the trouble.</li><li>Wins sometimes leave an egg behind: about 1 in 8 after a wild fight, better after a boss, and the Den holds at most 3.</li></ul>`},
 {id:'statuses',n:'Statuses',i:'🌀',body:()=>`
  <p>Statuses live only in battle and wear off when it ends. Most last a few turns, counted down at the end of each round.</p>
  <ul><li><b>Afflictions</b> are bad for whoever has them. A cleanse move clears them.</li><li><b>Boons</b> help. Strip and similar moves remove them, and while a creature is stripped no new boon can land on it.</li><li>A creature on the bench keeps counting its turns down but takes no damage and gets no healing until it is back out. A few holds, like Bind and Entangle, drop off the moment it is swapped out.</li><li>Some schools shrug off certain statuses or hold them for half as long.</li><li>Care statuses come from the meters, last the whole fight and can't be cleansed. See Care and meters.</li></ul>
  <p>The full list, with what each one does, is in Moves.</p>`},
 {id:'befriend',n:'Befriending and the Den',i:'🧿',body:()=>`
  <p>Offer a Coax Charm in a wild fight. It works better the more worn down the creature is, and a little better if it isn't above your creature's level. Fail and the foe gets a free turn.</p>
  <ul><li>Coax Charms come from the Shop, the daily basket and errands.</li><li>Legendaries ignore them. You'll need something stronger, and I am not telling you what.</li><li>Your party holds 3. Everyone else waits in the Den, up to 24 creatures in all.</li><li>Eggs from wins hatch in the Den after a few hours. You name what comes out.</li></ul>`},
 {id:'evolution',n:'Evolution',i:'✨',body:()=>`
  <p>Most creatures change shape once or twice. Each species needs:</p>
  <ul><li>a <b>level</b>,</li><li>a <b>bond</b>,</li><li>and, for most schools, <b>one thing of the school's own</b>. Some schools care how it sleeps, some where it fights, some what it has eaten. You find out by raising one.</li></ul>
  <p>I write down a requirement once it is close enough to notice: three quarters of the level, or ${Math.round(EVO_SEE.bond*100)}% of the bond. The school's condition shows up once there is progress on it. Everything I have noticed goes in the Den and in the Guide.</p>
  <p>Ready to evolve? It has to be in a decent mood, not sulking, and you do it from Home. Progress starts again from zero for the next stage. Legendaries do not evolve.</p>
  <p>In the wild, an evolved form only turns up once you've beaten the boss of the region whose levels hold its evolution, and never below that level.</p>`},
 {id:'food',n:'Food and tastes',i:'🍯',body:()=>`
  <p>Every species has one favourite, a couple of foods it dislikes, and one that disagrees with it badly. Everything grown in its school's home region it likes. The rest it is neutral about.</p>
  <div class="gtbl">${['love','like','neutral','dislike','poison'].map(k=>{const x=TASTE_FX[k];return `<div><span class="chip taste ${k}">${x.i} ${x.lbl}</span><span>${k==='love'?`Big joy (+${x.joy} on top), bond +${x.bond}`:k==='like'?`Extra joy (+${x.joy}), bond +${x.bond}`:k==='neutral'?'Just the food':k==='dislike'?`Fills the belly but no joy from the food, joy ${x.joy}, bond ${x.bond}`:`Barely fills (belly +${x.belly}), joy ${x.joy}, energy ${x.energy}, bond ${x.bond}`}</span></div>`}).join('')}</div>
  <p class="muted" style="font-size:13px">A bad meal never pushes a meter below ${TASTE_FX.dislike.floor}.</p>
  <p>Whatever you learn goes in the Guide under that species, for good. Finding a favourite counts toward one school's evolution.</p>
  <h4>Where food comes from</h4><ul><li>Three staples are sold everywhere.</li><li>Each region grows two foods: a hearty one for the belly and a treat for joy. Its market opens in the Shop once the region opens.</li><li>A won wild fight drops local produce about ${Math.round(FOOD_DROP*100)}% of the time.</li><li>The daily basket brings Fenberries, a Honey Bun and a Coax Charm.</li></ul>`},
 {id:'play',n:'Play',i:'🎲',body:()=>{const R=PLAY_RULES;return `
  <p>Play opens the creature's favourite game. Each species has one. You find out which the first time it really enjoys a round, and the Guide remembers.</p>
  <ul><li>It needs at least ${R.minEnergy} energy, and a round costs ${R.energy} energy and a little belly.</li><li>Rewards scale with your score against the game's par: joy, bond, XP and glints. Beating par pays up to ${Math.round(R.tierMax*100)}%.</li><li>Its favourite gives more joy and XP. "Try something else" is allowed, with less joy.</li><li>Games pay at most ${R.glintDay} glints a day in total. One round gives at most ${R.joyCap} joy. Bond and XP have no cap.</li><li>Playing counts as care for the school that keeps a care streak.</li></ul>
  <p>If its favourite isn't built yet, it plays Wisp chase instead and gets the plain rewards.</p>`}},
 {id:'regions',n:'Regions and bosses',i:'🗺️',body:()=>`
  <p>The continent is a chain of regions, each with its own school, level band, foods and boss. Open them from the map in Trials.</p>
  <ul><li>The first region is always open. Each one after it opens when you beat the boss of the region before it.</li><li>Wild creatures there are mostly the region's own school, some from the regions it borders, and a few from anywhere. Night favours Shadow, Hollow and Dream. Day favours Light and Wild.</li><li>Every boss has sub-bosses. Beat all of them first, then the boss will see you.</li><li>Beaten bosses and sub-bosses take rematches, for ${Math.round(BOSS_REMATCH*100)}% of their purse.</li><li>Bosses only field their region's school. Sub-bosses bring anything that lives there.</li><li>Legendaries turn up in the wild very rarely, a little less rarely the longer your daily streak.</li><li>One region is sealed. Nobody has a map of it. That is the point.</li></ul>`},
 {id:'daily',n:'Days, streaks and errands',i:'🔥',body:()=>`
  <ul><li>The first visit each day brings a basket: Fenberries, a Honey Bun, a Coax Charm and 25 glints.</li><li>Visit on consecutive days to build a streak. Miss a single day and I cover for you, once a week.</li><li>Each day has one errand, like serving meals or winning fights. Finish it and claim the reward on Home.</li><li>The day and night cycle follows your clock. It changes who turns up in the wild, and some creatures care what time it is.</li></ul>`}
];
