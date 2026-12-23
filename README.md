# Gloamlings

An original virtual-pet and creature-battling game. Single-file HTML, art drawn in code, sound synthesised in the browser. Installable and works offline.

Saves live in your browser's local storage (per device and browser). Use Export save and Import save in Settings to move one between devices.

Hosted with GitHub Pages from the `main` branch root. The build stamps `CACHE` in `sw.js` from the contents of `index.html`, so there is nothing to bump by hand.

What changed in each version is in [CHANGELOG.md](CHANGELOG.md). The number players see is `VERSION` in `src/js/screens/guide.js`, at the foot of Settings next to the credits: change both with each release.

## Source and build
`index.html` is built from `src/`. Edit the files in `src/`, then run `node tools/build.js` and commit `index.html` and `sw.js`. `node tools/build.js --check` fails if either is out of date. CI (`.github/workflows/checks.yml`) runs it and the tools in `tools/` on every pull request.

- `src/index.template.html`: the page shell; `/*@style*/` and `/*@script*/` mark where the CSS and the scripts go.
- `src/style.css`: all styles.
- `src/js/`: game code (utilities, audio, art, rules, save, creature logic, chrome, screens, battle, onboarding, daily loop, boot).
- `src/data/`: game data (types, species, moves, foods, regions, medals, Silas lines, errands).
- Fights: `src/js/battle.js`. `node tools/fight-check.js` plays a win, a boss win, a loss and a flee from start to finish and checks what each one saves.
- Healing dishes: numbers in `DISH` (`src/data/foods.js`), rules in `src/js/dishes.js`, checked by `node tools/dish-check.js`.
- The opening story: words and scenes in `src/js/intro.js`. It plays before the egg choice in a new game and replays from the Guide's How to play section.
- The Pack: `src/js/screens/pack.js`. Its pockets fill from `ITEMS`, `FOOD` and `CHARMS`; `node tools/pack-check.js` fails if an item has no pocket.
- The gate key and the two hounds: `src/js/story.js` (which piece count opens each hound is in `HOUND`), checked by `node tools/story-check.js`.
- The late game (Elders, expeditions, the Night Road): numbers in `src/data/late.js`, rules in `src/js/traits.js`, `elders.js`, `trips.js` and `road.js`. Checked by `node tools/late-check.js`, measured by `node tools/sim/late.js`.
- The ending, after the last piece of the key: `src/js/closing.js`. It sets `S.ending`, which changes how the night sky is drawn (`starsGone` in `src/js/scenery.js`). The star chart replays it.
- Sound: `src/js/audio.js` (instruments and effects) and `src/js/music.js` (the score, written as notes). Nothing is recorded. `node tools/music-check.js` reads the scores for bars that don't add up and notes that fight their chord.
- Moving scenes: `src/js/stage.js` draws the sky, smoke and sparks behind story scenes (`src/js/intro.js`, `src/js/story.js`). `src/js/air.js` floats something suitable over each region; a new region needs an entry in `AIR`.
- Cries: `src/js/cries.js` makes each species' cry from its name, the kind of creature it is (`CRY_THROAT`), school, family and stage, and `src/js/cry-voice.js` sings it, so a new species has one already. `node tools/cry-check.js` sings them all and fails if two sound too close.
- Promo codes: `src/js/promo.js` reads `codes.json` from the live site, so a new code only needs that file on `main`, with no build. Make codes with `node tools/codes.js` (how is at the top of the file). The file hides codes and gifts, so keep them out of commit messages and pull requests too.
- Update news: the first time a returning player opens a new version, Silas turns up with a scroll. The words are in `src/data/news.js` (add an entry at the top for each release), the scene in `src/js/news.js`. New games never see it, and What's new in Settings replays it. Checked by `node tools/news-check.js`.
- Points of interest: `src/data/places.js`. A new feature goes there, run by somebody in one of the regions, rather than on a tab or menu of its own. The region sheet lists them after the shop.
- Breeding (the Broody House in Gloam Marsh): numbers in `src/data/breeding.js`, rules and screens in `src/js/breeding.js`, checked by `node tools/breed-check.js`. A bred creature carries `c.bred`, which `stat()` and `learnsetOf()` read.
- Evolution: levels and bonds are in the species files, each school's own condition in `src/data/evolution.js`, checked by `node tools/evo-check.js`.
- Icons: `src/js/icons.js` holds one drawing per food, item, charm, status, medal and Guide page, handed out as `.i`. School attack effects: `src/js/school-fx.js`. `node tools/icon-check.js` fails if anything has no drawing.
- Region backdrops: `src/js/scenery.js`, one drawing per region (`scenery(id)`), plus `homeScene()` for Home. Shown behind fights, on region sheets and on the Trials card.
- App icon and link preview: `node tools/brand.js` draws `icon-192.png`, `icon-512.png` and `preview.jpg` from the game's own art (needs Playwright, so CI doesn't run it). The preview text and its web address are in `src/index.template.html`.
- Fonts: `src/fonts/` (SIL Open Font License); the build puts them inside `index.html`, so the game looks the same offline.
- `src/manifest.json`: the order the scripts are joined in. Every file shares one script scope, so order matters: a file may only use, at load time, names declared in files listed before it.

The output stays one file because browsers block ES modules opened from `file://`.

Tools can load the data in plain Node with `require('./tools/load-data')`, which returns `SP`, `MV`, `ZONES`, `FOOD`, `MEDALS` and the rest.

### School move files
Each school's moves live in their own file, `src/data/moves/<school>.js`: moves are added to `MV`, any new statuses to `STATUS`, and the learnset to `SC_LEARN.<school>`. Move ids carry a two-letter school prefix (`or_`, `ch_`, `ru_`, `dr_`, `bl_`, `vo_`, `li_`, `sh_`, `ho_`, `an_`, `wi_`). These files load after `data/statuses.js`, so school files can be edited in parallel without touching shared files.
