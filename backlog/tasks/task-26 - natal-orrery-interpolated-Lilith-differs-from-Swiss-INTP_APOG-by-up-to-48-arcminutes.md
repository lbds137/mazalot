---
id: TASK-26
title: >-
  natal-orrery: interpolated Lilith differs from Swiss INTP_APOG by up to 48
  arcminutes
status: Done
assignee: []
created_date: '2026-12-21T20:05:33Z'
updated_date: '2026-12-22T02:09:16Z'
labels: []
dependencies: []
priority: medium
ordinal: 26000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Found porting the accuracy harness (TASK-25): natal-orrery/check/cmp.js compares the engine's interpLilith against ref.json's Swiss Ephemeris INTP_APOG over 754 neutral dates and measures max 47.82' (mean 11.57'), against 0.32' for mean Lilith and 11.34' for osculating. Unknown whether natal's interpApsis (src/chart/chart.js, interpolated across apogee passages) is a different but valid definition or a defect. First step: reproduce Swiss's INTP_APOG definition (swe_ref.py), then decide to match it, label it as a different method, or leave it. Not gated in cmp.js until decided.
<!-- SECTION:DESCRIPTION:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Decision: match Swiss. The old code interpolated linearly between apsis passages a month apart. interpApsis now holds the Sun, node and mean apsis, slides the Moon to the distance extremum and takes its longitude (Meeus table 47.A series). Against check/ref.json: apogee max 1.86' (was 47.82'), perigee 4.96' (was 509'). Dense check, 12,000 dates 1800-2100: 2.33' and 6.31'. Both gated in cmp.js at 2.5' and 6.5'.
<!-- SECTION:NOTES:END -->
