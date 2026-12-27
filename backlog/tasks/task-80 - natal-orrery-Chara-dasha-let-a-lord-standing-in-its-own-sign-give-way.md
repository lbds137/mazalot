---
id: TASK-80
title: 'natal-orrery: Chara dasha, let a lord standing in its own sign give way'
status: To Do
assignee: []
created_date: '2026-12-27T16:45:31Z'
labels:
  - natal-orrery
  - accuracy
dependencies: []
priority: medium
ordinal: 80000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
What is left of TASK-60, point 2. For Scorpio and Aquarius, More dashas lets a lord standing in the sign give way to the other lord; Chara (`coLordPick`, used in src/panels/releasing-chara.js) does not, and only says so. A simulation in the second review found another length for one of the two signs in 14.7% of charts, 6.2 years on average, and every later date moves. The review quoted K. N. Rao from memory: open a source before changing the rule. Leave Your layer, which also uses `coLordPick`, as it is.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 A source for the rule was opened and is named
- [ ] #2 Mars at 15 Scorpio and Ketu at 20 Sagittarius, both alone, follow the source (2 years for Scorpio, 1 in the form of K. N. Rao, if it confirms the rule)
<!-- AC:END -->
