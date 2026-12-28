---
id: TASK-95
title: 'natal-orrery: each Vedic and Western periods row opens its own panel'
status: Done
assignee: []
created_date: '2026-12-28T01:28:54Z'
updated_date: '2026-12-28T11:35:07Z'
labels: []
dependencies: []
priority: medium
ordinal: 95000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
In the four places the Vedic periods rows (Vimshottari, Yogini, Chara) still open one shared pane, and so do the Western periods rows. The approved mockups give each its own panel. SPLIT in natal-orrery/src/app/places.js does this for Moon & hours and Synastry; Kalachakra should be checked too.
<!-- SECTION:DESCRIPTION:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-12-28: each Vedic periods row (Vimshottari, Yogini, Chara) and each Western periods row (Annual profections, Zodiacal Releasing, Firdaria, Hyleg) now opens its own panel in the four places; the old tabs keep the whole panel. A tool that would be empty alone says why (below Advanced Vedic; no birth time). Kalachakra was checked: it already is its own Jyotish panel. Built from this card and TASK-69; the mockups were not on the build machine.
<!-- SECTION:NOTES:END -->
