---
id: TASK-126
title: 'natal-orrery: a Get the asteroids button, one click, no file hunting'
status: To Do
assignee: []
created_date: '2027-01-01T20:09:51Z'
labels:
  - natal-orrery
dependencies: []
priority: high
type: feature
ordinal: 126000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Lammy small fix, build order place 3: a Get the asteroids button, one click, no file hunting. Today the page loads asteroid positions from a file the user picks by hand: the flow lives in src/panels/asteroids.js and src/app/overlays.js (input[data-astfile]; the pane says No asteroid file is loaded until a file is chosen; once loaded it is kept for the next visit, pinned by browser/behaviour.spec.mjs:1251). The data file is optional/Natal_Orrery-asteroids.js, kept out of review diffs and rebuild-checked in CI (TASK-24) and built by .claude/cloud/setup.sh. The page already reaches out to the network only when asked (TASK-98 CSP posture), so click-to-fetch fits it. Open at design time: where the built file is served from (the Pages site is the natural host, not yet confirmed). Made-up charts only in any test or fixture.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 One click loads the asteroid data with no local file hunt
- [ ] #2 Made-up charts only in any test or fixture
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Source: Lammy small-fixes list item 1b, via Lila via Pixelbook 2027-01-01.
<!-- SECTION:NOTES:END -->
