---
id: TASK-63
title: 'natal-orrery: small gaps found in the accuracy review'
status: To Do
assignee: []
created_date: '2026-12-27T07:39:34Z'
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
- [ ] #1 Each line is fixed, or the page says what it leaves out
<!-- AC:END -->
