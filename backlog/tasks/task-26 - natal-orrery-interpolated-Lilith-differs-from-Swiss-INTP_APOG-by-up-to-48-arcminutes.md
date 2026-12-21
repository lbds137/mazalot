---
id: TASK-26
title: >-
  natal-orrery: interpolated Lilith differs from Swiss INTP_APOG by up to 48
  arcminutes
status: To Do
assignee: []
created_date: '2026-12-21T20:05:33Z'
labels: []
dependencies: []
priority: medium
ordinal: 26000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Found porting the accuracy harness (TASK-25): natal-orrery/check/cmp.js compares the engine's interpLilith against ref.json's Swiss Ephemeris INTP_APOG over 754 neutral dates and measures max 47.82' (mean 11.57'), against 0.32' for mean Lilith and 11.34' for osculating. Unknown whether natal's interpApsis (src/chart/chart.js, interpolated across apogee passages) is a different but valid definition or a defect. First step: reproduce Swiss's INTP_APOG definition (swe_ref.py), then decide to match it, label it as a different method, or leave it. Not gated in cmp.js until decided.
<!-- SECTION:DESCRIPTION:END -->
