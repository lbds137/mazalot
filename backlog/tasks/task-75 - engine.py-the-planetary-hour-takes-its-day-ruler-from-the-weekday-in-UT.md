---
id: TASK-75
title: 'engine.py: the planetary hour takes its day ruler from the weekday in UT'
status: Done
assignee: []
created_date: '2026-12-27T16:45:26Z'
updated_date: '2026-12-27T17:36:55Z'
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
- [x] #1 Wednesday 2021-03-10 noon at 35.7N 139.7E gives Mercury and Venus
- [x] #2 A place west of Greenwich, where sunset falls after 0h UT, is tested too
- [x] #3 Other weekday or date reads of a UT moment in engine.py are checked
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-12-27 EST: engine.py takes the weekday at the birthplace: on the clock of the chart's zone when that is within 4 hours of the Sun's time at the longitude, else by local mean time, because `tz` is only the zone of the reports and is UTC by default. The calendar weekday in `natal` had the same slip and uses the same rule; the report names it only when it differs from the planetary day. The stub of swe.day_of_week in the unit tests is gone. Other date reads print UT dates and say so, or go through the zone. Expected hour rulers in the new tests come from the page's planetaryHours.
<!-- SECTION:NOTES:END -->
