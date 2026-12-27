---
id: TASK-62
title: 'natal-orrery: label the dashas whose rule was found in no text'
status: Done
assignee: []
created_date: '2026-12-27T07:39:33Z'
updated_date: '2026-12-27T13:52:44Z'
labels:
  - natal-orrery
  - accuracy
dependencies: []
priority: low
ordinal: 62000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
No text was found that gives the rule for: Paryaya, Brahma, Ashtakavarga dasha, Buddhi Gati, Tithi Yogini, Yoga Vimshottari, Karana Chaturashiti-sama, Rashiyanka, Chaturvidha Uttara, Rashmi, Saptarishi. Proposed label: "Rule known only from the program it was ported from." Navamsha dasha: only summaries were seen. Not finding a text does not prove there is none. Nothing is removed.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Each dasha listed carries its label on its own entry
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
DX_NOTE in src/jyotish/dashas.js. Ashtakavarga also says that Parashara uses the name for another kind of dasha, and Navamsha that only summaries were seen.
<!-- SECTION:NOTES:END -->
