---
id: TASK-6
title: Eclipses report
status: Done
assignee: []
created_date: '2026-12-17T17:03:00Z'
updated_date: '2026-12-17T21:49:00Z'
labels:
  - reports
dependencies: []
priority: medium
ordinal: 6000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Solar and lunar eclipse search and reporting over the engine. Feeds the year-events report and later becomes an MCP tool.
<!-- SECTION:DESCRIPTION:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
DONE: shipped in PR #20 (1ba1feb + 60a33f5), merged by the automerge job on round-2 PASS after a round-1 BLOCK.

`E.eclipses(jd0, days, geo=None)` walks the window at 1-day steps (same-kind eclipses are ≥1 lunation apart) over swe's global searches, then re-searches each event locally (`*_when_loc`) and matches by time to decide visibility — SE's own VISIBLE bit is stricter than above-horizon-at-max, so it is not trusted. Typed rows: `Eclipse` (jd, kind, type, luminary longitudes, partial/totality/penumbral spans, `EclipseLocal` or None) and `EclipseLocal` (begin/max/end, central contacts, magnitude, obscuration, altitude at max, rise/set). SE hands back 0.0 for contacts a place cannot see; the printer carries from/until arms so a sunset mid-totality degrades one line instead of killing the report (revjul(0.0) is year −4712 — that crash was round 1's medium). `ayanamsa()` became a public helper alongside. `eclipses.py` prints the report (--chart/--tz/--date/--days); `--date` reads as chart-local midnight; `eclipses` rides the `transits` wrapper by basename like `natal`.

Grounded from live probes before any code (tret/attr layouts, search inclusivity, the visibility criterion, the ~1.1h local-vs-global max skew). Round 1 review: BLOCK, 8 findings, all fixed in 60a33f5 — one of them a naive --date parse that would have read the system tz instead of the chart's. Tests: five 2027 real-sky events at 2h tolerance, London's partial view of the Aug 2 total, a moonset-mid-eclipse case, the 2028 total-lunar phase bracket, plus the pure printer tests (no ephemeris) pinning every zero-contact shape. The suite was green on both pushed trees.

Round 2 review: PASS, 5 lows, none blocking; all carried — CLI tracebacks, the below-horizon max wording, the hybrid local-type label and the test-coverage list to TASK-18 (lows file too), the unbounded `*_when_loc` forward search per unobservable event to TASK-5 (matters for the MCP seam). Feeds TASK-7 (year-events report) through `engine.eclipses()`; becomes an MCP tool with TASK-5.
<!-- SECTION:NOTES:END -->
