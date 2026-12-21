# Natal Orrery: source

The page ships as one offline HTML file. This folder holds the same page split into readable pieces, and a small build script that joins them back together.

```
node build.mjs                 # writes dist/Natal_Orrery.html
node build.mjs path/to/out.html
```

No frameworks and no dependencies: Node 18 or later is enough. The output is byte-for-byte the file in `dist/`.

## Layout

| Folder | What is in it |
|---|---|
| `src/index.html` | The page skeleton. Each `{{include:path}}` is replaced by that file. |
| `src/styles/` | `fonts.css` (Inter, Cormorant Garamond, JetBrains Mono, SIL Open Font License, embedded as woff2) and `app.css`. |
| `src/engine/` | Astronomy Engine by Don Cross (MIT), unchanged. |
| `src/chart/` | Chart math (`window.Chart`): houses, ayanamsa, nakshatras, vargas, dashas, lots, Lilith, parans. |
| `src/data/` | `content.js` (signs, planet names, reading texts) and `cities.js` (GeoNames towns, CC BY 4.0), each in its own script tag. Inside the main script, right after `app/00-start.js`: `alfonsine-constellations.js` (ALF_CONST), `alfonsine-stars.js` (ALF_STARS), `lunar-mansions.js` (MANS_INFO), `method-sources.js` (METHOD_SRC) and `acg-land.js` (ACG_LAND, Natural Earth 110m land, public domain). |
| `src/app/` | State, chart loading, layers, the wheel, diamond and 3D views, tabs, render, events, the birth form and boot, `time.js` (the pure zone helpers `zonedToUtc`, `parts`, `localInput`, loaded on its own by `check/tz.js`), the aspect figures, convergence halo, angle locks, hover highlighting and antiscia (`figures.js`, `convergence.js`, `angle-locks.js`, `hover-illuminate.js`, `antiscia.js`), and the deep-sky and orbital points (`deep-sky.js`: galactic points, planetary nodes, lunar perigee, prenatal syzygy and eclipses). |
| `src/panels/` | One file per panel: inspector and threads, reading, Alfonsine, Pro math, asteroids, AI reading, astrocartography, Zodiacal Releasing and Chara dasha, eclipses and Saros series, graphical ephemeris, yoni koota, decans, image export, Tree of Life. |
| `build-cities.py` | Rebuilds `src/data/cities.js` from GeoNames `cities15000` (`python3 build-cities.py --dry` to preview; needs the network, build time only). Run `node build.mjs` after. |
| `example-chart.json` | A made-up chart file to try Import with. No real person's data (the repo's hard rule); `check/static.js` pins its label and that the page's import reads its format. |
| `check/` | `static.js` reads the built page; `tz.js` pins the time helpers; `engine.js` loads the chart engine in plain node; `cmp.js` and `true.js` compare Lilith against `ref.json` (a Swiss Ephemeris set over neutral dates, rebuilt by `swe_ref.py`; `swe_moon_osc.py` checks the osculating formula on Swiss's own Moon state). `node check/cmp.js` exits nonzero past its limits; CI runs it. |
| `src/jyotish/` | The Jyotish tab, Your layer, chakras, the cross-system tally, and muhurta. |

The files in `app/`, `panels/` and `jyotish/` are not ES modules. The build joins them, in the order listed in `src/index.html`, into one function scope, so they share names. Keep that order when adding a file. `app/time.js` must stay free of page globals (`S`, `PLACES` and the like): `check/tz.js` loads it on its own.

## Not built in

`Natal_Orrery-asteroids.js` (Chiron, three asteroids and six dwarf planets and TNOs) is a separate, optional file derived from the Swiss Ephemeris and licensed under the AGPL. The page works without it. Put it next to the built page to use it.
