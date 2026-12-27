---
id: TASK-60
title: 'natal-orrery: Chara dasha, settle the added year and the two lords'
status: Done
assignee: []
created_date: '2026-12-27T07:39:32Z'
updated_date: '2026-12-27T13:52:44Z'
labels:
  - natal-orrery
  - accuracy
dependencies: []
priority: medium
ordinal: 60000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Two separate points. (1) The page adds a year for an exalted lord and takes one away for a debilitated one, and credits K. N. Rao; the author of Jagannatha Hora wrote in 2005 that K. N. Rao leaves it out. Not settled: read his own chapter on the length of the periods first. (2) For Scorpio and Aquarius the More dashas panel lets a lord standing in the sign give way to the other lord; Chara (coLordPick in your-layer.js) does not. The panel says its rule can differ and has a setting, but in the example chart Scorpio gets 12 years against 1.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Point 1 is decided from the book, or the credit is reworded
- [x] #2 Point 2 is aligned, or the panel says how it differs from More dashas
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Point 1: credit reworded. In a February 2005 post (jyotish-blog.blogspot.com/2005/02/chara-dasa-lords-of-aq-and-sc-re.html) the author of Jagannatha Hora writes that Sri KN Rao ignores the year for exaltation, and calls the form with it Parashara's. The book by K. N. Rao was not opened, so it is no longer listed as a source. Point 2: the panel now says that in More dashas a lord standing in the sign gives way to the other one, and that a sign can have another length there. The rule itself is unchanged: coLordPick also feeds Your layer.
<!-- SECTION:NOTES:END -->
