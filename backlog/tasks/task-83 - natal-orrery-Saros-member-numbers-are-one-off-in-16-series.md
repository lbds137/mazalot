---
id: TASK-83
title: 'natal-orrery: Saros member numbers are one off in 16 series'
status: To Do
assignee: []
created_date: '2026-12-27T18:31:27Z'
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
- [ ] #1 The 16 series give NASA's member numbers
- [ ] #2 check/saros.js takes its expected values from NASA's first-eclipse dates, not from the page's library
<!-- AC:END -->
