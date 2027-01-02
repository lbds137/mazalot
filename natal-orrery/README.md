# Mazalot Orrery

One self-contained page, `dist/Natal_Orrery.html`: open it in a browser, enter birth data, and it draws the chart wheel with its layers (tropical, sidereal, draconic, divisional charts, transits, progressions, solar arc, solar and lunar returns, and charts for two people) and the panels around it. The place search and the chart maths run in the page, offline. The one thing that talks to the network is the optional AI reading, which sends the reading text and your API key to the provider you pick; the model list, where a provider has one, is asked for only when you press "Load model list". The page carries a content security policy: the browser runs only the scripts built into it, and lets it send requests only to `https` addresses or to a model on your own computer. This file describes how the page behaves; each statement was checked against the source in this folder.

Original orrery by Lammy / Nevae; Astronomy Engine by Don Cross (MIT).

## Using it

- **Birth form.** Name (optional), birth date (1800 to 2100), birth time (24-hour local clock, seconds optional) and the birthplace. Type a town or city and pick a match; the coordinates and time zone are filled in, and "change" under Time zone reveals the zone name. A line under the form shows the universal time it will use, daylight saving included. A local time the clocks skipped is rejected; a time that happens twice is flagged and the first is used.
- **Can't find your town?** Open that section and paste coordinates into the one field: `48.86, 2.35`, `48.86N 2.35E`, `48°51′N 2°21′E`, a Google Maps link. The time zone is taken from the nearest town in the list (the page says which, and how far); fix it with "change" if it is wrong. Separate latitude and longitude boxes (north and east positive) and a place-name box sit in the same section.
- **Unknown birth time.** Tick "I don't know the birth time". The chart uses 12:00 local time and is marked time-unknown. The rising sign, houses and Midheaven are hidden (the page also warns that the Moon's exact degree and nakshatra pada are unreliable without a time), the layers that need an exact time (D10 and finer, and the solar return) are greyed out and marked "(needs time)", and a note at the top says so. Edit the chart later to add the time.
- **Charts.** Save as many as you like; they live in this browser's localStorage and nowhere else. A new chart with the name of an existing one (by form or by import) asks first: keep both, which is the default, or replace the old chart, which removes its notes and settings. The header has a chart picker plus New, Edit, Import and Export Full; Notes, Export Public, Paste JSON, Public mode, Delete and the colour theme are in the "⋯" menu beside them. Delete asks first. You can also drop a chart file anywhere on the page.
- **Solar return.** The year box runs from the birth year to the birth year plus 100.
- **Colour theme.** Dark, Light or System, kept in the browser; the default is Dark.

### The three buttons over the wheel

Layer, Date and Display sit at the top of the wheel's frame at every screen size. Each says what it is set to and opens its panel, one at a time (`src/app/wheel-buttons.js`; the open one is saved as `natal-orrery.controls`).

- **Layer:** the chart that is drawn, and the trial birth time. While a trial time is set, the button says so.
- **Date:** the date, the place and, on a timing layer, the time slider; the button then says "time slider". While a Timing panel is open the slider is there instead.
- **Display:** the threads, "Overlays: N on" (All points in Simple) and the Legend. The button says how many threads and overlays are on, as "3 extras on" or "no extras".

A year or a partner that a layer needs stays beside the buttons. On a screen wider than a phone, the wheel is sized so that all of it is on the first screen. Where a new tool belongs is in [WHERE-THINGS-GO.md](WHERE-THINGS-GO.md).

### On a phone (640 px wide or narrower)

The header keeps the chart picker with a "⋯" menu button beside it. The menu holds the chart actions (New, Edit birth data, Notes, Export Full, Export Public, Import, Paste JSON, Public mode, Delete) and the View and Colour theme switches. The layer is one list, "Layer", with previous and next buttons, and the layers that need a birth time stay in it marked "(needs time)". Wide diagrams scroll sideways inside their own box; the page itself never does. Public mode hides only what names or places a person: chart names (a chart reads "Chart 1", "Chart 2" and so on, by its place in the saved list, so the number changes when a chart above it is removed), the birthplace, home, private notes and the values that give a place or time zone back, such as sunrise times. The birth date and time stay, and no panel is hidden for its subject.

### Simple and Advanced

A first visit starts in Simple: the core chart, the Start here guide, and a few panels each of the Western and Jyotish tabs. Advanced adds the "Overlays: N on" panel with the on/off extras for the wheel and the 3D views, and sets every system to Advanced. The choice is kept in the browser; a browser that already had something saved by this page before the choice existed stays in Advanced.

### Systems

Western, Vedic, World and Your layer each have their own level under the "Showing …" button at the head of each list (the line above the tabs in the old layout), and in the first step of Start here: Off, Simple or Advanced (`src/app/systems.js`, saved as `natal-orrery.systems`).

- A system nobody has set follows the Simple or Advanced switch. In Simple that means Western and Vedic at Simple, World and Your layer off.
- Off hides the system's rows in the four places (each list counts them, with "Show them"), its tabs in the old layout, its lines in Summary and its boxes under Timing. Vedic also holds the divisional charts and kuta matching; Western also holds Pro math, Alfonsine and the Western periods.
- Pressing Simple or Advanced moves every system along, except one that was turned off by hand.
- The wheel, Positions, Aspects, the Inspector, Find and the Library are shared. The Inspector leaves out its Vedic lines (karaka, dasha, birth star) when Vedic is off. Find lists panels of a system that is off and turns it on when one is opened.

## Chart file format

The two exports write, and Import, Paste JSON and drag-and-drop read, one JSON file. Export Full is named after the chart, in lower case with dashes (`my-chart.orrery.json`, or `chart.orrery.json` without a name); Export Public is always `chart-public.orrery.json`.

```json
{
  "format": "orrery-chart",
  "version": 2,
  "name": "Example (made-up data)",
  "birth": {
    "date": "2001-07-15",
    "time": "14:30",
    "tz": "America/Chicago",
    "lat": 41.8781,
    "lng": -87.6298,
    "place": "Example city"
  },
  "notes": { "overview": "Free text shown on the overview." }
}
```

- `format` must be `"orrery-chart"`. Export writes `version` 2; the page reads 1 and 2.
- `name` is optional (up to 120 characters). `birth.date` is `YYYY-MM-DD`, years 1800 to 2100. `birth.time` is `HH:MM` or `HH:MM:SS` local time, or `null` when the birth time is unknown. `birth.tz` is an IANA zone name. `birth.lat` and `birth.lng` are numbers (degrees, north and east positive; -90 to 90 and -180 to 180). `birth.place` is optional (up to 200 characters).
- `notes` is optional: an object of text values (the whole file may be up to 20 MB). The page reads these keys: a point id (`sun`, `moon`, `mercury`, `venus`, `mars`, `jupiter`, `saturn`, `uranus`, `neptune`, `pluto`, `lilith`, `true_lilith`, `ascendant`, `midheaven`, `north_node`, `south_node`, `mean_node`, `mean_south_node`; the page's internal ids such as `asc` or `node_true` also work), `house1` to `house12`, `overview`, a layer id (`tropical`, `sidereal`, `draconic`, `D2` to `D144`, `transits`, `progressed`, `return`), the thread notes `lilith_thread`, `serpent_thread` and `mother_thread`, and sealed commentary, `sealed` (for the overview) or `sealed_<key>`. Sealed commentary, like every note, is hidden in Public mode.
- Two optional extras, `devmap` and `chakramap` (your own deity names for the Jyotish tab's extended reading, and your own chakra assignments), travel in Export Full only. Import reads up to 50 `devmap` entries (names up to 40 characters, values up to 60) and up to 80 `chakramap` entries (values 0 to 6, or null). A file with `"redact": true` opens in Public mode; extras it carries are read all the same, so a full export brings them back.
- **Export Full** writes everything: name, place, exact time zone and notes.
- **Export Public** writes a file with no name, no place and no notes, the birth moment converted to UTC, the coordinates rounded to the nearest half degree, and `"redact": true`. A time-unknown chart has no moment to convert, so its file keeps the birth date and time zone. In Public mode the header offers only Export Public.
- Notes are shown as plain text only. Nothing from a file is executed or inserted as HTML, and a file that fails validation is rejected with a message and changes nothing.
- `example-chart.json` in this folder is a made-up chart to try Import with.

## Accuracy

- Planet positions come from Astronomy Engine. `node check/cmp.js` compares Lilith and the interpolated perigee against a Swiss Ephemeris reference set (`check/ref.json`, neutral dates, 754 dates over 1900 to 2100) and exits nonzero past its limits; CI runs it.
- `node check/points.js` holds the galactic points and the planets' ascending nodes to Swiss Ephemeris values for 1900, 2000 and 2050: the points within 0.001°, the nodes within 0.06° (Pluto 0.12°, as they come from approximate elements).
- Measured by that run, maximum difference from Swiss Ephemeris: mean Lilith 0.02′, true Lilith 11.34′ (mean 3.46′; true Lilith is osculating, computed from the Moon's instantaneous orbit, so it is limited by the Moon model), interpolated Lilith 1.86′, interpolated perigee 4.96′. On a denser set (12,000 dates over 1800 to 2100) the last two reach 2.33′ and 6.31′. They use Swiss Ephemeris's method, with the Moon series from Meeus's *Astronomical Algorithms*.
- Beyond the polar circles (about 66.6°) Placidus and Koch houses are undefined, and Regiomontanus, Campanus and Topocentric houses lose their order while the Midheaven is below the horizon. There the page uses whole-sign houses from the rising sign and says so in the wheel caption. The Ascendant is always the degree that rises in the east. When the Midheaven is below the horizon it stays there, the Inspector says so, and day and night still follow the Sun.
- The solar return is found from the natal Sun longitude, not from a calendar date. The year box names the birthday it belongs to, so for a birth near 1 January the return itself can fall in the last days of the year before.
- Planetary hours need a sunrise and a sunset. Where the Sun does not rise or set that day (in a run of the engine, 78° N on 21 June and on 21 December) the page says there are no planetary hours. The planetary day runs from sunrise to the next sunrise, found from local midnight in the zone the page is using: the birthplace's, or the browser's for "My location".
- Lunar nodes: the true node by default, or the mean node, chosen under Positions for the whole page. From 1900 to 2100 the two are at most 1.97° apart in the page's engine. The command-line tools take the mean node for Rahu. `natal` also counts Vimshottari in years of 365.25 days, where this page takes 365.2422, so a period can begin up to a day apart in the two.
- Lahiri ayanamsa, counted from the true equinox of date (nutation included), so sidereal places are free of nutation. `node check/sidereal.js` holds the sidereal Sun, Moon, Ascendant, mean node and mean Lilith, and the eight Hamburg points, to Swiss Ephemeris at 76 moments from 1900 to 2050 when nutation is large: the Moon within 10″, the rest within 5″. The sidereal and divisional layers use whole-sign houses. The divisional layers are the rasi chart and fifteen divisions from D2 to D60 that make up the sixteen of Brihat Parashara Hora Shastra, eight from other or later teaching (D5, D6, D8, D11, D81, D108, D144, D150), and D32, which was made for this page (with Standard as the default count plus experimental Inverted, Full Widdershins and Custom per-element directions); the last two kinds carry a caution wherever they are described.

## Place list

The offline place search uses the GeoNames `cities15000` data set, licensed CC BY 4.0 (<https://www.geonames.org/>); the page credits it in its footer. The list is fetched at build time only and embedded in the page, which never fetches it. It holds 25,566 places with a population of at least 22,000, each as name, region, country, time zone, and latitude and longitude rounded to 0.01 degree (about 1 km), packed to about 0.34 MB in `src/data/cities.js` and unpacked by `src/app/unpack.js` when the search is first used. Names are GeoNames' main names, so a place is found under that name ("Munich", not "München"). Towns below the cutoff are not in the list: use "Can't find your town?". To rebuild or change the cutoff, see `build-cities.py` under Layout.

Birth times before 1970 use the clock history of the birthplace's own country. The time zone data in browsers (seen in Chromium 160 and Firefox 162) gives Sweden the past of Germany, Norway too, Iceland that of Ivory Coast, and so on for 95 zones; `src/data/old-zones.json` holds the lost part, from the file `backzone` of the tz database. The tz project calls that file less reliable than the rest, so check an old time against a local source when an hour matters. Zones that the project dropped because it doubts the data (some towns in Canada and China) stay merged.

Before standard time, each town kept the mean time of its own longitude. The zone data has only that of the city the zone is named after, so the page works it out from the longitude of the birthplace, 4 minutes a degree, up to the date in `old-zones.json` (`mean`) when the zone took a common time. Real towns changed at different dates (many had railway time earlier), so check a birth in those years against a local source. The old link names (`CET`, `EST`, `Japan` and the like) follow the same rule: before their own such date they too are read in the mean time of the birthplace, not as the offset the name suggests.

## Building from source

The page ships as one offline HTML file. This folder holds the same page split into readable pieces, and a small build script that joins them back together.

```
node build.mjs                 # writes dist/Natal_Orrery.html
node build.mjs path/to/out.html
```

No frameworks and no dependencies: Node 18 or later is enough. The output is byte-for-byte the file in `dist/`.

The page stays under 3 MB, and `check/static.js` fails if it grows past that. The aim is still a lean page; when the limit starts to get in the way of the work, ask the owner for a new number rather than squeezing the code. To keep it small the build leaves out whole-line `//` comments, the town list and the other tables of `src/data/` are packed, and the second (accented) file of each font holds only Latin Extended-A, combining marks and the letters the page and its town names use; another letter falls back to a system font.

Edit the tables in their own `.js` files. When one has changed, the build packs them all again into `src/data/tables.b64`; commit that file with the page. After a merge conflict in it, take either side and build. To add a table, name its file and the table in `build.mjs`, and the table in `src/index.html`. Comments in these files do not reach the page, so a credit the page must show goes elsewhere.

## Layout

| Folder | What is in it |
|---|---|
| `src/index.html` | The page skeleton. Each `{{include:path}}` is replaced by that file, and `{{tables}}` by the packed tables. |
| `src/styles/` | `fonts.css` (Inter, Cormorant Garamond, JetBrains Mono, SIL Open Font License, embedded as woff2) and `app.css`. |
| `src/engine/` | Astronomy Engine by Don Cross (MIT), unchanged. |
| `src/chart/` | Chart math (`window.Chart`): houses, ayanamsa, nakshatras, vargas, dashas, lots, Lilith, parans. |
| `src/data/` | `cities.js` (GeoNames towns, CC BY 4.0), in its own script tag. Packed into `tables.b64`, which the main script unpacks right after `app/00-start.js`: `content.js` (signs, planet names, reading texts; `C` in the page), `alfonsine-constellations.js` (ALF_CONST), `alfonsine-stars.js` (ALF_STARS), `lunar-mansions.js` (MANS_INFO), `picatrix-mansions.js` (PICATRIX_MANS), `method-sources.js`, `-v5` and `-v6` (METHOD_SRC), `acg-land.js` (ACG_LAND, Natural Earth 110m land, public domain), `whats-new.js` (WHATS_NEW, curated visitor-visible release notes), `karma-vipaka.js` (KARMA_VIPAKA, plain-English retellings of the 108 Karma Vipaka Samhita chapters) and `star-stories.js` (STAR_STORIES, 27 star stories told through the Devi). `old-zones.json` (OLD_ZONES, clock history before 1970, and when each zone gave up local mean time) is packed with them; `engine.py` in the root of the repository reads it too. |
| `src/app/` | State, chart loading, layers, the wheel, diamond and 3D views, the keyboard rings of the wheel and the list of its stars (`wheel-keys.js`), tabs, render, events, the birth form and boot, `time.js` (the pure zone helpers `zonedToUtc`, `parts`, `localInput`, loaded on its own by `check/tz.js`; `placeZone` writes a zone with its longitude, for births before standard time), the aspect figures, convergence halo, angle locks, hover highlighting and antiscia (`figures.js`, `convergence.js`, `angle-locks.js`, `hover-illuminate.js`, `antiscia.js`), South and East Indian charts (`chart-styles.js`), the legend, the named rings of nakshatras and lunar mansions (`mansion-rings.js`), the Shakta lens highlight, the profection ring and the paran log, and the deep-sky and orbital points (`deep-sky.js`: galactic points, planetary nodes, lunar perigee, prenatal syzygy and eclipses). |
| `src/panels/` | One file per panel: inspector and threads, reading (written and plain-words), Alfonsine, Pro math, asteroids, AI reading, astrocartography, Zodiacal Releasing and Chara dasha, eclipses and Saros series, graphical ephemeris, yoni koota, decans, image export, Tree of Life. |
| `build-cities.py` | Rebuilds `src/data/cities.js` from GeoNames `cities15000` (`python3 build-cities.py --dry` to preview; needs the network, build time only). Run `node build.mjs` after. |
| `build-old-zones.py` | Rebuilds `src/data/old-zones.json` from a tz database release named in the script (`--check` to compare only; needs the network and `zic`, build time only). When the `NEWS` of a tz release says that zones were merged or `backzone` changed, name that release in the script, run it, then `node build.mjs`. |
| `example-chart.json` | A made-up chart file to try Import with. No real person's data (the repo's hard rule); `check/static.js` pins its label and that the page's import reads its format. |
| `check/` | `all.sh` runs every check CI runs on the page; `static.js` reads the built page; `build.js` checks how the build packs the tables; `tz.js` pins the time helpers and the clock history before 1970; `eclipses.js` holds the eclipses of 1701 to 2200 and their types to NASA's catalogues (`eclipse-types.json`), and `saros.js` the Saros numbers (`saros-nasa.json`); `points.js` pins the galactic points, planet nodes, aspect figures and yoni koota; `houses.js` checks that every house system goes once round the zodiac, with whole signs standing in where one fails near the poles, and compares nine charts per system, and 40 charts beyond the polar circles, with Swiss Ephemeris (`cusps.json` and `polar.json`, rebuilt by `swe_cusps.py` and `swe_polar.py`); `cells.js` draws the South, East and North Indian charts with up to 18 points in one cell and checks that they stay inside it and apart; `spread.js` holds the places of the names on a crowded Gandanta line to places worked by hand; `conception.js` holds the conception estimate to its rule on made-up births; `dashas.js` holds the dasha rules (`src/jyotish/dasha-core.js` and `dasha-rare.js`) to sequences from PyJHora 5 for random skies (`dashas.json`); `western.js` holds `src/western/west-core.js` to dates, ascensions and star phases from Swiss Ephemeris (`western.json`, rebuilt by `swe_western.py`) and to worked cases; `star-depth.js` is no check: it repeats the fit behind the star risings, from the dates that `swe_star_depth.py` makes; `sidereal.js` holds the sidereal places, four of the ayanamsas and the Hamburg points to Swiss Ephemeris (`sidereal.json`, rebuilt by `swe_sidereal.py`); `kuta.js` holds kuta matching (`src/jyotish/kuta-core.js`) to worked pairs; `more.js` holds `src/world/more-core.js` and `src/jyotish/states-core.js` to worked cases, and its Zi Wei Dou Shu to made-up births worked out with the library iztro (`ziwei.json`, rebuilt by `iztro_ziwei.js`); `engine.js` loads the chart engine in plain node; `cmp.js` and `true.js` compare Lilith against `ref.json` (a Swiss Ephemeris set over neutral dates, rebuilt by `swe_ref.py`; `swe_moon_osc.py` checks the osculating formula on Swiss's own Moon state). `node check/cmp.js` exits nonzero past its limits, and `cmp-gate.js` checks that it does; CI runs both. |
| `src/jyotish/` | The Jyotish tab, Your layer, muhurta, the v5 Jyotish panels (`v5-common.js` and one file each: yogas, panchanga, shadbala, varshaphal, tithi pravesha, conception chart, Kalachakra, ayurdaya, deeper Vimshottari, body chakras, ayanamsa comparator, prashna, kuta matching, varga co-occupancy, and in `more-jyotish.js` the Bhrigu Bindu, kakshya, badhaka, pushkara, joined planets and the verses on the afterlife, and in `states.js` the states of the planets, the curses, the junctions, the past-life chapter and the five birds, with their rules in `states-core.js`), the Shakta chakras panel (`chakras.js`) and the cross-system tally (`tally.js`). |
| `src/western/` | The Western tab: `west-core.js` holds the rules with no page state (dignities, condition, date search, bounds, decennials, perfection, star phases, the 249 sub-lords), and one file per group of panels. The Black Moon clock of Your layer is in `more-clocks.js`. |
| `src/world/` | The World tab and the outer-ring switcher: BaZi and Nayin, Tibetan elements, Maya Tzolk'in, the manazil table, Dendera decans, MUL.APIN paths, the 28 Xiu, the seven gates; `more-world.js` has the Dead Sea Scrolls, the two books of Solomon, the ziqpu stars, the Mandaean sign, Zi Wei Dou Shu, Mahabote and Nine Star Ki, and `more-core.js` the tables and arithmetic of all the newer panels. |

The files in `app/`, `panels/` and `jyotish/` are not ES modules. The build joins them, in the order listed in `src/index.html`, into one function scope, so they share names. Keep that order when adding a file. `app/time.js` must stay free of page globals (`S`, `PLACES` and the like): `check/tz.js` loads it on its own, with the OLD_ZONES table. Show a time in a zone through its `inZone` or `parts`, never with a zone name given straight to `Intl`: `check/static.js` fails on a new `timeZone: name`, but does not see the short form `{ timeZone }`.

`check/static.js` checks the built page (keyboard access and other rules); `check/lens.mjs src` checks that the Shakta tables are read only through `lensDeity()`.

### Browser tests

`browser/` opens the built page in Chromium (at a made-up web address, with no network) at four sizes (360 and 390 px phones, an 820 px tablet, a 1440 px desktop), imports the made-up example and walks every tab. It fails on a script error, sideways page scroll, anything off the screen, a control under 24 px, phone text under 12 px, overlapping diagram labels, a zodiac sign that would draw as an emoji, or controls, or lines and labels on the astrocartography map, below AA contrast in either theme. It also covers the menu, delete, overlays, Find, import and the public export. `inside.spec.mjs` calls the page's own functions on made-up people: every layer without a birth time, and what the AI reading and a public file leave out. `contrast.spec.mjs` measures the text of every section, chart style and layer against AA in both themes. `library.spec.mjs` opens every row of the tool list (`src/app/tools.js`), which Find and the Library share, and checks that no panel is without one. `calendars.spec.mjs` holds the Maya, BaZi, tithi, Kota, special-star and Varshaphal arithmetic to published dates. Build first, then, from the repository root:

```
pnpm install
pnpm exec playwright install --only-shell chromium
pnpm test:browser
```

`ORRERY_PAGE=/absolute/path/page.html` runs the same tests on another build, such as an incoming version before a merge. CI runs them on every pull request.

## Versions

The page has one version number, `MAJOR.MINOR.PATCH`:

- **MAJOR**: a chart file or saved settings that people already have stop working as they did. Rare, and only with the maintainer's OK.
- **MINOR**: something new a reader can see or use.
- **PATCH**: fixes only.

One batch of work gets one new number, set in the pull request that completes it, by whoever lands it on `main`. A contribution leaves it alone and puts its changelog lines under a `## Unreleased` heading at the top; two contributions can then never claim the same number. To set it, change the title in `src/index.html` and the header in `src/app/05-chrome-form-boot.js`, turn "Unreleased" in `CHANGELOG.md` into a section with that number, and update `src/data/whats-new.js` — add a plain-language `{ v, date, items }` entry (with `date` set to the day the release lands, in US Eastern time) at the top of `entries` if visitors will notice the change, or list the version in `quiet` if it has nothing visitor-visible. `check/static.js` fails if the three version numbers differ, if version format, calendar dates, newest-first order or item shapes are invalid, or if the current version is missing from `whats-new.js` (or listed in both places). A change that doesn't alter the built page needs no new version. Once a version is live, its commit on `main` is tagged `natal-orrery-vMAJOR.MINOR.PATCH`.

## Link preview

The `og:` tags in `src/index.html` give chat apps the title, text and picture they show under a link to the page. The picture is `social/card.png`, which the Pages workflow puts beside the page. `node natal-orrery/social/make-card.mjs` redraws it from the built page and the made-up example chart; run it by hand when the wheel's look changes. Discord keeps its copy of a picture by address, so the address ends in the first eight characters of the picture's SHA-256 (`card.png?v=…`). After a redraw, put the new eight characters in `og:image`; `make-card.mjs` prints the whole ending, and `check/static.js` fails until it matches. Discord also keeps the preview of a link for a while, so a change can still take time to show.

## Licences and credits

The page falls under the repository's licence, AGPL-3.0-only (`LICENSE` in its root). These parts keep their own:

- **Astronomy Engine** by Don Cross: MIT, embedded unchanged with its credit.
- **Inter, Cormorant Garamond and JetBrains Mono:** SIL Open Font License 1.1, embedded as woff2.
- **Town list:** GeoNames, CC BY 4.0, credited in the page's footer.
- **Clock history before 1970:** the IANA tz database, public domain.
- **World land outline:** Natural Earth 1:110m, public domain, taken from world-atlas (ISC).

Sources that parts of the page are built on:

- **Uranian (Hamburg) points:** the orbital elements published in Swiss Ephemeris `seorbel.txt`.
- **Kota chakra:** the table of guards (28 stars by 4 padas) matches the one in PyJHora (AGPL-3.0). It is a short factual table from the Jagannatha Hora convention.
- **Tripataki:** the step sizes follow VedAstro's reconstruction of Jagannatha Hora.

## Not built in

`Natal_Orrery-asteroids.js` (Chiron, Ceres, Pallas, Juno, Vesta, Pholus, 1181 Lilith, 4227 Kaali, 100 Hekate and six dwarf planets and TNOs) is a separate, optional file derived from the Swiss Ephemeris and licensed under the AGPL. The page works without it. Load it with "Load asteroid file" or "Get the asteroids" in Chiron & asteroids; the browser keeps it for the next visit.
