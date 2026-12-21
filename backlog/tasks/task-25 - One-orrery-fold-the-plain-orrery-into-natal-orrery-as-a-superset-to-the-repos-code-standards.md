---
id: TASK-25
title: >-
  One orrery: fold the plain orrery into natal-orrery as a superset, to the
  repo's code standards
status: To Do
assignee: []
created_date: '2026-12-21T16:27:01Z'
updated_date: '2026-12-21T16:27:40Z'
labels:
  - orrery
  - natal-orrery
dependencies: []
priority: high
ordinal: 25000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Lila 12-21: two orreries is duplication (zonedToUtc needed the same fix twice, TASK-20); wants one page that is a superset of the best of each, with clean code. Measured 12-21 (static, nothing run): natal-orrery has 28 of 28 layers of orrery plus D150, solararc, synastry, composite; 107 of 109 orrery functions by name in natal's 44 source files; unmatched: selBar and inspectSel (orrery ui.js:585,594, selection bar and inspector) and the 'Saturn & the Moon' thread (orrery ui.js:30, id mother). orrery/ also carries the accuracy harness (orrery/check: cmp.js vs ref.json, swe_ref.py) and the Pages deploy (pages.yml copies orrery/orrery.html).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Parity table: every orrery feature (layers, tabs, threads, selection bar, inspector, keyboard bridge, example chart) mapped to its natal counterpart or listed as a gap, with the gap closed or ruled out
- [ ] #2 Engine comparison recorded: orrery/build/src/engine.js vs natal-orrery/src/engine, and the orrery/check harness (cmp.js, true.js, swe_ref.py) run against the engine natal ships, or ported
- [ ] #3 One zonedToUtc and one time-helper module; no function defined in two pages
- [ ] #4 Pages serves the merged page; orrery/ and its CI jobs removed in the same PR as the cutover (Lila's go on the cutover)
- [ ] #5 Code to repo standards: modules under a size budget, no dead code, checks (static, tz, rebuild-identical) green; a tz check keeps its Berlin/Sydney/New York pins
- [ ] #6 Any standalone single-file page is a build output of the merged natal-orrery source (build.mjs, rebuilt byte-identical in CI); no second hand-maintained codebase, no hand-edited built page
<!-- AC:END -->

## Implementation Notes

### Parity table, first pass (static reading, 12-21; nothing run)

Method: orrery source `orrery/build/src/ui.js` read against all 44 files under `natal-orrery/src`. A match by name or text shows the feature exists in natal, not that it behaves the same; behaviour checks stay in the next pass.

| Orrery feature | Natal counterpart | State |
|---|---|---|
| Layers: 28 (Natal, Divisional, Timing) | all 28 present | matched by key; natal adds D150, solararc, synastry, composite |
| Threads: lilith, serpent, mother, stars (ui.js:27) | same four (01-state-and-chart.js:35) | matched; `mother` is relabelled "The Mind & Time" (was "Saturn & the Moon") with the same ids; `lilith` carries more ids (interpolated Lilith, apo_sun) |
| Inspector: overview, house, aspect, ring, point/element cards | `inspector` in panels/inspector-positions-threads-timing.js:88 | matched; natal's ring kinds add alf, const, decan |
| Selection bar: "Back to <tab>" chip and a close chip, back-stack `S.back` (ui.js:585-592, 983-987, 1007) | none: no `selback`, `selclose`, `S.back` anywhere in natal-orrery/src | GAP, user-visible navigation; close in the merge |
| Keyboard bridge (row bridge, real clicks on SVG targets) | natal has its own check (natal-orrery/check/static.js) and kb-hint | not compared yet |
| example-chart.json | natal-orrery has no example chart file | not compared yet |
| Accuracy harness orrery/check (cmp.js vs ref.json, true.js, swe_ref.py) | none | port before orrery/ is removed |
| Engine: orrery/build/src/engine.js (179 lines) | natal-orrery/src/engine/astronomy-engine.js (258 lines) | not compared yet |
| Pages deploy (pages.yml copies orrery/orrery.html) | none | cutover last, needs Lila's go |

Open from this pass: the selection bar, the keyboard bridge comparison, the example chart, the engine comparison and the harness port.

Lammy and Nevae are one contributor; the standalone page is a compiled build of the modular source.
