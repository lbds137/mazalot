---
id: TASK-64
title: >-
  natal-orrery: True Chitra ayanamsa, count the aberration of Spica as the planets do
status: To Do
assignee: []
created_date: '2026-12-27T13:48:10Z'
labels:
  - accuracy
dependencies: []
priority: low
ordinal: 64000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
True Chitra is up to 20.7 arcseconds from Swiss Ephemeris (102 dates, 1800 to 2100). Swiss takes Spica's apparent place, with aberration; the page takes it without, while the planets on the page do have it. With aberration taken out of the Swiss value the two agree within 0.2 arcseconds. Found while fixing TASK-56.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 True Chitra is within 5 arcseconds of Swiss Ephemeris in check/sidereal.js, in place of the row that only guards against adding nutation twice
<!-- AC:END -->
