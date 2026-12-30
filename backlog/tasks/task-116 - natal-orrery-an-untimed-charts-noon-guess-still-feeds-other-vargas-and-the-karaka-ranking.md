---
id: TASK-116
title: >-
  natal-orrery: an untimed chart's noon guess still feeds other vargas and the
  karaka ranking
status: Done
assignee: []
created_date: '2026-12-30T03:01:55Z'
updated_date: '2026-12-30T05:10:18Z'
labels: []
dependencies: []
priority: medium
ordinal: 116000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Left out of TASK-115, which covered the Moon in divisional signs on the panels it named. (1) The atmakaraka and chara karakas rank the Moon by its noon degree, page-wide and in synastry AK/DK. (2) Other bodies' fine vargas (the Sun in D60) can change during the birth day. (3) A pair composite Moon within a day of opposition can take the other midpoint. (4) panels/time-lords.js dashaNowHTML and dashaLordCard have no caller in src: delete or wire. Checked and gated by birth time: dashas, ayurdaya, shadbala, release markers, the written readings, more-jyotish.
<!-- SECTION:DESCRIPTION:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Lows from the review of #257: (1) Inspector composite and synastry Moon cards still name one star where Positions names both. (2) The own-chart label says about ±6° while the joint-chart spread uses an unnamed 6.6. (3) Move the composite star-band expression into a helper beside starsNow. (4) Sudarsana with one ring keeps the 'every ring' lead and colour legend. (5) Co-occupancy drops the Moon from D1 too, while its note speaks of divisional signs. (6) No assertion for the open ishta seat, the Neecha-bhanga navamsha text, the Davison spread, the Sudarsana lord unknowns; pin the exact composite ± figure.

Further lows from the second review of #257: (7) with the noon Moon dropped from the ishta seat, the lord fallback reads as if the seat were empty: say so when the Moon may occupy it. (8) Neecha-bhanga keeps status absent when only the unknown navamsha test is left: say not determined. (9) behaviour.spec sets T.S and T.V5 directly without restoring them.

2026-12-30: done in the 1.21.0 PR. Item 4 is obsolete: dashaNowHTML is called from the Vimshottari box in panels/inspector-positions-threads-timing.js, so nothing was deleted. Leftovers (wheel layer, nodes list, two assertions) are on their own card.
<!-- SECTION:NOTES:END -->
