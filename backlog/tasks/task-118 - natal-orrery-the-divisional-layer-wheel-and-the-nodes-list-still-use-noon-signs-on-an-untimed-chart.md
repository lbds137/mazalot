---
id: TASK-118
title: >-
  natal-orrery: the divisional layer wheel and the nodes list still use noon
  signs on an untimed chart
status: To Do
assignee: []
created_date: '2026-12-30T05:10:18Z'
updated_date: '2026-12-30T05:33:52Z'
labels:
  - natal-orrery
dependencies: []
priority: medium
ordinal: 118000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Left from TASK-116. (1) The divisional chart drawn as a wheel layer places the Moon, and any other body whose divisional sign changed during the birth day, at its noon sign. (2) The nodes movement list in app/node-choice.js compares noon signs. (3) Assertions still missing from the #257 review lows: the Davison spread, and the exact composite plus-or-minus figure.
<!-- SECTION:DESCRIPTION:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
PR #259 review: still no assertion for nodeNowLine's untimed sentence, astOpen on the asteroid card and table (needs the asteroid file), the Mandocca count, dashaLordCard's unknown cells and the composite note about opposite Moons. daySky keeps the full E.chart: the fast option swaps the interpolated Lilith and perigee for the mean ones.
<!-- SECTION:NOTES:END -->
