---
id: TASK-78
title: Inside the polar circles the page and engine.py can give opposite Ascendants
status: To Do
assignee: []
created_date: '2026-12-27T16:45:29Z'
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
