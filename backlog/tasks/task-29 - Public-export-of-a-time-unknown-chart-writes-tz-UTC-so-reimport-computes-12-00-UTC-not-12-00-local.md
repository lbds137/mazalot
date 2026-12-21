---
id: TASK-29
title: >-
  Public export of a time-unknown chart writes tz UTC, so reimport computes
  12:00 UTC not 12:00 local
status: To Do
assignee: []
created_date: '2026-12-21T22:14:15Z'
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
