---
id: TASK-87
title: 'natal-orrery: the Moon''s paksha bala jumps at full and new Moon'
status: Done
assignee: []
created_date: '2026-12-27T18:31:29Z'
updated_date: '2026-12-27T20:31:40Z'
labels:
  - natal-orrery
  - jyotish
dependencies: []
priority: low
ordinal: 87000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
src/jyotish/shadbala.js:73. The waning Moon counts as a malefic, so its paksha bala goes from 119.4 to 0.6 within four hours at a full Moon, and is highest just before a new Moon. This may be the literal rule of the Brihat Parashara Hora Shastra. Keep the rule and say in the note what follows from it, unless a source settles it. A choice between traditions goes to the owner.

Same note: ayana bala uses the declination of the ecliptic point and leaves out latitude, which moves the Moon by up to about 6 virupas. The page does not say so.

From the second accuracy review of 2026-12-27 (read at fa95266, made-up births). Not run again when this card was filed: repeat the check first.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The note says that the Moon's paksha bala jumps and why, or the rule follows a named source
- [x] #2 The note says that ayana bala leaves out latitude
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
The rule stays: the text gives a benefic the distance from the Sun and a malefic 60 less that. The note says what follows, and that ayana bala leaves out latitude.
<!-- SECTION:NOTES:END -->
