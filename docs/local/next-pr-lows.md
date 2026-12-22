# Carried lows

Lows from PR review that didn't fit their PR are bundled in backlog TASK-18 (which holds
every open line); new lows land here as they arise and get bundled there. Fold each into
the next same-area PR and tick it in TASK-18 citing that PR. (This file's pre-TASK-18
history is in git.)

## Open

- PR #101 review, one low left ((a) to (c) shipped with TASK-29, (e) and (f) with TASK-23; (d) ruled out: ten planets cannot
  stack a label column past the edge, and `browser/map.spec.mjs` holds it): (g) two charts with the same first 17 characters
  and date look alike in the phone picker (rare).

- PR #87 round 2 (natal-orrery/check harness), three lows left ((a), (b) and (d) shipped with TASK-32/33):
  (c) `swe_ref.py` writes a partial set and exits 0 after a swallowed error, and `swe_moon_osc.py` never checks the
  Moshier-fallback flag; (e) `cmp.js` hardcodes the first-row date label;
  (f) the gate's exit-1 on a null and a shifted value was checked by hand (12-21), no self-test in the repo.

- PR #75 round 2 (natal-orrery), one low left: (f) the Saros column still costs about 800 global eclipse
  searches on first paint with "List every eclipse" over 50 years (80 series × 7 bisection searches, plus one "next"
  search per row) — a per-series table of first-eclipse dates would make the member free, and "next" could wait until
  after the first paint.
- PR #75 round 1 (natal-orrery, review of Lammy's #70–#73), two lows left:
  (a) `chart()` always runs `galactic`, `planetNodes` and `interpPerigee` (a second 53-sample GeoMoon sweep), and
  `deepSkyNatal` runs two eclipse walks per `buildChartStateFromDate`, even with the switches off — compute lazily or
  behind the switch; (e) no Node pins for the
  new math (`galactic` GC longitude ≈ 266.8° at J2000, a planet node against the Swiss Ephemeris mean node, Saros
  numbers of two known eclipses incl. the bisection's member numbers against a step-back walk, `findFigures`, yoni koota).
- PR #115 review (natal-orrery), lows: (1) the arrow-key row handler in natal-orrery/src/app/04-tabs-render-events.js lost
  its `if (!body) return;` guard with no reason given: put it back; (2) `headOf` walks every heading for every match, fine
  at today's pane sizes; (3) `VIEWS` in natal-orrery/src/app/01-state-and-chart.js repeats the `data-view` button list: share
  one constant, or a new chart style is forgotten on reload; (4) no browser test for Space on an ephemeris mark, or for
  a held Space leaving the page unscrolled.
- PR #116 review, lows: (1) and (2) no test pins the "noon" and "local midnight" wording of the two `start`
  descriptions, so a mistyped tool name in `_start(...)` (mcp_server.py) passes; (3) the second Pages try has no `timeout`
  of its own, so a slow one ends as a job cancellation; (4) no lunar `alt_max=-0.6` case beside the solar one.
- PR #112 review low 7, ruled out: the years the node elements cover end at a moment, not at a local midnight, so
  `pnodeOut` reading the UTC year is right to within the elements' own error.
- PR #59 round 3, gone-target focus, obsolete: the fallback now focuses the opened card's Back or Close button before
  it tries the selected tab, so the details follow at once (`keyActivate` in natal-orrery/src/app/04-tabs-render-events.js).
- PR #44 round 1 (mcp), ruled out: a scan running past year 9999 was said to answer as an internal error. The pinned
  ephemeris files end near 2400, so the scan is refused with a ChartError long before (probed for transits,
  eclipses and year). It would need far-future files installed.
- PR #111 review low 2, ruled out: nothing calls `importText` with `asPartner`, so its partner branch cannot run and
  needs no import hint. If a partner import is ever wired up, add the hint there.
- PR #68 round 1 (natal UI text, taste): the "Sealed commentary" heading
  (natal-orrery/src/app/01-state-and-chart.js:78) could say what sets the section apart: it is
  left out of the AI reading (`.sealedbox` stripped at natal-orrery/src/panels/ai-reading.js:40).
  This is optional wording, and it's Lila's call.

(Folded from this list: PR #15's scan_events dedupe key, docstring touch caveat and the
polar-houses value pin — shipped in the TASK-10 PR; PR #20 round 2's eclipses-CLI wraps —
shipped in PR #21, all four CLIs parse arguments before the ephemeris gate; PR #21 round
3's fmt aliases and the `_sid` 360.0 fix — shipped in PRs #25/#26 (TASK-14), the
natal.py:24 fmt dedupe declined there (roundings differ by design); PR #26 round 1's
norm360 consolidation (with the `% 12` note and fixture-comment reword) and PR #25
round 1's karakamsa explicit set — shipped in PR #27 (TASK-5); PR #27 round 1's seven
code findings (F1–F7) — shipped in PR #28 (TASK-5 follow-up), F4's allowlist decision
recorded in its PR body; the TASK-15 worker round 1 licence-label low and PR #29 round
1's noopener nit — shipped in the TASK-15 scrub PR; PR #35 review's three doc lows (the
ui.js `:804` ref in TASK-18 and here, the ragged wrap, the task-9:29 backlog voice) —
shipped in PR #36; the scrub PR's backlog-voice low — task-6/7 in PR #34, the
cloud-run-label class in task-5/9/10/14 in PR #35 — closed: the 2026-12-18 sweep across
backlog/tasks for the mechanics phrases (structured ask, owner picked, batched, green
stamp, worker dispatch, "the worker also") found no remaining instances; PR #33
round 1's five pages-workflow lows (the deployed-staleness freshness check — the
pages job's own check at base and ci.yml's rebuild-freshness step in the round-1
commit; the push paths scoping — shipped at base, widened to `orrery/**` in round
1; the permissions split; `persist-credentials: false`; the full v4 pin comments)
— shipped in PR #38; PR #38 round 2's five ephe lows (the pin-parity test, the setup.sh
fetch tests with the ast1 verify-before-move contract fix, the README reword, the
orrery-fresh job, the old-uv fall-through) — shipped in PR #39; PR #40 round 1's
findings (the report-wide transits wrap, natal's with_tz/sky_data/birth_sensitivity
wraps, the EPHE_REASON wording, the decorator-pair drops, the import-mode note, the
~-expansion docs, the shared chart fixture — plus two same-class natal sites the
driver's sweep added) — shipped in PR #40; its round-2 body-staleness low was fixed by
refreshing the merged body; PR #41 round 1's five lows (the `ltype or ev.type` fallback,
the rounded-altitude branch + all four degree formats, the note collapse + punctuation-aware
period, the lunar-ltype keep-decision docstring, the `\btotal \d{2}:\d{2}` asserts + the
self-sourced tolerance comment) — shipped in PR #42; PR #15's two natal-printer lows
(the hora_note day/hour test, the table-cell shape), PR #20 round 2's three eclipses
lows (the below-horizon reword, the local-type carry-through, the hybrid and
printer-case pins), PR #21 round 3's ChartError-path tests, PR #22 round 1's three
shipped engine/tests lows (the partial-file-set ephe_ready widening, the ~-expansion,
the _env helper) and PR #24's shared-conftest low — shipped in PRs #40/#41; PR #21
round 3's Lilith(true) yo-yo wording — not confirmed: Lilith(true) has been in
UNTRACKED since the first shared-engine commit (75b752c), so no surface ever printed
its ingresses (movers() filters it); PR #43's three carried lows (the ingresses
station split, the year --fast Moon flood, the sky_data Moshier routing) — shipped
in PR #43, whose round-1 review's four remaining lows are the new Open lines above,
and whose stale Open bullet for the PR #21 round-3 ChartError-path tests (already
cited above as shipped in PRs #40/#41) is dropped here; PR #39 round 1's five
ephe-test/setup lows and PR #40 round 2's five conftest/engine/tests lows (the
scryr-arm verify coverage, the git-fixture shielding, the URL parity, the uv-chain
comment, the stub args; requires_ephe deleted, require_ephe self-checking with bare
callers, the sefstars gate with the smoke-gate fold, the fakes' named-field
construction) — shipped in PR #46, whose round-1 review's three lows are the new
Open lines above, and whose process low (tick the shipped TASK-18 rows) is resolved
by the bookkeeping commit landing with this fold; TASK-15 worker round 1's non-row
keyboard-target low and PR #29 round 1's four orrery lows (the row semantics hint,
the ev.repeat guard with its sweep, the roving tabindex, the static check script)
— shipped in PR #45, whose round-2 review's four new lows (the SVG focus ring,
the hint's missing Space, the kb-hint browse-mode reading, Home/End) plus its two
re-raised round-1 items (runtime bridge test coverage, wheel tab-stop grouping)
ride backlog TASK-19, deferred there with its promotion trigger. PR #49 round 1's two
CI lows (the freshness jobs' `git status --porcelain` check, natal's static check) —
shipped in the TASK-21 natal keyboard PR.)
