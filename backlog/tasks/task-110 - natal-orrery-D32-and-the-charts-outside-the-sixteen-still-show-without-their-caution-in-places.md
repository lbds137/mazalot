---
id: TASK-110
title: >-
  natal-orrery: D32 and the charts outside the sixteen still show without their
  caution in places
status: Done
assignee: []
created_date: '2026-12-29T21:13:41Z'
updated_date: '2026-12-30T18:06:50Z'
labels:
  - natal-orrery
dependencies: []
priority: low
ordinal: 110000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Left from #250. D32 reads plain 'Divisional' on the closed Layer button and pins; Threads, rectify bar and lagna times carry no caution; D32 is counted in the '24 vargas' table with its vargottama star; the mandocca card and the apogee/Black Moon card count outside charts with no caution. The across-all-charts caution in panels/reading.js is written by hand (build it from VARGA_FROM, with role=note, and test it). Chart numbers are still hand-kept in ALL_V, hasDei and vList.
<!-- SECTION:DESCRIPTION:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Shipped in 1.21.11: the caution is on the Layer button, pins, Aspects, Threads, the rectify bar and lagna times, the across-all-charts table, the Mandocca count and the co-occupancy counts, built from VARGA_FROM. D32 earns no vargottama star and is not counted among the vargas. The chart lists now come from LAYERS and the engine.
<!-- SECTION:FINAL_SUMMARY:END -->
