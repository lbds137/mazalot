---
id: TASK-69
title: 'natal-orrery layout step 5: one tool per row'
status: Done
assignee: []
created_date: '2026-12-27T14:13:18Z'
updated_date: '2026-12-28T01:28:54Z'
labels: []
dependencies: []
priority: medium
ordinal: 69000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
A step of the approved four-place layout (Chart, Timing, Together, Library). Nothing is removed. Where a thing belongs: natal-orrery/WHERE-THINGS-GO.md. Split Moon & hours and Synastry into their tools, and make the side-by-side table the way to choose a dasha (src/jyotish/dashas.js, src/jyotish/muhurta.js, src/panels/moon-calendar.js, src/jyotish/kuta.js). After step 4.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Each tool of Moon & hours and Synastry has its own row
- [x] #2 The table of all dashas opens a dasha and leads back
- [x] #3 The Vimshottari table opens as the approved design says, or Lila rules it stays as it is
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-12-27 EST: the approved design for this step. All dashas is one row under Vedic periods. It opens the side-by-side table as the way to choose, in five sections (conditional star dashas, sign dashas, planet dashas, rare dashas, one year at a time) with a filter by name and buttons that jump to a section. A press on a name opens that dasha in the same panel, with a way back. Vimshottari, Yogini, Chara and Kalachakra keep their own rows. Long tables (the Alfonsine stars, Manazil, the Vimshottari tree) open on what concerns this chart, with a filter, Show all, and a line "On this page". The Progressed Moon, shown twice now, becomes one panel in Timing. The target for Shoola dasha is three presses: Timing, All dashas, Shoola.

Shipped: Moon & hours and Synastry tools have their own rows; All dashas is the chooser (Shoola from a fresh load: three presses on desktop, four on a phone, where the list is behind a button); the Progressed Moon is one panel; Alfonsine stars and constellations and the two manazil tables open on this chart's rows with a filter and Show all. The Vimshottari box was left as it is: it shows only the current branch (tables of 9 to 25 rows), though the pane also holds Yogini and Chara. Whether the design wants more there is open with Lila.

Vimshottari (Deck read the mockups): no full tree there; the panel now has a folded Show all periods under the current branch, and no filter.
<!-- SECTION:NOTES:END -->
