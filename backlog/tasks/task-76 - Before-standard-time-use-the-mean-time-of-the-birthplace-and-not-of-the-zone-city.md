---
id: TASK-76
title: >-
  Before standard time, use the mean time of the birthplace and not of the zone
  city
status: Done
assignee: []
created_date: '2026-12-27T16:45:27Z'
updated_date: '2026-12-27T18:15:13Z'
labels:
  - natal-orrery
  - engine
  - accuracy
dependencies: []
priority: medium
ordinal: 76000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Before a zone took up standard time, the page uses the mean time of the city the zone is named after. Computed: 41.26N 95.94W, 1870-06-01 noon gives 17:50:36Z, but the mean time of the place gives 18:23:46Z, 33 minutes later. The form accepts years from 1800. Not checked: whether engine.py does the same. Belongs with the merged-zones card, which touches the same functions.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 A birth before standard time uses the longitude of the birthplace, and the page says so
- [x] #2 A test takes its expected value from the longitude (4 minutes a degree)
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-12-27 EST: shipped. The zone data now also holds when each zone gave up local mean time (mean in old-zones.json, 528 names); the page and the weekday in engine.py go by the longitude until then. A later mean time of a capital that was legal in the whole country (France 1891, Portugal 1884, Peru, Nigeria) stays. engine.py takes the birth in UT, so only its weekday was affected; the times in the command-line reports keep the mean time of the zone city, as docs/command-line.md says. Beyond the card: a public export of such a birth is rounded to the minute, and the 3D views leave UT and sidereal time out in public mode.
<!-- SECTION:NOTES:END -->
