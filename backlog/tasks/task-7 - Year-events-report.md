---
id: TASK-7
title: Year-events report
status: Done
assignee: []
created_date: '2026-12-17T17:03:00Z'
updated_date: '2026-12-17T22:05:00Z'
labels:
  - reports
dependencies:
  - TASK-6
priority: medium
ordinal: 7000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
A year-at-a-glance events report (transits, ingresses, eclipses) built on the eclipses work. Becomes an MCP tool alongside it.
<!-- SECTION:DESCRIPTION:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
DONE: PR #21 merged 2026-12-17 (rebase merge 9b40fd8; the repo's automerge closed it on review round 3's PASS). Three rounds, each round's BLOCK findings fixed in one batch, the suite green on every pushed tree.

Shipped: `E.ingresses(jd0, moving, days)` — typed Ingress rows, fixed 1-day sidereal walk (INGRESS_WALK_STEP, measured 15.22 deg/day Moon peak vs 30° signs), bisect on the signed diff across the 0/360 wrap, loud ChartError on non-adjacent jumps, `retro` derived from the walked crossing direction (not the bisected speed — float noise beside stations; mutation-pinned by test_retro_derived_from_direction_not_speed). `year.py` + the `year` wrapper symlink: Transits / Ingresses / Eclipses sections, headers print the covered range in the chart's local time (UT dates misled eastern zones), every CLI argument parsed before the ephemeris gate in all four tools. `fmt` lives once in engine (E.fmt); NODE_NAME shared by movers, the station exclusion and year's node wording. Real-sky anchors pinned: Makar Sankranti and Mesha wrap 2027, Saturn's full retro loop, Jupiter's retro re-entry, Moon fast-walk 160 ingresses/year.

Round 1 (BLOCK: 1 medium + 5 lows) → fa4bc4c: pre-gate argument validation, direction-derived retro, honest near-station step limit, node "enters" wording, five tests. Round 2 (BLOCK: 1 medium + 6 lows) → da616fe: local-date headers, fmt dedupe, live MAZALOT_EPHE_REQUIRED guard, fractional-window truncation documented, step rationale kept once, NODE_NAME. Round 3 (PASS) carried six lows to TASK-18 (station-split in ingresses, the wrap float edge, --fast's Moon flood, Lilith(true) wording noise, fmt aliases, ChartError-path tests) plus a fourth fmt copy in natal.py the round-2 finding missed.

The MCP tool this description promised is TASK-5 (local) / TASK-17 (hosted).
<!-- SECTION:NOTES:END -->
