---
id: TASK-58
title: 'natal-orrery: Shashtihayani dasha, count the stars already passed at birth'
status: To Do
assignee: []
created_date: '2026-12-27T07:39:31Z'
labels:
  - natal-orrery
  - accuracy
dependencies: []
priority: medium
ordinal: 58000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The balance at birth leaves out the stars of the group already passed, which the page counts for Ashtottari. 63 of 80 test skies differ, by up to 7.5 years. The rule came with the program it was ported from. Fix: gone = (stars passed + fraction) / stars in the group.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 The balance counts the stars passed, with a hand-worked case in the tests
<!-- AC:END -->
