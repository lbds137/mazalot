---
id: TASK-9
title: Aspects missed when station and crossing share one step
status: Done
assignee: []
created_date: '2026-12-17T17:03:00Z'
updated_date: '2026-12-17T21:05:00Z'
labels:
  - engine
  - tests
dependencies: []
priority: medium
ordinal: 9000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The transit scanner can miss an aspect when a station and an exact crossing land inside the same 0.25-day step. Write the reproducing test, then decide whether to fix the sampling or document the limit.
<!-- SECTION:DESCRIPTION:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Repro first, both red on the old endpoint-only scan: (1) tangency — a parabola whose vertex touches the aspect angle exactly at the station reported no exact at all (and the naive split double-reported it); (2) double crossing — an offset parabola crossing the angle twice inside one step with both endpoints on the same side reported nothing. Fix shape (scan_events): when a speed sign change marks a station, bisect the station time and split the step's windows there; the station is the extremum of distance-to-target (d(dist)/dt = speed), so each half-window is monotone and the existing sign-flip crossing test works per half; the tangency shows up as a boundary zero in both halves instead of needing tangency-specific code.

Dedupe: a per-body `last_hit` map (BISECT_TIME_EPS = 1e-6 d) carries across steps so the shared boundary of the half-windows (touch at the station, or an exact zero landing on a step endpoint) can't double-report. Named epsilon because the first guess (1e-9) was wrong: bisection's 40 iterations stall a few 1e-7 short at Julian-day magnitudes — measured 1.452e-7 d root separation in the tangency repro — and the red test caught the bad threshold before any push.

The PR also folded TASK-18's two carried engine lows, upgraded after the owner picked "reason in the cell" in the structured ask: hora's non-circumpolar ChartErrors now ride to the printers as `hora_note` (report survives, reason shown once per chart and per shifted row) instead of aborting; `CircumpolarError(ChartError)` stays the only subclass downlabeled to None rulers; the implausible-result guard reclassified to plain ChartError (library failure, not a circumpolar answer). Seam is `_rulers(chart, ut) -> (day, hour, note)`. The polar-seam limit display floors to 3 decimals so the shown limit never reads above the rejected latitude (new controlled-obliquity pin).

DONE: merged as PR #15 (rebase, main at a8c062f) after two review rounds (BLOCK/PASS). Round 1 (7 findings) drove the per-body dedupe, the named epsilon with the measured-stall comment, a direct `_rulers` seam pin, and indent alignment. Round 2 PASS carried five lows into docs/local/next-pr-lows.md: dedupe key should be the (natal, aspect, sign) triple, a natal-printer test for the hora_note branches, the raw error text out of the table cell, a float-exact-touch caveat in the docstring, and the polar-houses value pin. The cloud suite was green on the exact pushed tree; CI test (3.10/3.11), automerge, GitGuardian and post-merge green on the merge. The two TASK-18 engine lines ticked citing PR #15 (commit 5906d96).
<!-- SECTION:NOTES:END -->
