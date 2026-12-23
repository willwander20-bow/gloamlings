# Battle simulator

Runs thousands of headless fights with the game's own battle engine and data, and reports how long fights
last, who wins, and how hard single moves hit. Keep it as a regression check: run it after any change to
moves, statuses, species stats, levels or the damage line.

```
node tools/sim/run.js                     # full report, markdown, about 2 seconds
node tools/sim/run.js --quick             # fewer fights per cell
node tools/sim/run.js --check             # exit 1 if a balance target fails
node tools/sim/run.js --json before.json  # save headline numbers
node tools/sim/run.js --compare before.json   # before and after list against a saved run
node tools/sim/run.js --seed 7 --n 500 --policy greedy
node tools/sim/run.js --chain              # adds region ladders with HP carried between fights (battle stakes)
node tools/sim/run.js --costs              # adds healing prices against what a wild win pays
node tools/sim/items.js                   # boss win rates with one of each region's battle item, against none and three Fen Salves
```

## Files

- `game.js` loads `src/data/*` plus the engine files (`util`, `schools`, `rules`, `creature`, `evolution`,
  `status`, `battle`) into one Node sandbox, with the DOM, sound and timers stubbed and `Math.random` seeded.
  Fights call the real `takeTurn`, `doMove`, `pickFoeMove` and status engine, so no battle code is copied.
- `fight.js` runs one fight. Its round loop mirrors `round()` and `endRound()` in `src/js/battle.js`
  (priority, then speed; a faint ends the round; otherwise guards drop and statuses tick). If that order
  changes in the game, change it here.
- `dmg.js` is damage with the random parts pinned, for the analytic tables only. It is a **temporary local
  copy** of the damage line until the engine follow-up exports a pure damage function; then it calls that.
- `run.js` builds the scenarios and the report.

## What it measures

1. Equal-level 1 v 1 wild fights at Lv 5 to 150: rounds to a knockout. Target median 4 to 6.
2. Level gaps of -10 to +10 at Lv 10, 30, 60, 100: win rates.
3. School against school at Lv 40.
4. Archetype win rates.
5. Biggest single hits per move against an equal-level foe. Target: no 95th-percentile hit over two thirds.
6. Boss teams against a party of three at the boss's top level. Target median 12 to 18 rounds.
7. The "level 2 knocked out my level 7 in two hits" report: live fights plus the worst case on paper.

Species in a level's pool are the ones you would meet there: no legendaries, and the right stage for the
level (an evolved form from its earlier form's evolution level, an unevolved form below its own).
Care statuses are off (every fighter is content), so the numbers show the engine, not the den.
