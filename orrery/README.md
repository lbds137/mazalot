# Orrery

`orrery.html` is one self-contained page (about 1.2 MB, most of it the offline place list): open it in a browser, enter any birth data, and it draws the chart wheel with every layer (tropical, sidereal Lahiri, draconic, the divisional charts D2 to D144, transits, secondary progressions, solar return), the Vimshottari dashas, nakshatras and gandanta, Agrippa's lunar mansions and Behenian stars, the Lilith and node threads, natal aspects and houses. It needs no server and no network except an optional web-font link (the page works without it); the place search and everything else work fully offline. Nothing leaves the page: charts are kept in this browser's localStorage.

## Provenance

Original orrery by Lammy / Nevae. It is built on Astronomy Engine by Don Cross (MIT licence, kept verbatim as the first script block, byte for byte). The chart engine (script block 2) and the UI descend from the original, with the fixes listed below, generalised so that nothing in it belongs to one person's chart.

## Using it

1. With no chart saved the page shows the birth form, in this order: name (optional), birth date, birth time (24-hour local clock) with an "I don't know the birth time" box, and the birthplace.
   - **Birthplace:** start typing a town or city; matches appear as "City, Region, Country", larger places first, ignoring case and accents ("sao paulo" finds Sao Paulo). Tap one and the coordinates and time zone are filled in. The time zone is shown as plain text ("Time zone, filled in from the birthplace") with a "change" link that reveals the zone name field. A line under the form shows the universal time it will use, daylight saving included. A local time that the clocks skipped is rejected; a time that happens twice is flagged and the first is used.
   - **Can't find your town?** Open that section and paste coordinates into the one field: `51.48, -0.00`, `51.48N 0.00E`, `51°29′N 0°00′E` (seconds too), `N 51.48 E 0.00`, `@lat,lng`, or a Google Maps link. In Google Maps, long-press the spot and copy the numbers at the top. The time zone is taken from the nearest town in the list (the page says which, and how far); fix it with "change" if it is wrong. Separate latitude and longitude boxes (north and east positive) and a place-name box sit in the same section.
   - **Unknown birth time:** tick the box. The chart uses 12:00 local time and is marked time-unknown: the rising sign, houses, Midheaven, the Moon's exact degree and nakshatra pada, and the fast divisional charts (D10 and above) plus the solar return are unreliable, so the angles and houses are hidden, those charts are switched off ("needs time" on their chips), the diamond view, Threads and Reading tabs say why they are empty, and a note at the top of the chart explains it. Edit the chart later to add the time.
   - Colour theme: a Dark / Light / System switch (saved in the browser; it starts on Dark even when the phone is set to light). On wide screens it sits in the header; on a phone it is in the menu.

## On a phone (640 px wide or narrower)

The chart page is cut down so the wheel starts in the first screen (about 360 px from the top at 390 px wide, 844 px tall). Wide screens keep the original layout, and the page switches live when the window is resized.

- The header keeps the chart picker, with a "..." menu button beside it. The menu holds New, Edit, Export, Import, Delete and the Dark / Light / System switch. It opens with the first item focused, closes with Esc, a tap outside or the button again, and puts focus back on the button. Delete asks "Remove this chart from this browser?" in the page itself (Keep it is focused first; Esc cancels), not with the browser's own dialog.
- Layers are one list labelled "Layer" (groups Natal, Divisional, Timing) with previous and next arrows beside it, so stepping from D2 to D144 is one tap each. With an unknown birth time the layers that need it stay in the list, greyed out and marked "(needs time)".
- Threads is one button, "Threads: N on", that opens the four toggles. Each toggle says "on" or "off" in words as well as in colour.
- Every control is at least 44 px high and wide.
2. Save as many named charts as you like. The header has a chart picker plus New, Edit, Export, Import and Delete. The last chart you opened opens by default. Saving a chart with the same name as an existing one (by import) replaces it.
3. Everything is computed from the loaded chart. The solar-return year box runs from the birth year to birth year + 100.

## What was removed from the original

- All birth data, place names and coordinates, and the per-person header.
- The personal and neutral view toggle, and the Practice and Findings tabs.
- Every chart-specific reading: the findings text, the chapter readings and synthesis, the per-point "through every chart" prose, the per-star and per-mansion readings, the statistics table about how unusual the chart's lean is, the overview lead, the hour notes, the antardasha notes, the Lilith turning-point and serpent-station texts, and all prose that named a particular lagna, Moon sign or aspect.
- Points that have no engine source: Chiron, the interpolated Lilith, the asteroid Lilith and the planetary apogees. They are not shown.
- The natal aspect and draconic-crossing lists were hard-coded; they are now computed with the engine's `aspect()` (orb 8 degrees when the Sun or Moon is involved, otherwise 6; draconic crossings within 1 degree).

Kept: the general reference text (sign, house and planet meanings, nakshatra deities and yonis, Agrippa mansion and Behenian star information, the description of each layer).

## Accuracy notes

- Planet positions come from Astronomy Engine. In earlier checks against an independent Swiss Ephemeris table, the tropical positions, Placidus cusps, nakshatras and D9 signs matched to about 1 arcminute.
- Mean Lilith (the mean lunar apogee) used to be Meeus's mean longitude of perigee plus 180 degrees measured along the Moon's orbit. It is now projected onto the ecliptic through the Moon's mean orbital plane, which agrees with Swiss Ephemeris mean Lilith within 0.5 arcminute (checked over 1900 to 2100 with the harness in `check/`).
- True Lilith is osculating (computed from the Moon's instantaneous orbit). It is typically within 4 arcminutes of Swiss Ephemeris and up to 11 arcminutes off, limited by the Moon model. The page labels it "osculating" everywhere it appears.
- Placidus houses are undefined near and beyond the polar circles (latitude beyond about 66 degrees). There the page falls back to whole-sign houses from the rising sign and says so in the Inspector overview and the wheel caption. Mid-latitudes such as 44 degrees are unaffected.
- The solar return search no longer assumes a March birthday; it finds the Sun's return from the natal Sun longitude. A birth within a day of 1 January can label the return with the neighbouring year.
- Planetary hours need a sunrise and a sunset; at polar latitudes in polar day or night the page says there are none. Day boundaries for the planetary-hours table follow the browser's clock.
- Lahiri ayanamsa; the sidereal and divisional layers use whole-sign houses.

## Chart file format (version 1)

Export writes, and Import and drag-and-drop read, one JSON file:

```json
{
  "format": "orrery-chart",
  "version": 1,
  "name": "Example (made-up data)",
  "birth": {
    "date": "2001-07-15",
    "time": "14:30",
    "tz": "America/Chicago",
    "lat": 41.8781,
    "lng": -87.6298,
    "place": "Example city"
  },
  "notes": {
    "overview": "Free text shown on the overview.",
    "sun": "Free text shown on the Sun's card.",
    "house1": "Free text shown on the 1st house card.",
    "tropical": "Free text shown on the tropical layer's Reading tab."
  }
}
```

- `format` must be `"orrery-chart"` and `version` must be `1`.
- `birth.date` is `YYYY-MM-DD` (years 1800 to 2100); `birth.time` is 24-hour `HH:MM` local time, or `null` when the birth time is unknown (the page then uses 12:00 and marks the chart; files with a time keep working, the version stays 1); `birth.tz` is an IANA zone name; `birth.lat` and `birth.lng` are numbers (degrees, north and east positive). `birth.place` and `name` are optional labels.
- `notes` is optional, an object of text values (each up to 20,000 characters). Keys:
  - point ids: `sun`, `moon`, `mercury`, `venus`, `mars`, `jupiter`, `saturn`, `uranus`, `neptune`, `pluto`, `lilith` (mean), `true_lilith`, `ascendant`, `midheaven`, `north_node`, `south_node`, `mean_node`, `mean_south_node`; the page's internal ids (`lilith_mean`, `lilith_true`, `asc`, `mc`, `node_true`, `snode_true`, `node_mean`, `snode_mean`) also work;
  - `house1` to `house12`;
  - `overview`;
  - a layer id: `tropical`, `sidereal`, `draconic`, `D2` to `D144`, `transits`, `progressed`, `return`.
  Notes appear where a reading used to appear (the Inspector overview, point and house cards, and each layer's Reading tab); a spot with no note says "No notes for this chart."
- Notes are shown as plain text only. Nothing from a file is executed or inserted as HTML, and a file that fails validation is rejected with a message and changes nothing.
- Export is the exact inverse of import: importing a file and exporting it again gives the same bytes. `example-chart.json` in this folder is a made-up chart that does exactly that.

## Place list (GeoNames)

The offline place search uses the GeoNames cities15000 data set (towns and cities with more than 15,000 people), licensed CC BY 4.0: <https://www.geonames.org/>. The page credits it in its footer. The list is fetched at build time only and embedded in the page as one compact block; the page never fetches it. It holds 25,566 places with population of at least 22,000 (the full file has 34,284; the cutoff keeps the added size under 1 MB, at about 0.95 MB), each as name, region, country, time zone, and latitude and longitude rounded to 0.01 degree (about 1 km). Names are GeoNames' main names, so a place is found under that name ("Munich", not "München"); alternate-language names are not embedded. Small towns below the cutoff are not in the list: use "Can't find your town?".

To rebuild or change the cutoff: `python3 build/build-cities.py --min-pop 22000` (needs network; `--dry` only prints the size). It rewrites the block between the `/*CITIES-BEGIN*/` and `/*CITIES-END*/` markers in `orrery.html` through a temporary file and a rename, so the page is never half-written.

## Rebuilding the page

`orrery.html` is assembled from the files in `build/` (nothing outside the repo is needed, so it can be rebuilt after a reboot): `node build/build.js`. The pieces:

- `build/src/`: the page's inputs. `ui.js` is the interface script (patched and generalised once from the original; it carries no personal chart data), `head.html` and `extra.css` the styles, `engine.js` the patched chart engine, `content.json` the general reference text, `astronomy-engine.html` Astronomy Engine verbatim.
- `build.js` reads those files and writes `orrery.html` through a temporary file and a rename. The earlier one-time patch scripts that turned the original interface into `ui.js` are no longer shipped.
- `build.js` keeps the place list that is already in `orrery.html`; refresh it with `build-cities.py` (above).
- `build-cities.py` writes two entries in Russian script, matched by GeoNames id, not by English name: the city 473247 and the region 826294. Edit `CITY_NAME_OVERRIDE` and `REGION_NAME_OVERRIDE` there to change them.

## Files

- `orrery.html`: the page.
- `example-chart.json`: a made-up chart file to try Import with.
- `build/`: the page assembly scripts and their inputs, and `build-cities.py`, which rebuilds the embedded place list from GeoNames (see above).
- `check/`: the accuracy harness (`cmp.js` against `ref.json`, a Swiss Ephemeris reference set). Run `node check/cmp.js <abs path to engine.js> <abs path to ref.json>` after extracting the engine script block from `orrery.html`; use absolute paths.

## Before any public release

- [x] Credit: "Original orrery by Lammy / Nevae." (the form she chose, Nevae 2026-12-16: credit is optional; a plain line is used). Open-sourcing is OK'd by her. License: AGPL-3.0 (whole repo switched from MIT, Nevae 2026-12-17 via Lila: "doesn't care").
- [x] `check/ref.json` rebuilt from neutral dates (2000-01-01, 2010-06-21, 2024-04-08 at 12:00 UT, plus a 97.3-day grid over 1900 to 2100) with `check/swe_ref.py`; it no longer holds any personal birth moment.
- [ ] Make the Aspects and Positions list rows keyboard-reachable (today only tap/click selects them; deferred 2026-12-15, "if this ever goes public we should fix that").

## Ideas

- Lunar mansions.
- The fixed stars of the Alfonsine tables (Nevae's suggestion).
