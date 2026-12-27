---
id: TASK-86
title: 'natal-orrery: Shadbala year and month lords, check where the day count starts'
status: Done
assignee: []
created_date: '2026-12-27T18:31:28Z'
updated_date: '2026-12-27T20:31:39Z'
labels:
  - natal-orrery
  - accuracy
  - jyotish
dependencies: []
priority: medium
ordinal: 86000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
src/jyotish/shadbala.js:43-44 counts the 360-day and 30-day periods from the Kali epoch; the note states that rule. The review says Surya Siddhanta 1.51-52 counts from creation, 714402296627 days earlier, so both lords always differ and 15 and 30 virupas go to other planets. The review cites Raman from memory. Open a source before any change. If sources differ, it is a choice between traditions: ask the owner in plain words.

From the second accuracy review of 2026-12-27 (read at fa95266, made-up births). Not run again when this card was filed: repeat the check first.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The rule is taken from a source that was opened, and the note names it
- [x] #2 A test takes its expected lords from outside the page's code
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Sources opened: Surya Siddhanta 1.51-52 in Burgess's translation (swaveda.com), and Santhanam's notes to the Shadbala chapter of Brihat Parashara Hora Shastra (archive.org). Both count from the creation, so this was an error and no choice between traditions. The count gives the right weekday on five dates. The test takes its lords from the rule worked outside the page.
<!-- SECTION:NOTES:END -->
