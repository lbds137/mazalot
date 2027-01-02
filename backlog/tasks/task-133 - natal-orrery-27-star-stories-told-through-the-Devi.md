---
id: TASK-133
title: 'natal-orrery: 27 star stories told through the Devi'
status: In Progress
assignee: []
created_date: '2027-01-02T02:17:27Z'
labels:
  - natal-orrery
dependencies: []
priority: high
type: feature
ordinal: 129250
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
One short story for each of the 27 stars (nakshatras), told through the Devi, in our own words (never copied from a modern translation). Made-up charts only.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 All 27 stars have a short story told through the Devi, in our own words
- [ ] #2 Cleanly presented in dark and light themes at phone and desktop widths with made-up charts only
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Source: GitHub issue #286 (Lammy), approved by Lila via Pixelbook 2027-01-01. Build order: right after TASK-129 (108 Karma Vipaka stories) and before TASK-124.
Lila's content ruling (2027-01-01): "Its own story, labelled" — use the star's own traditional story where there is a genuine classical source (retold in our own words through the Devi), and mark anything else plainly as "Our own telling". Keep PR DRAFT with dark/light desktop+phone screenshots until Lila reviews.
Implemented on `task-133-devi-star-stories` (12 traditional stories, 15 original tellings in `src/data/star-stories.js`, panel `src/jyotish/star-stories.js`, compact closed disclosure in the wheel nakshatra card).
<!-- SECTION:NOTES:END -->
