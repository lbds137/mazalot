# Carried lows

Lows from PR review that didn't fit their PR are bundled in backlog TASK-18 (which holds
every open line); new lows land here as they arise and get bundled there. Fold each into
the next same-area PR and tick it in TASK-18 citing that PR. (This file's pre-TASK-18
history is in git.)

## Open

- PR #101 review, one low left ((a) to (c) shipped with TASK-29, (e) and (f) with TASK-23; (d) ruled out: ten planets cannot
  stack a label column past the edge, and `browser/map.spec.mjs` holds it): (g) two charts with the same first 17 characters
  and date look alike in the phone picker (rare).

- PR #92 review low: `pages.yml`'s freshness step runs `git diff --exit-code` on the one dist file, while
  `natal-orrery-fresh` in `ci.yml` also checks `git status --porcelain -- natal-orrery/dist`. Harmless today (CI runs
  on the same commit); align them the next time `pages.yml` is touched.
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
- PR #112 review, lows: (1) from the PR #63 note, still open: a restored `S.view` and extra keys in `threads` are
  taken unchecked (natal-orrery/src/app/01-state-and-chart.js, the `S` object); (2) the settings test plants a bad
  `cring` and `alfSub` but asserts neither (behaviour.spec.mjs); (3) the ephemeris Tab stop falls back to the first
  mark, the one nearest `S.date` would be friendlier; (4) the marks' container is `role="group"`, a `toolbar` role
  would announce the arrow keys, and Up/Down stepping by date may surprise; (5) a merged glyph's `aria-label` leaves
  out `ptLensTip(p)`, which its title has; (6) `EC_CACHE` drops the oldest window, not the least recently used;
  (7) `pnodeOut` reads the UTC year, so a birth within hours of the end of 2050 can be off by one.
- PR #44 round 1 (mcp), ruled out: a scan running past year 9999 was said to answer as an internal error. The pinned
  ephemeris files end near 2400, so the scan is refused with a ChartError long before (probed for transits,
  eclipses and year). It would need far-future files installed.
- PR #111 review low 2, ruled out: nothing calls `importText` with `asPartner`, so its partner branch cannot run and
  needs no import hint. If a partner import is ever wired up, add the hint there.
- PR #59 round 2 (natal bridge): the refocus finds its target by `nth` among matches counted
  before the click, so a render that adds or removes an earlier table holding the same star
  (the `ringCard` star list, the point card's Alfonsine table) can land focus on an
  equivalent row in another table; scope the second lookup to the original row's table
  (natal-orrery/src/app/04-tabs-render-events.js:137).
- PR #59 round 3 (natal bridge): the gone-target fallback focuses the Inspect tab, so the
  inspector pane is still up to 10 Tab stops on; focusing the pane's first heading
  (`tabindex="-1"`) would put the details one Tab away (natal-orrery/src/app/04-tabs-render-events.js:142).
- PR #59 round 3 (natal bridge): Space activates on keydown, where a native button fires on
  keyup (letting the user cancel by moving focus first); the orrery/ bridge does the same
  (natal-orrery/src/app/04-tabs-render-events.js:129).
- PR #60 (natal astrocartography): at 65% black the warm planets' light-theme lines lose
  most of their hue (Sun dark olive, Mars maroon, Jupiter brown), so a busy map is read by
  tracing lines to their labels; a per-planet mix would keep more chroma at AA
  (natal-orrery/src/styles/app.css:7).
- PR #60 (natal astrocartography): label halos use `--panel`, but the sea is 10% blue over
  the panel, so a faint rim shows around labels over sea; halo in the sea colour instead
  (natal-orrery/src/styles/app.css:246).
- PR #60 (natal 3D view): `.c3dwrap` keeps the themed `--line` border around its fixed
  night-sky box, a light beige rim in the light theme; a fixed dark border (e.g. `#23263b`)
  would match the box.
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
