# mazalot

Astrology tools built on Swiss Ephemeris and Astronomy Engine.

Original orrery by Lammy / Nevae.

## What is here

- `natal-orrery/dist/Natal_Orrery.html`: a single-file, offline chart page, also served at https://lbds137.github.io/mazalot/. Open it in a browser, enter birth data, get the wheel with tropical, sidereal, draconic, divisional, transit, progressed and solar-return layers, plus the Jyotish tabs. Nothing leaves the page unless you use the optional AI reading, which sends the reading text and your API key to the provider you pick. The modular source and build are in `natal-orrery/` (see `natal-orrery/README.md`; rebuild with `node natal-orrery/build.mjs`).
- `transits`: transits to a natal chart: planet positions, aspects within orb now, and exact hits and stations over the next N days.
- `natal`: a natal chart in every system side by side (tropical, sidereal Lahiri with nakshatras, D9, draconic, Jaimini karakas, Vimshottari dasha, D20, D60 and more), printed as Markdown.
- `eclipses`: solar and lunar eclipses over a window — type and global maximum, the eclipsed body's sidereal sign and nakshatra, and what is observable from the chart's place.
- `year`: one calendar year at a glance — every exact transit hit and station, every sidereal sign entry of the tracked bodies (retrograde re-entries included), and every eclipse with what is observable from the chart's place.
- `engine.py`: the shared calculation engine the tools print from — every function takes a chart and returns data; no printing, no global chart state. The MCP server (`mcp-server`) sits on it too.
- `mcp-server` (`mcp_server.py`): an MCP stdio server with four tools over the engine — the natal chart, transits, eclipses and the year events as JSON, for agent clients. Birth data arrives as tool arguments and is never stored or logged (see "MCP server").
- `natal-orrery/check/`: accuracy harness comparing the orrery's engine with Swiss Ephemeris (`node natal-orrery/check/cmp.js`; CI runs it).

## Running transits, natal, eclipses and year

All four need `pyswisseph`. The `transits` wrapper (`natal`, `eclipses` and `year` are symlinks to it) builds a Python environment in `.venv` and fetches the ephemeris files into `~/.local/share/swisseph` on first run; the wrapper builds that environment inside a distrobox container named `tools`, so edit it if your setup differs. The directory can be moved with `MAZALOT_EPHE_PATH` (read when the tools start); a leading `~` in the value is expanded; the wrapper itself always fetches to the default directory regardless of the variable, so the override is for pointing the tools at a set you maintain yourself; a missing or incomplete set fails loudly instead of silently lowering precision to the built-in Moshier ephemeris. Fetched files are verified by sha256; when the pinned hashes change (an upstream refresh), the next run re-fetches and replaces the affected files — the first run after a pin change needs the network even when a cached set exists, and an offline run fails loudly on any missing or unverified file. Chiron is available roughly 1800–2400 with the fetched `seas_18.se1`; outside that the tools raise, naming the missing `seas_XX` file (or, outside 675–4650 CE, the seed data's JD limit).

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

## MCP server

`./mcp-server` serves the same engine to agent clients over MCP (stdio): the client launches it, then calls four tools —

- `mazalot_natal`: the natal chart as facts — ayanamsa, sidereal and tropical longitudes, house cusps, chara karakas, karakamsa.
- `mazalot_transits`: positions now, aspects within orb, and the exact hits and stations over the next N days.
- `mazalot_eclipses`: every eclipse in a window, with what is observable from the chart's place.
- `mazalot_year`: one calendar year of exact transits, sidereal sign ingresses and eclipses.

A client config:

```json
{"command": "/path/to/mazalot/mcp-server", "args": []}
```

Each tool takes the birth data as arguments (`datetime_utc`, `lat`, `lon`, optional `house_system` and `tz`, the chart file's fields); no chart file is read, nothing is stored, and the stderr log carries method names and durations only. The server's own error messages never repeat an argument. Sidereal longitudes are Lahiri, the others tropical; times come back as ISO strings in the chart's zone. Built to the seyag `mcp-server` skill (MCP spec revision 2026-07-28).

## Tests

`pytest` runs the suite in `tests/` against the shared `.venv` (all made-up data; every chart fixture is synthetic):

```
~/.local/share/mise/shims/uv pip install --python .venv/bin/python -r requirements-dev.txt
.venv/bin/python -m pytest tests/ -q
```

The same suite runs hosted from `.claude/cloud/suite.md` (setup: `.claude/cloud/setup.sh`); the `cloud-test` tool drives it and records the green stamp.

## AI-assisted development

Development of mazalot is AI-assisted, using several AI models from multiple providers, openly labeled as such. Every change lands by pull request after an automated AI review, the full automated test suite and CI; green checks merge it automatically, and the maintainer decides product and design questions.

## License

AGPL-3.0-only, see `LICENSE`. The tools use Swiss Ephemeris (pyswisseph and its
`.se1` data files) under Swiss Ephemeris's AGPL option; its copyright and licence
notice is preserved verbatim in `SWISS_EPHEMERIS_NOTICE`. Astronomy Engine
(Don Cross) is MIT, notice kept in its script block in `natal-orrery/dist/Natal_Orrery.html`; the
orrery's place list is GeoNames (CC BY 4.0).

Swiss Ephemeris's AGPL option asks a program offered over a network to give its
users the source of the version they run (AGPL section 13). If you host mazalot
or the orrery, publish your modified source and link it from the hosted page,
the way [machloket-client](https://github.com/lbds137/machloket-client) does.
