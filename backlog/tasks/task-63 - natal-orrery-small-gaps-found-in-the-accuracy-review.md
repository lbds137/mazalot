---
id: TASK-63
title: 'natal-orrery: small gaps found in the accuracy review'
status: Done
assignee: []
created_date: '2026-12-27T07:39:34Z'
updated_date: '2026-12-27T13:48:10Z'
labels:
  - natal-orrery
  - accuracy
dependencies: []
priority: low
ordinal: 63000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
- The synastry table stops at 45 aspects without saying so (cross.slice(0, 45) in alfonsine.js); all three invented pairs reached the limit.
- The aspect table leaves out the South Node, and the aspect between Ascendant and Midheaven, without saying so.
- The dasha chapters of Parashara are credited to the translation by Santhanam; the volume read names Kapoor.
- Decennials: Firmicus gives the rule in book II, the page names book VI.
- Firdaria shows one date as July 16 in its heading and July 15 in its table.
- Vimshottari mixes two date styles.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Each line is fixed, or the page says what it leaves out
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Synastry shows every aspect (45, then a fold). The natal aspect table says that it leaves out the South Node and the Ascendant-Midheaven angle. Kalachakra names the translation it was compared with (Kapoor). Decennials cite Mathesis II for the rule. The two date items had one cause: iso() prints the UTC day and fdate() the place's own day, so the headings, tooltips and the period tree now use fdate(). The Hamburg points and three other review findings of #181 are fixed in the same change.
<!-- SECTION:NOTES:END -->
