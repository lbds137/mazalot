---
id: TASK-64
title: >-
  natal-orrery: True Chitra ayanamsa, count the aberration of Spica as the
  planets do
status: Done
assignee: []
created_date: '2026-12-27T13:48:10Z'
updated_date: '2026-12-28T18:51:17Z'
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
- [x] #1 True Chitra is within 5 arcseconds of Swiss Ephemeris in check/sidereal.js, in place of the row that only guards against adding nutation twice
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
The Sun,chitra row now has its own limit of 2 arcseconds. The leftover 0.2 arcseconds against Swiss Ephemeris is likely the bending of light by the Sun (unverified).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
ayTrueChitra adds the Earth's velocity over c to Spica's direction. Sun, chitra row in check/sidereal.js: 21.13" before, 1.25" after (limit 2"). Ayanamsa alone against Swiss, 102 dates 1800 to 2098: worst 0.210".
<!-- SECTION:FINAL_SUMMARY:END -->
