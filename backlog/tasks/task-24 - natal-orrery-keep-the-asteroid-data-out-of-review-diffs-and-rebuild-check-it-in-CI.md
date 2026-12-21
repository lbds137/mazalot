---
id: TASK-24
title: >-
  natal-orrery: keep the asteroid data out of review diffs and rebuild-check it
  in CI
status: To Do
assignee: []
created_date: '2026-12-21T15:54:19Z'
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
- [ ] #1 The review no longer lists the asteroid data file's contents as unreadable, and a PR touching only it can pass review
- [ ] #2 A CI job rebuilds the file from the Swiss Ephemeris (ephemeris files from the ephe-ast1 branch) and fails on any difference from the committed file
- [ ] #3 The generator lives in the repo, with its inputs and the body list documented in natal-orrery/optional/README.md
<!-- AC:END -->
