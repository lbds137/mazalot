---
id: TASK-130
title: >-
  natal-orrery: Pillars together, year pillars for two or more people under
  Advanced
status: Done
assignee: []
created_date: '2027-01-01T20:09:54Z'
updated_date: '2027-01-02T15:48:00Z'
labels:
  - natal-orrery
dependencies:
  - TASK-124
priority: high
type: feature
ordinal: 130000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Lammy build order place 8, under Advanced on the Chinese side: Pillars together, the same year-pillars reading for two or more people. Builds on TASK-124 (the year and your pillars, place 7); pair and group machinery exists for the other systems (TASK-70 Together holds the pair, synastry panels), and BaZi four pillars already render per chart (src/world/bazi.js). Made-up charts only.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Two or more charts give the pair pillars reading under Advanced
- [x] #2 Made-up charts only in fixtures, tests and prompts
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Source: Lammy list item 4b, via Lila via Pixelbook 2027-01-01.

Implemented 2027-01-02 (draft PR stacked on PR #291, `task-124-bazi-year`): extended `BZ` (`natal-orrery/src/world/bazi-core.js`) with `compareCharts` and `jointAlliances`, generalized `baziFor(rec)` in `natal-orrery/src/world/bazi.js`, extracted shared helpers in `natal-orrery/src/world/bazi-year.js`, and added Advanced panel `world:bazitogether` ("Pillars together") in `natal-orrery/src/world/bazi-together.js`, listed under Together -> Chinese pillars (Places), World (old tabs), Library, and Find. Reuses the single shared partner/group picker (`#partsel`, `#groupadd`, `[data-groupdel]`) for 2 to 8 charts. Made-up charts only in tests and screenshots; bumped to `v1.33.0` with a `What's new` entry and `CHANGELOG.md` section.
<!-- SECTION:NOTES:END -->
