---
id: TASK-83
title: 'natal-orrery: Saros member numbers are one off in 16 series'
status: Done
assignee: []
created_date: '2026-12-27T18:31:27Z'
updated_date: '2026-12-27T20:01:10Z'
labels:
  - natal-orrery
  - accuracy
dependencies: []
priority: medium
ordinal: 83000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
SAROS_START in src/panels/saros.js was built with the page's own eclipse search, which differs from NASA and Swiss Ephemeris at the faint first eclipse of some series. Series numbers are right, member numbers are not: solar 2024-10-02 (series 144) shows 18 and should show 17.

Corrected q values as reported (q is the starting offset of each series in SAROS_START). Solar: 107 -83, 110 -88, 111 -84, 115 -77, 143 -24, 144 -17, 152 -14. Lunar: 95 -94, 97 -89, 98 -90, 100 -89, 104 -87, 120 -58, 138 -29, 139 -22, 140 -25.

check/saros.js compares the table with the library that built it, so it cannot see this.

From the second accuracy review of 2026-12-27 (read at fa95266, made-up births). Not run again when this card was filed: repeat the check first.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The 16 series give NASA's member numbers
- [x] #2 check/saros.js takes its expected values from NASA's first-eclipse dates, not from the page's library
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-12-27 EST: all 16 values confirmed against the first-eclipse dates in NASA's two summary tables, and no others in the page's range. The table now holds every series from solar 28 and lunar 25 to 180, worked out from those dates, and the search for a series outside it is gone: it used the same eclipse search and was off in older series too. check/saros.js compares the first and last eclipse of all 309 series with check/saros-nasa.json. Between 1600 and 2399 the page's library reports three eclipses one saros before NASA's first (solar 1718-03-31 and 1787-07-14, lunar 1640-11-28), which get a note in place of a member number, and one after NASA's last (lunar 1864-04-22, series 100), which still shows as member 80 of 79.

Later the same day, with TASK-84: the near misses the page can reach (1718-03-31, 1787-07-14, lunar 1864-04-22) are no longer listed as eclipses at all, so the note in place of a member number is gone, and so is the member 80 of 79.
<!-- SECTION:NOTES:END -->
