---
id: TASK-74
title: >-
  Birth times before 1970 are an hour or more off where the time zone was merged
  with another country
status: Done
assignee: []
created_date: '2026-12-27T16:45:26Z'
updated_date: '2026-12-27T17:15:06Z'
labels:
  - natal-orrery
  - engine
  - accuracy
dependencies: []
priority: high
ordinal: 74000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The tz database merged many zones that agree since 1970, and the default build drops their older history. The page (`zonedToUtc` in natal-orrery/src/app/time.js, which asks Intl) and engine.py (Python zoneinfo) both get the other country's clock. Computed in Node 24: Europe/Stockholm in July 1943 gives GMT+2, as Berlin; Europe/Oslo in July 1962 gives GMT+1; Atlantic/Reykjavik in January 1950 gives GMT+0. The true values are said to be +1, +2 and -1; that is from memory, so confirm them in the `backzone` file of the tz project first. An hour is about 15 degrees of Ascendant. Look first at whether the lost history fits as a small table built from `backzone` for the merged zones, for the page and engine.py alike. A warning with a manual offset is the fallback: a warning alone leaves the chart wrong. The page has a size limit (TASK-72).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The true offsets are confirmed in backzone, with the tz release named
- [x] #2 Made-up births in Stockholm 1943, Oslo 1962, Reykjavik 1950 and Amsterdam 1930 get the backzone offset in the page and in engine.py, or the reader is warned and can set the offset
- [x] #3 The expected values in the tests come from backzone, not from the code under test
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Confirmed in backzone of tz 2026f (zic-compiled, read with zdump): Stockholm July 1943 +1, Oslo July 1962 +2, Reykjavik January 1950 -1, Amsterdam June 1930 +1:19:32 (noon is 10:40:28Z). 95 histories, 110 names with aliases, in natal-orrery/src/data/old-zones.json, read by the page and engine.py; written by build-old-zones.py. Follows the tz project's PACKRATLIST=zone.tab choice, so names it dropped as doubtful (Rainy River, Harbin and others) stay merged. In engine.py a chart file's moment is UT, so the zone changes only the local times, weekday and dates given on the command line.
<!-- SECTION:NOTES:END -->
