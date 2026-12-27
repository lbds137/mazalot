---
id: TASK-78
title: Inside the polar circles the page and engine.py can give opposite Ascendants
status: Done
assignee: []
created_date: '2026-12-27T16:45:29Z'
updated_date: '2026-12-27T20:16:32Z'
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
- [x] #1 What each tool does is confirmed and written down
- [x] #2 The owner has chosen, and the page and engine.py agree or say how they differ
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-12-27 EST, measured at 60, 67, 70, 80 and -70 degrees (120 made-up moments each, against the azimuth and altitude of the point): the description has the two the wrong way round. Swiss Ephemeris, and so engine.py, always gives the point on the eastern horizon, the one that rises. The page's formula gives the point on the western horizon, which sets, in 9 of 120 cases at 67 degrees, 23 at 70 and 44 at 80. Below the polar circle both agree every time. In those same cases the Midheaven is below the horizon; both tools keep it there, except that Swiss Ephemeris turns it to the upper side for the Regiomontanus and Campanus houses. So the Ascendant is not a matter of convention, and the page is wrong there; the Midheaven is one. In the page the formula stands four times in chart.js (lines 125, 208, 395, 533).

2026-12-27 EST, done: one function, ascendant() in chart.js, gives the rising degree to the natal, progressed and composite charts and the transit dates; the page and engine.py now agree. Two things followed from it. The test for day or night (the Sun less than 180 degrees behind the Ascendant) is the wrong way round while the Midheaven is below the horizon, so risen() now decides it for the lots, firdaria, sect, hyleg, dashas, horary and the conception estimate. And housesHold() decides when whole signs stand in: always for Placidus and Koch beyond the polar circle, and for Regiomontanus, Campanus and Topocentric while the Midheaven is below the horizon, where Swiss Ephemeris would turn the Midheaven round. check/houses.js holds 40 polar charts to check/polar.json from Swiss Ephemeris.
<!-- SECTION:NOTES:END -->
