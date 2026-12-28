---
id: TASK-68
title: 'natal-orrery layout step 4: the four places'
status: Done
assignee: []
created_date: '2026-12-27T14:13:17Z'
updated_date: '2026-12-28T11:22:00Z'
labels: []
dependencies: []
priority: high
ordinal: 68000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
A step of the approved four-place layout (Chart, Timing, Together, Library). Nothing is removed. Where a thing belongs: natal-orrery/WHERE-THINGS-GO.md. Turn the tab list into places with lists, tradition as a heading (Your layer has its own beside Western, Vedic and World), one Showing button for the systems, and a bottom bar on phones. Ships beside the old tabs for one release. The wheel stays as it is on a change of place, except in Together, where it shows both people. After step 2. The Library then gets the two buttons of the mockup that TASK-66 left out: Start here, and About and credits.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Every tool of the old tabs is reached from a place, checked by a test
- [x] #2 The old tabs can still be chosen for one release
- [x] #3 Under about 1000 px wide the list folds into a button above the panel
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-12-27 EST: the approved design, written out so that this card is enough by itself.

Decided by the owner: the names are Chart, Timing, Together, Library. The wheel follows a change of place only into Together. Your layer is a fourth tradition inside the places, and Threads stay in Basics. A tradition is a heading, never a place.

Screen on a computer: a top bar with the chart picker, the four places as tabs, Find and the menu. Under it three columns: the wheel, the list of the place, the panel. The wheel stays beside every panel and the Library. The list scrolls by itself when it is taller than the screen. Under about 1000 px wide the list folds into a button above the panel (not drawn or tested in the design).

Screen on a phone: a top line (chart, Find as a button, menu), the page, and a bar at the foot with the four places. On Chart the wheel is open. In the other places it folds to one line that says what it is set to ("Wheel: Transits, Dec 27, 2026, show"), and the answer comes first: Timing opens on what is running now. Controls are at least 44 px high.

The list, from the top: the Showing button (Simple or Advanced, and the four systems with Off, Simple, Advanced), the row of pins and recent tools, then the headings with their rows. A heading with six rows or fewer starts open, a longer one starts folded, and the page remembers. The small labels inside a tradition never fold. A Vedic row under a shared heading carries the word Vedic. Rows of a system that is off go away, and so does a heading left empty. Each list ends with a count of what is not shown and a button Show them. The open row is marked by a bar and an arrow, not by colour alone.

The panel: its path (Timing, Now), the name, the star, the plain line.

Rows by place:
- Chart, Basics: Overview (Summary, with step 1 of Start here and a line on what is running now), Inspector, Positions, Aspects, Reading, AI reading, Threads.
- Chart, Western. Strength and condition: Dignities, Condition. Points and patterns: Vertex and East Point, Lots, Midpoints and trees, 90 degree dial, Harmonics, Chiron and asteroids, Before birth. Stars: Star risings, Parans, Alfonsine star hits, birth-day parans and zenith stars, Star catalogue, The 48 constellations. Places: Astrocartography.
- Chart, Vedic. Birth day: Panchanga, Conception chart. Strength and patterns: Yogas, Doshas, Shadbala, Ashtakavarga, Sudarsana, Natures and ages, Argala, Arudhas and lagnas. Points: Upagrahas and karakas, Sahams and sphutas, Release markers, Whose you are. Wheels and grids: Sarvatobhadra, Kota, the trident, Wheel of directions, Chakras. Vargas and systems: Two vargas together, Varga co-occupancy, Ayanamsas, Across systems.
- Chart, World. Birth in other calendars: Hebrew, BaZi, Tibetan elements, Maya, Persian, Babylonian. Stars and Moon stations: Manazil, Xiu, Egyptian decans, MUL.APIN.
- Chart, Your layer: Gana counts, Gandanta knots, Ishta-devata seat, Tree of Life, Body chakras, Seven gates.
- Timing: Now. Western periods: Profections, Zodiacal Releasing, Firdaria, Decennials, Through the bounds, Hyleg and kadkhuda. Vedic periods: Vimshottari, Yogini, Chara, Kalachakra, Ayurdaya, All dashas (49). Transits and progressions: Transit dates, Progressed Moon, Tertiary and minor progressions, Primary directions, Graphical ephemeris, Saturn timeline, Transit flags, Eclipse hits. Years and returns: Returns, Varshaphal, Tithi Pravesha, Tripataki year. Moon and hours: Planetary hours, Month of the Moon. Choose or ask: Muhurta, Choosing a moment, Horary, Prashna. Shortcuts to Sarvatobhadra and Kota, which read today's planets.
- Together. The pair: Synastry, Black Moon and nodal angle locks. Vedic matching: Kuta matching, Kuja comparison, Yoni koota. Across all charts: Reading across all charts.
- Library: every tool, plus Start here and About.

Where one panel still holds several of these tools, its rows can open the panel at the right heading, as the Library rows do now (the ids in src/app/tools.js); TASK-69 splits the panels.

Reach: any tool in three presses at most (place, heading if folded, row). Find is two, a pin is one. A returning user gets back the place and the tool they left.

Files: src/app/04-tabs-render-events.js (the tab list), src/app/systems.js (tradition per row, Showing), src/jyotish/jyotish-tab.js (its groups become the labels), src/app/tools.js and src/app/find.js (the rows), src/panels/plain-words.js (pins).

With this step the opening lines of WHERE-THINGS-GO.md ("The page is moving") change too, and the page for contributors gets a public read before it ships. Size: see TASK-72, about 63 KB was left for TASK-68 to TASK-71 (2,000,000 bytes minus 1,937,037, measured at PR #206).

Lila 12-28: Recent moves to the foot of the list (PR #216), so rows do not move under the pointer; pins stay at the top.
<!-- SECTION:NOTES:END -->
