# Command-line tools

Four tools that read a chart file and print a report: `natal`, `transits`, `eclipses` and `year`.
They calculate with Swiss Ephemeris and run on your own machine; once set up, they work offline.

## Setup

You need Linux, `git`, `curl`, and one of these:

- [uv](https://docs.astral.sh/uv/), the easy way: it brings its own Python
- Python 3.10 or 3.11 with its `venv` module
- a newer Python and a C compiler, because `pyswisseph` has no ready-made build for 3.12 or later

```
git clone https://github.com/lbds137/mazalot.git
cd mazalot
./natal --chart examples/chart.example.json
```

The first run builds a Python environment in `.venv` and downloads the ephemeris files (the planet
tables) into `~/.local/share/swisseph`. Each file is checked against a known sha256 on every run.
macOS and Windows have not been tested.

## The chart file

Copy [`examples/chart.example.json`](../examples/chart.example.json) and fill in the birth data. Git ignores `charts/`, so your own
files are safe there.

```json
{"name": "Example (made-up data)", "datetime_utc": "2000-01-01T12:00", "lat": 51.4779, "lon": 0.0, "house_system": "P", "tz": "UTC"}
```

| Field | Meaning |
| --- | --- |
| `name` | any text; printed at the top of the reports |
| `datetime_utc` | the birth moment in universal time, **not** local time. A local time works if you add its offset: `2000-01-01T17:30+05:30` |
| `lat`, `lon` | the birthplace in decimal degrees; north and east are positive |
| `house_system` | a Swiss Ephemeris name or letter, such as `Placidus` or `P`, `whole sign` or `W` |
| `tz` | the time zone the reports use, such as `Europe/London` (default `UTC`); before 1970 it follows the clock history of its own country, also where the tz database merges it with another (the tools read that from `natal-orrery/src/data/old-zones.json`, so keep the folder when you copy them). The planetary day in `natal` is that of the birthplace, whatever zone is set; the calendar day of a birth near midnight is right only with the zone of the birthplace. Before standard time, that weekday goes by the longitude of the birthplace, while the times in the reports keep the mean time of the city the zone is named after |

Placidus and Koch houses do not exist near the poles (beyond about 66.5°), and the tools say so.
Choose another house system there.

Every tool takes `--chart FILE`, or reads the path from the environment variable `MAZALOT_CHART`.
`--tz ZONE` overrides the chart's time zone, and `--help` lists the options.

## natal

The birth chart in several systems side by side, as Markdown: tropical, sidereal (true Lahiri ayanamsa, nutation included) with
nakshatras, D9, draconic, Jaimini karakas, the Vimshottari dasha, D20, D60 and more.

```
./natal --chart charts/me.json [--shift-minutes 55] [--tz Europe/London] > natal-table.md
```

`--shift-minutes` sets the last table, which shows what changes if the birth was that many minutes
earlier (default 55).

## transits

Where the planets are now, which are within orb of a natal point, and every exact hit and station
in the days ahead.

```
./transits --chart charts/me.json [--date 2027-03-01] [--days 60] [--orb 1.5] [--fast] [--tz Europe/London]
```

`--days` goes up to 3660. `--orb` is in degrees and applies to the "in orb now" list. `--fast` adds
the Sun, Moon, Mercury and Venus.

## eclipses

Every solar and lunar eclipse in a period: its time and type, the sidereal sign and nakshatra, and
what can be seen from the chart's place.

```
./eclipses --chart charts/me.json [--date 2027-03-01] [--days 365] [--tz Europe/London]
```

## year

One calendar year: every exact transit and station, every change of sidereal sign, and every eclipse.

```
./year --chart charts/me.json [--year 2027] [--fast] [--tz Europe/London]
```

`--fast` adds the Sun, Moon, Mercury and Venus; the Moon's sign changes are left out, since there are
about 160 a year.

## Limits and other setups

- The downloaded files cover roughly 1800 to 2400. For Chiron outside those years, the tools stop
  and name the file that is missing.
- To use ephemeris files you keep yourself, set `MAZALOT_EPHE_PATH` to their folder. If a file is
  missing, the tools stop instead of quietly using a less exact method. The start scripts still
  download their own set to the usual place.
- A new version may need newer ephemeris files; the first run after the update then needs the network.
