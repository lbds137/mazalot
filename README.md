# mazalot

Astrology tools built on Swiss Ephemeris and Astronomy Engine.

Original orrery by Lammy / Nevae.

## What is here

- `orrery/orrery.html`: a single-file, offline chart page. Open it in a browser, enter birth data, get the wheel with tropical, sidereal, draconic, divisional, transit, progressed and solar-return layers. Nothing leaves the page. See `orrery/README.md` (rebuild with `node orrery/build/build.js`).
- `transits`: transits to a natal chart: planet positions, aspects within orb now, and exact hits and stations over the next N days.
- `natal`: a natal chart in every system side by side (tropical, sidereal Lahiri with nakshatras, D9, draconic, Jaimini karakas, Vimshottari dasha, D20, D60 and more), printed as Markdown.
- `eclipses`: solar and lunar eclipses over a window — type and global maximum, the eclipsed body's sidereal sign and nakshatra, and what is observable from the chart's place.
- `year`: one calendar year at a glance — every exact transit hit and station, every sidereal sign entry of the tracked bodies (retrograde re-entries included), and every eclipse with what is observable from the chart's place.
- `engine.py`: the shared calculation engine the tools print from — every function takes a chart and returns data; no printing, no global chart state. The planned MCP server sits on it too.
- `orrery/check/`: accuracy harness comparing the orrery's engine with Swiss Ephemeris.

## Running transits, natal, eclipses and year

All four need `pyswisseph`. The `transits` wrapper (`natal`, `eclipses` and `year` are symlinks to it) builds a Python environment in `.venv` and fetches the ephemeris files into `~/.local/share/swisseph` on first run; it runs inside a `tools` distrobox, so edit it if you have a different setup. The directory can be moved with `MAZALOT_EPHE_PATH` (read when the tools start); the wrapper itself always fetches to the default directory regardless of the variable, so the override is for pointing the tools at a set you maintain yourself; a missing or incomplete set fails loudly instead of silently lowering precision to the built-in Moshier ephemeris. Chiron is available roughly 1800–2400 with the fetched `seas_18.se1`; outside that the tools raise, naming the missing `seas_XX` file (or, outside 675–4650 CE, the seed data's JD limit).

Make a chart file (copy `examples/chart.example.json`; keep private ones in `charts/`, which git ignores):

```json
{"name": "Example", "datetime_utc": "2000-01-01T12:00", "lat": 51.4779, "lon": 0.0, "house_system": "P", "tz": "UTC"}
```

`datetime_utc` is the birth moment in UT — a value carrying a UTC offset is accepted and converted, and a trailing `Z` counts as UTC — `lon` is east-positive. Coordinates, `house_system` (a Swiss Ephemeris house-system name or letter) and `tz` (an IANA zone, default UTC) are validated, with a clear error for anything out of range or unrecognized. Placidus and Koch are rejected above the polar circles (just past 66.5°; the exact limit follows the birth date's obliquity), where their formulas are undefined; the other seven systems work at any latitude, and the planetary hour likewise has no answer for a circumpolar place and date.

```
./transits --chart charts/me.json [--date YYYY-MM-DD] [--days 60] [--fast] [--tz Europe/London]
./natal --chart charts/me.json [--shift-minutes 55] > natal-table.md
./eclipses --chart charts/me.json [--date YYYY-MM-DD] [--days 365] [--tz Europe/London]
./year --chart charts/me.json [--year 2027] [--fast] [--tz Europe/London]
```

Instead of `--chart` you can set `MAZALOT_CHART=charts/me.json`.

## Tests

`pytest` runs the suite in `tests/` against the shared `.venv` (all made-up data; every chart fixture is synthetic):

```
~/.local/share/mise/shims/uv pip install --python .venv/bin/python -r requirements-dev.txt
.venv/bin/python -m pytest tests/ -q
```

On the cloud VM the same suite runs from `.claude/cloud/suite.md` (setup: `.claude/cloud/setup.sh`); `cloud-test` drives it and records the green stamp.

## License

AGPL-3.0-only, see `LICENSE`. The tools use Swiss Ephemeris (pyswisseph and its
`.se1` data files) under Swiss Ephemeris's AGPL option; its copyright and licence
notice is preserved verbatim in `SWISS_EPHEMERIS_NOTICE`. Astronomy Engine
(Don Cross) is MIT, notice kept in its script block in `orrery/orrery.html`; the
orrery's place list is GeoNames (CC BY 4.0).

Swiss Ephemeris's AGPL option asks a program offered over a network to give its
users the source of the version they run (AGPL section 13). If you host mazalot
or the orrery, publish your modified source and link it from the hosted page,
the way [machloket-client](https://github.com/lbds137/machloket-client) does.
