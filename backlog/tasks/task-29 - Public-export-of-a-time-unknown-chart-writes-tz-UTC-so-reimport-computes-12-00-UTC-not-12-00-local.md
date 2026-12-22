---
id: TASK-29
title: >-
  Public export of a time-unknown chart writes tz UTC, so reimport computes
  12:00 UTC not 12:00 local
status: Done
assignee: []
created_date: '2026-12-21T22:14:15Z'
updated_date: '2026-12-22T02:01:01Z'
labels:
  - natal-orrery
dependencies: []
priority: medium
ordinal: 29000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
chartToFile (natal-orrery/src/app/01-state-and-chart.js, around lines 247 to 256): in public mode a chart with time null keeps its local date and a null time but still writes birth.tz as 'UTC'. Reimporting that file uses 12:00 UTC instead of the 12:00 local the chart was drawn with, which can move the Moon by several degrees and change the date at far longitudes. Found by the claude-review of PR #96. Fix: for a time-unknown chart keep the original tz, or round-trip the 12:00 local moment explicitly; add a case to the check tier (TASK-22 area) that exports public, reimports and compares positions.
<!-- SECTION:DESCRIPTION:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Public export keeps the zone when there is no birth time (01-state-and-chart.js chartToFile); a known time is still written in UTC, now with seconds when the old offset has them. Pinned by browser/behaviour.spec.mjs, which exports, reimports and compares the positions table in two zones. Files exported before the fix cannot be repaired by the page.
<!-- SECTION:NOTES:END -->
