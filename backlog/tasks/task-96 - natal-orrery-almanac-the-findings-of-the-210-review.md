---
id: TASK-96
title: 'natal-orrery: almanac, the findings of the #210 review'
status: Done
assignee: []
created_date: '2026-12-28T02:20:19Z'
updated_date: '2026-12-28T02:25:07Z'
labels: []
dependencies: []
priority: medium
ordinal: 96000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Follow-up to #210, one item for each finding posted on it. Ours to fix; nothing asked of the contributor.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Equinoxes, solstices and the Sun's sign changes show under Sun, Moon and eclipses
- [x] #2 The same event has the same UID in a month file and a year file, and UIDs are unique within a file
- [x] #3 Switching between month and year does not move the period
- [x] #4 Sign changes and halfway points are matched to the birth chart
- [x] #5 The note says how far off the slow planets' times can be, and a test pins times against Swiss Ephemeris
- [x] #6 A gold line names the planet of an aspect
- [x] #7 A tithi under way as the month begins is listed
- [x] #8 Pressed state, button names and day headings are right for assistive software
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
All eight fixed, each with a browser test seen failing first (browser/almanac.spec.mjs). Times checked against Swiss Ephemeris 2.10.03. Open question to the contributor, asked on #210: the Vedic list leaves out the 4th and 13th tithis on purpose or not.
<!-- SECTION:NOTES:END -->
