---
id: TASK-80
title: 'natal-orrery: Chara dasha, let a lord standing in its own sign give way'
status: Done
assignee: []
created_date: '2026-12-27T16:45:31Z'
updated_date: '2026-12-27T20:25:17Z'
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
- [x] #1 A source for the rule was opened and is named
- [x] #2 Mars at 15 Scorpio and Ketu at 20 Sagittarius, both alone, follow the source (2 years for Scorpio, 1 in the form of K. N. Rao, if it confirms the rule)
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Sources opened: Brihat Parashara Hora Shastra, Santhanam's translation on archive.org, chapter on the dashas, verses 158-166; and P. V. R. Narasimha Rao's paper on Chara dasha at vedicastrologer.org, which gives the same two steps. Both lords in the sign give 12 years; with one there, count to the other. Mars at 15 Scorpio and Ketu at 20 Sagittarius give 2 years, 1 before the year for the exalted Ketu; no text by K. N. Rao was opened. The rule is charaLord in releasing-chara.js; coLordPick is unchanged. With both lords elsewhere the two sources disagree on the next steps (Parashara: dual over fixed over movable; the paper: the reverse), so the page keeps company, then degree, and says so.
<!-- SECTION:NOTES:END -->
