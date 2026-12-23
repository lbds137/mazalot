---
id: TASK-35
title: 'Natal orrery: name both lunar mansion rings on the wheel (GitHub issue 130)'
status: In Progress
assignee: []
created_date: '2026-12-23T03:15:55Z'
updated_date: '2026-12-23T03:51:44Z'
labels: []
dependencies: []
priority: high
ordinal: 35000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Nevae's request, GitHub issue #130, with a mockup there. The nakshatra ring (27) shows no names and the Agrippa mansion ring (28) shows only numbers. Her sample chart is not to be copied into a fixture.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Each nakshatra slice shows its Devanagari name, Sanskrit name and English meaning
- [x] #2 Each mansion slice shows its Arabic name, its number with Agrippa's Latin name, and an English meaning
- [x] #3 The separate manazil ring is gone from the wheel; the World table stays, and a browser that had the ring on gets the named ring in the same frame
- [x] #4 Hover and focus still link the 27 and the 28, with Abhijit left without a slice
- [x] #5 A saved toggle sets the 28 ring to tropical (default, as before) or sidereal boundaries; the ring, its cards, the Moon's mansion and the World table all follow it
- [x] #6 Label contrast is at least 4.5:1 in both themes; on a phone the rings show readable numbers at Fit and the names when zoomed in
- [ ] #7 Lila has seen before and after pictures, phone included, before it goes live
<!-- AC:END -->
