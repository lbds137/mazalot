---
id: TASK-4
title: Engine domain error type
status: In Progress
assignee: []
created_date: '2026-12-17T17:03:00Z'
updated_date: '2026-12-17T18:06:34Z'
labels:
  - engine
  - mcp
dependencies: []
priority: medium
ordinal: 4000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Give engine calculations a domain error type so callers can distinguish bad chart data from infrastructure failures instead of catching pyswisseph internals. Prerequisite for the MCP server.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 engine.py defines ChartError(ValueError); everything the construction seam raises (chart_from_args/load_chart/with_tz) is a ChartError, so existing except-ValueError callers keep working
- [ ] #2 every swisseph call in the engine's public calculations (position, natal_points, natal_chart, hora, sky_data, birth_sensitivity) wraps swe.Error into a ChartError naming the failing call, via one shared helper
- [ ] #3 a polar chart (lat 80, Placidus, made-up data) produces a user-facing ChartError instead of a raw swisseph.Error traceback (the TASK-16 probe case)
- [ ] #4 printers need no change: transits.py/natal.py already catch ValueError at their entry
- [ ] #5 tests pin the wrapping per call site class (houses, calc/rise_trans, fixstar) with made-up data only
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
The TASK-16 probe grounds it: swe.houses(80, b'P') raises swisseph.Error, not a ValueError. Wrapping is chosen over seam pre-rejection (compute-time error with a clear message is sufficient; pre-rejection would need the polar-circle threshold per house system and can drift from Swiss Ephemeris's own rules). TASK-16 closes citing this PR or keeps the E/W-T-suggestion refinement.
<!-- SECTION:NOTES:END -->
