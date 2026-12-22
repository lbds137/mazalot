---
id: TASK-24
title: >-
  natal-orrery: keep the asteroid data out of review diffs and rebuild-check it
  in CI
status: Done
assignee: []
created_date: '2026-12-21T15:54:19Z'
updated_date: '2026-12-22T02:46:44Z'
labels:
  - natal-orrery
  - ci
  - review
dependencies: []
priority: medium
ordinal: 24000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The automated PR review cannot read natal-orrery/optional/Natal_Orrery-asteroids.js (one ~420 kB data line) and returns BLOCK on it every round: #63 and #75 (rounds 1 to 4) were hand-merged past it (Lila 12-21: 'Merge, and fix the cause'). Fix the cause the way dist/Natal_Orrery.html is handled: (1) keep the file out of the review diff (a .gitattributes linguist-generated/-diff entry and/or an exclude in the review workflow's diff), and (2) add a CI job that regenerates the file from the Swiss Ephemeris and fails if it differs from the committed one, next to natal-orrery-fresh. Open question for the task: the generator is not in this repo on main (searched: git grep and ls-tree for asteroid, gen_, make_ names; only the data file, src/panels/asteroids.js and docs mention it), so it must be written or imported from Nevae before the CI job can exist. Round-4 reviewer suggested the same shape.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The review no longer lists the asteroid data file's contents as unreadable, and a PR touching only it can pass review
- [x] #2 A CI job rebuilds the file from the Swiss Ephemeris (ephemeris files from the ephe-ast1 branch) and fails on any difference from the committed file
- [x] #3 The generator lives in the repo, with its inputs and the body list documented in natal-orrery/optional/README.md
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Generator: natal-orrery/build-asteroids.py (longitudes calc_ut apparent; positions calc TT, heliocentric true). Against the file it replaces: longitudes differ by at most 1 arcsec in 100 samples across Chiron, Lilith, Kaali and Hekate, one Kaali position by 1e-4 AU, the six TNOs not at all. Likely cause (inferred): another build's delta-T table. The first sample (1800-01-01) needs the Sun just before sepl_18 begins, so the library's built-in Sun is used there; it is within 0.06 arcsec of the file's just after.
<!-- SECTION:NOTES:END -->
