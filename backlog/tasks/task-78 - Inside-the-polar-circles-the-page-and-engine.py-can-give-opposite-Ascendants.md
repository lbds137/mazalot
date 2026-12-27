---
id: TASK-78
title: Inside the polar circles the page and engine.py can give opposite Ascendants
status: To Do
assignee: []
created_date: '2026-12-27T16:45:29Z'
updated_date: '2026-12-27T20:07:23Z'
labels:
  - natal-orrery
  - engine
  - accuracy
dependencies: []
priority: medium
ordinal: 78000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Computed: at 70N 20E, 1995-06-10 00:00 UT, the page gives 143.30 degrees and Swiss Ephemeris 323.30. They are 180 degrees apart at 7% of moments at 67 degrees of latitude, 18% at 70 and 37% at 80. It is a choice of convention: the page keeps to the east point, Swiss Ephemeris swaps. The whole-sign houses that stand in near the poles inherit it. Which one to use is the owner's choice; confirm in the code and the Swiss Ephemeris manual what each does, then ask with a recommendation.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 What each tool does is confirmed and written down
- [ ] #2 The owner has chosen, and the page and engine.py agree or say how they differ
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-12-27 EST, measured at 60, 67, 70, 80 and -70 degrees (120 made-up moments each, against the azimuth and altitude of the point): the description has the two the wrong way round. Swiss Ephemeris, and so engine.py, always gives the point on the eastern horizon, the one that rises. The page's formula gives the point on the western horizon, which sets, in 9 of 120 cases at 67 degrees, 23 at 70 and 44 at 80. Below the polar circle both agree every time. In those same cases the Midheaven is below the horizon; both tools keep it there, except that Swiss Ephemeris turns it to the upper side for the Regiomontanus and Campanus houses. So the Ascendant is not a matter of convention, and the page is wrong there; the Midheaven is one. In the page the formula stands four times in chart.js (lines 125, 208, 395, 533).
<!-- SECTION:NOTES:END -->
