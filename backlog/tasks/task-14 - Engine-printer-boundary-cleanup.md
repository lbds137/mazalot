---
id: TASK-14
title: Engine/printer boundary cleanup
status: Done
assignee: []
created_date: '2026-12-17T17:03:00Z'
updated_date: '2026-12-18T01:06:00Z'
labels:
  - engine
dependencies: []
priority: low
ordinal: 14000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Naming unification (natal_points vs natal_chart body names) and moving derived facts (sid map, karakamsa co-tenants) from the printers into the engine. Behaviour stays byte-identical; the two fmt() roundings differ by design and stay.
<!-- SECTION:DESCRIPTION:END -->

## Implementation notes
<!-- SECTION:NOTES:BEGIN -->
Shipped in PRs #25 (ef50a46: BODIES derives from POINTS with a MOVER_NAME mapping + `_TABLE_ONLY`/`_MOVER_ONLY`, `NatalChart.sid` property, `karakamsa_cotenants()` beside chara_karakas, printer fmt aliases dropped; folded PR #21's fmt-aliases low and the `_sid` 360.0 call-site `% 12` guards with a red-first pin) and #26 (d9836aa7: the exact-360.0 class closed at the four sidereal producers — NatalChart.sid walrus, `_sid` two-line, one-line ifs in year.py/eclipses.py — plus round-1 review lows).

Byte-identity proven: pre-edit CLI baselines (natal 9961 B, transits 4378, year 29757, eclipses 1289) diffed 0-byte against the post-change output on the example chart. Cloud suite green with MAZALOT_EPHE_REQUIRED=1; both PRs automerged on PASS reviews.

Carried from the reviews (to TASK-18 / docs/local/next-pr-lows.md, vehicle TASK-5's engine PR): the four-copy norm360 consolidation + `% 12` guard note + karakamsa fixture comment reword (PR #26 round 1); karakamsa's `"true"` substring filter → explicit set (PR #25 round 1).
<!-- SECTION:NOTES:END -->
