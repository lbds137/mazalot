---
id: TASK-89
title: 'natal-orrery: Hebrew date when sunset falls after midnight'
status: Done
assignee: []
created_date: '2026-12-27T18:31:30Z'
updated_date: '2026-12-27T20:31:41Z'
labels:
  - natal-orrery
  - accuracy
dependencies: []
priority: low
ordinal: 89000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
src/world/hebrew.js:31-32. In a high-latitude summer the Sun can set after civil midnight. A birth between midnight and that sunset gets the next Hebrew day a day early. Found by reading, not run. Rare. Compare with the previous sunset as well.

From the second accuracy review of 2026-12-27 (read at fa95266, made-up births). Not run again when this card was filed: repeat the check first.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 A made-up birth between midnight and a later sunset keeps the Hebrew day that began at the sunset before
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Fairbanks, 21 June 2001 at 00:20 keeps 29 Sivan; 01:30 gives 30 Sivan.
<!-- SECTION:NOTES:END -->
