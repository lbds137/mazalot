---
id: TASK-58
title: 'natal-orrery: Shashtihayani dasha, count the stars already passed at birth'
status: Done
assignee: []
created_date: '2026-12-27T07:39:31Z'
updated_date: '2026-12-27T13:48:10Z'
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
- [x] #1 The balance counts the stars passed, with a hand-worked case in the tests
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
starStart (src/jyotish/dasha-core.js) counts the stars passed over the stars in the group. Venus has three stars on the page, so three is his divisor (it was four). check/dashas.js holds the lord to PyJHora and the balance to three cases worked by hand.
<!-- SECTION:NOTES:END -->
