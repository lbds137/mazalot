# Contributing to Mazalot

Thanks for wanting to help. Mazalot is an astrology chart page that runs in the browser
(`natal-orrery/`), and a set of command-line tools with an MCP server built on Swiss
Ephemeris (the Python files in the root).

## The one hard rule

**No real person's birth data ever enters this repository** — not in fixtures,
tests, history, commits or prompts. That includes your own chart. Birth data in
examples and tests is invented, and the example chart is labelled as such.
Loading an existing chart file into your local copy is fine; committing one is
not. A pull request carrying real birth data will be declined and the data
removed.

## Licence

Mazalot is free software under [AGPL-3.0-only](LICENSE). By opening a pull
request you license your contribution under the same licence. If you run a
modified version as a network service, the AGPL's section 13 requires you to
offer that version's source to the people using it.

Swiss Ephemeris, which the calculations depend on, is dual-licensed; this
project uses it under its AGPL option. Its terms are in
[SWISS_EPHEMERIS_NOTICE](SWISS_EPHEMERIS_NOTICE).

## Ground rules

- **Pull requests only.** Nothing lands on `main` directly.
- **Rebase-only.** Keep pull-request branches free of merge commits — rebase
  onto the target branch instead.
- **Green CI.** Every pull request runs the test suite (Python 3.10 and 3.11);
  both must pass before merge.
- **Discuss big changes first.** Open an issue before building a new feature or
  changing existing behavior, so the work lands in a direction the maintainer
  can merge.

## Submitting a change

1. Fork the repository and branch off `contrib`.
2. Open your pull request **against the `contrib` branch** — the staging branch
   for external contributions — not against `main`. The maintainer reviews
   pull requests there and lands `contrib` onto `main` (rebase merge, like
   every branch) once it is ready.
3. Leave your branch open to maintainer edits (on forks this is the default
   "allow edits by maintainers" setting), so small fixes can land without
   another round trip.
4. Keep pull requests focused: one change per pull request, with tests for new
   behavior.

## The command-line tools and the MCP server

All calculations live in `engine.py`: every function takes a chart and returns data, prints
nothing and keeps no state between charts. `natal.py`, `transits.py`, `eclipses.py` and `year.py`
print from it, and `mcp_server.py` serves it. The start scripts (`transits`, which the other three
names link to, and `mcp-server`) share their setup in `wrapper-common.sh`.

To run the tests on Linux you need Python 3.10 or 3.11 (3.12 and later need a C compiler to build
pyswisseph):

```
python3.11 -m venv .venv
.venv/bin/python -m pip install -r requirements-dev.txt
./natal --chart examples/chart.example.json
.venv/bin/python -m pytest tests/ -q
```

The third line downloads the ephemeris files. Without them, the tests that calculate real positions
are skipped; with `MAZALOT_EPHE_REQUIRED=1` set, as CI does, they fail instead.

The files in `docs/` describe every option and every MCP tool. `tests/test_docs.py` fails when one
is missing there.

## The chart page

The page is plain JavaScript in `natal-orrery/src/`, joined into one file. After a change, rebuild
it and commit the result; this needs Node, and no packages:

```
node natal-orrery/build.mjs
node natal-orrery/check/cmp.js
```

The second line compares the page's positions with Swiss Ephemeris; `bash natal-orrery/check/all.sh`
runs that and every other check CI runs on the page, short of the browser tests. The layout, the other checks and
the browser tests are described in [the page's README](natal-orrery/README.md), and
[WHERE-THINGS-GO.md](natal-orrery/WHERE-THINGS-GO.md) says where a new tool belongs.

## Reporting bugs

Include the command you ran, what you expected, and what happened. Do not
attach real chart data — use the labelled example chart or invented data.
