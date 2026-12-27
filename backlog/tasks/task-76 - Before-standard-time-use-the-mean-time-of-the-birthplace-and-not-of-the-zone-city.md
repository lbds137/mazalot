---
id: TASK-76
title: >-
  Before standard time, use the mean time of the birthplace and not of the zone
  city
status: To Do
assignee: []
created_date: '2026-12-27T16:45:27Z'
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
- [ ] #1 A birth before standard time uses the longitude of the birthplace, and the page says so
- [ ] #2 A test takes its expected value from the longitude (4 minutes a degree)
<!-- AC:END -->
