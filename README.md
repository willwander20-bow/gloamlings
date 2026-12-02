# Gloamlings

An original virtual-pet and creature-battling game. Single-file HTML, art drawn in code, sound synthesised in the browser. Installable and works offline.

Saves live in your browser's local storage (per device and browser). Use Export save and Import save in the Guide to move one between devices.

Hosted with GitHub Pages from the `main` branch root. After changing files, bump `CACHE` in `sw.js`.

## Source and build
`index.html` is built from `src/`. Edit the files in `src/`, then run `node tools/build.js` and commit both. `node tools/build.js --check` fails if `index.html` is out of date.

- `src/index.template.html`: the page shell; `/*@style*/` and `/*@script*/` mark where the CSS and the scripts go.
- `src/style.css`: all styles.
- `src/js/`: game code (utilities, audio, art, rules, save, creature logic, chrome, screens, battle, onboarding, daily loop, boot).
- `src/data/`: game data (types, species, moves, foods, regions, medals, Silas lines, errands).
- `src/manifest.json`: the order the scripts are joined in. Every file shares one script scope, so order matters: a file may only use, at load time, names declared in files listed before it.

The output stays one file because browsers block ES modules opened from `file://`.

Tools can load the data in plain Node with `require('./tools/load-data')`, which returns `SP`, `MV`, `ZONES`, `FOOD`, `MEDALS` and the rest.
