---
id: TASK-75
title: 'engine.py: the planetary hour takes its day ruler from the weekday in UT'
status: To Do
assignee: []
created_date: '2026-12-27T16:45:26Z'
labels:
  - engine
  - accuracy
dependencies: []
priority: high
ordinal: 75000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
`planetary_hour` in engine.py calls `swe.day_of_week(rise)` on the sunrise in UT. Where the Sun rises before 0h UT (Japan, eastern Australia, India in summer) the day ruler is a day early, and the hour ruler is wrong with it. Computed: Wednesday 2021-03-10 noon at 35.7N 139.7E gives Mars and Jupiter; Mercury and Venus are right, and the page gives them. Take the weekday of the sunrise in the zone of the chart. Check the rest of engine.py for the same slip.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Wednesday 2021-03-10 noon at 35.7N 139.7E gives Mercury and Venus
- [ ] #2 A place west of Greenwich, where sunset falls after 0h UT, is tested too
- [ ] #3 Other weekday or date reads of a UT moment in engine.py are checked
<!-- AC:END -->
