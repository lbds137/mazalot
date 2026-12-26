---
id: TASK-25
title: >-
  One orrery: fold the plain orrery into natal-orrery as a superset, to the
  repo's code standards
status: Done
assignee: []
created_date: '2026-12-21T16:27:01Z'
updated_date: '2026-12-26T21:11:31Z'
labels:
  - orrery
  - natal-orrery
dependencies: []
priority: high
ordinal: 25000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Lila 12-21: two orreries is duplication (zonedToUtc needed the same fix twice, TASK-20); wants one page that is a superset of the best of each, with clean code. Measured 12-21 (static, nothing run): natal-orrery has 28 of 28 layers of orrery plus D150, solararc, synastry, composite; 107 of 109 orrery functions by name in natal's 44 source files; unmatched by name: selBar and inspectSel (orrery ui.js:585,594) and the 'Saturn & the Moon' thread (orrery ui.js:30, id mother). On reading, only the selection bar was a real gap (ported, see the notes); inspectSel is folded into natal's inspector and `mother` is relabelled "The Mind & Time". orrery/ also carries the accuracy harness (orrery/check: cmp.js vs ref.json, true.js, swe_ref.py, swe_moon_osc.py, static.js, tz.js) and the Pages deploy (pages.yml copies orrery/orrery.html).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Parity table: every orrery feature (layers, tabs, threads, selection bar, inspector, keyboard bridge, example chart) mapped to its natal counterpart or listed as a gap, with the gap closed or ruled out
- [x] #2 Engine comparison recorded: orrery/build/src/engine.js vs natal-orrery/src/engine, and the whole orrery/check harness (cmp.js, ref.json, true.js, swe_ref.py, swe_moon_osc.py, static.js, tz.js) run against the engine natal ships, or ported
- [x] #3 One zonedToUtc and one time-helper module; no function defined in two pages
- [x] #4 Pages serves the merged page; orrery/ and its CI jobs removed in the same PR as the cutover (Lila's go on the cutover)
- [x] #5 Code to repo standards: modules under a size budget, no dead code, checks (static, tz, rebuild-identical) green; a tz check keeps its Berlin/Sydney/New York pins
- [x] #6 Any standalone single-file page is a build output of the merged natal-orrery source (build.mjs, rebuilt byte-identical in CI); no second hand-maintained codebase, no hand-edited built page
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
### Parity table, first pass (static reading, 12-21; nothing run)

Method: orrery source `orrery/build/src/ui.js` read against all 44 files under `natal-orrery/src`. A match by name or text shows the feature exists in natal, not that it behaves the same; behaviour checks stay in the next pass.

| Orrery feature | Natal counterpart | State |
|---|---|---|
| Layers: 28 (Natal, Divisional, Timing) | all 28 present | matched by key; natal adds D150, solararc, synastry, composite |
| Threads: lilith, serpent, mother, stars (ui.js:27, the `THREADS = {` line) | same four (01-state-and-chart.js:35, the same line) | matched; `mother` is relabelled "The Mind & Time" (was "Saturn & the Moon") with the same ids; `lilith` carries more ids (interpolated Lilith, apo_sun) |
| Inspector: overview, house, aspect, ring, point/element cards | `inspector` in panels/inspector-positions-threads-timing.js:88 | matched; natal's ring kinds add alf, const, decan |
| Selection bar: "Back to <tab>" chip and a close chip, back-stack `S.back` (ui.js:585-592, 983-987, 1007) | none before the port: no `selback`, `selclose`, `S.back` anywhere in natal-orrery/src | CLOSED: ported (`selBar` and `inspectSel` in panels/inspector-positions-threads-timing.js, click routing and back-stack in src/app/04, `BACKY` scroll restore in src/app/05, `.selbar` in app.css, five static pins in natal-orrery/check/static.js (j); the keyboard bridge now falls back to the card's Back, then Close, button). Not run in a browser |
| Keyboard bridge (row bridge, real clicks on SVG targets) | natal has its own check (natal-orrery/check/static.js) and kb-hint | CLOSED, nothing to port (read side by side, orrery/build/src/ui.js:993-1020 vs natal-orrery/src/app/04-tabs-render-events.js:131-160): natal's bridge is a superset. It adds the `role="button"` SVG and div targets and the `ring` attribute, the modifier-key guard on Enter and Space (plain guards only the arrows), nth-match refocus where the same star heads several tables, Home and End, and a pane-scoped Close fallback. Plain's one extra is `.click` in its refocus selector, which natal's tag-only selector does not need. Not run in a browser |
| example-chart.json | natal-orrery has no example chart file | CLOSED: natal-orrery/example-chart.json (copied from orrery's, made-up data, label pinned) and a README row; natal's parseChartFile reads its format and version (src/app/01-state-and-chart.js), pinned in check/static.js (k). Not run in a browser |
| Accuracy harness orrery/check (cmp.js vs ref.json, true.js, swe_ref.py, swe_moon_osc.py; static.js and tz.js are page checks) | none | PORTED (cmp.js, true.js, ref.json, swe_ref.py, swe_moon_osc.py and a node loader, natal-orrery/check/engine.js; CI runs cmp.js with limits). Run on both engines over the 754 reference dates: identical numbers, mean Lilith max 0.32', osculating 11.34'. New finding: natal's interpolated Lilith is up to 47.82' from Swiss INTP_APOG (TASK-26). tz.js's pins still carry over to the merged page |
| Engine: orrery/build/src/engine.js (179 lines, the chart engine) | natal-orrery/src/chart/chart.js (the chart engine; natal-orrery/src/engine/astronomy-engine.js is the vendored library, not its counterpart) | CLOSED by reading, with the limit stated: all 25 names plain exports exist in natal's `Chart` API, and after stripping comments and whitespace 16 of plain's 170 lines have no identical line in natal's, each of them an extension or fix on natal's side: the varga branches (natal adds deities and `edge`), `chart()`'s point loop and return (natal adds `sid`, `nak`, `retro`, `galPlane`), the antardasha loop (natal adds `praty`), `planetaryHours` (natal takes `tz` and steps back a day before sunrise), `fmt` (natal rounds in total arcminutes or arcseconds, so a value just under a sign boundary rolls into the next sign; plain's carry stays in the old sign as 30°00′), and the API list (natal exports more). The vendored library is identical: the diff of orrery/build/src/astronomy-engine.html against natal-orrery/src/engine/astronomy-engine.js is the one line holding the script tag. Not run numerically: the accuracy harness port below is what compares numbers |
| Pages deploy (pages.yml copies orrery/orrery.html) | pages.yml builds natal and copies natal-orrery/dist/Natal_Orrery.html | CUT OVER (Lila's go 12-21: "works for me" to the full cutover) |
| orrery/build/build-cities.py (GeoNames regenerator) | natal-orrery/build-cities.py, retargeted at src/data/cities.js | MOVED; the CITIES markers are the same. The first `--dry` only proved the GeoNames fetch (it exited before opening the target, per the PR #92 review); `--dry` now also checks the target exists and holds both markers, run against the real target (ok) and two bad ones (exit 1). `--html` renamed `--target` (old name still works). 25579 cities at min population 22000 today vs 25566 in the committed list: GeoNames drift, list not regenerated |

Time helpers: DONE (PR #89, `natal-orrery/src/app/time.js` with its own `check/tz.js` in CI).
Browser pass: DONE 12-21 on the built page served from localhost, example chart (made-up data), Chrome. Passed: row to Back returns to Positions; row to Close clears the card; Enter on a Positions row lands focus on Back; a click on another tab clears Back; a 3D-orrery pick reads "Back to aspects" and Back returns to Aspects with the 3D view still open; no console errors on load. One defect found and fixed (guard `S.tab !== tab0` so a click on the already-open Inspector tab keeps Back), pinned in `check/static.js`.
Cutover: Lila said go 12-21 ("works for me", after the full cutover was named: Pages serves the natal page; orrery/ and the orrery-fresh job deleted, recoverable from git history). Done in PR #92 (merged 12-21, review PASS on round 2). `orrery-fresh` was not a required check (rulesets "Repo standard" require test 3.10/3.11 only). Deployed page confirmed 12-21: the live Pages index is byte-identical to natal-orrery/dist/Natal_Orrery.html on main (2143722 bytes, cmp clean). The merge itself did not trigger pages.yml (automerge pushes with GITHUB_TOKEN); the deploy was dispatched by hand, run 50903919040. Filed as TASK-28. Follow-ups filed separately: TASK-26 (interp Lilith), TASK-27 (user-facing docs port), TASK-22/23 (natal DOM-less checks, contrast).

2026-12-26 EST: Verified and ticked all 6 ACs against git/code: #1 parity table closed (57196b0, da6a12c); #2 engine comparison & accuracy harness ported (234b573, c0c6fda); #3 single time-helper module & tz check (bb2eee9, da6a12c); #4 Pages cutover & orrery/ removed (857703d, 8facf57); #5 static/tz/rebuild checks green in CI; #6 single page built by natal-orrery/build.mjs.

2026-12-26 EST (AC #5 detail): natal-orrery/check/tz.js:12-35 pins Berlin, Sydney, and New York DST fall-back/spring-forward/seconds (bb2eee9, da6a12c); source is split into focused modules under natal-orrery/src/ with plain orrery/ duplicate code removed (857703d); static, tz, and byte-identical build checks run green in CI natal-orrery-fresh (PRs #89/#92).
<!-- SECTION:NOTES:END -->
