---
id: TASK-131
title: >-
  natal-orrery: more points under Advanced, Selena the Dark Moon and the named
  asteroids
status: Done
assignee: []
created_date: '2027-01-01T20:09:55Z'
updated_date: '2027-01-02T16:07:00Z'
labels:
  - natal-orrery
dependencies: []
priority: high
type: feature
ordinal: 131000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Lammy build order place 9, under Advanced: more points — Selena, the Dark Moon, Ceres, Pallas, Juno, Vesta and Pholus. Observed on main 2027-01-01: Black Moon Lilith already draws (mean and true, src/app/footer.js), so if that is the Dark Moon Lammy means that half exists; the Waldemath Dark Moon, a separate hypothetical point, is absent; Selena (White Moon) is absent (searched selena and white moon across src and browser, nothing); Ceres, Pallas, Juno, Vesta and Pholus ride the asteroid data file (see place 3, the Get the asteroids button), and asteroid 1181 Lilith in that file is unrelated to Black Moon Lilith. Chiron exists and is pinned (TASK-13). Open with Lammy via Pixelbook: which Dark Moon she means, and whether the named asteroids should be selectable chart points once the file loads. Made-up charts only.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Selena and the Waldemath Dark Moon (separate from Black Moon Lilith) draw as selectable points under Advanced
- [x] #2 Asteroid file is rebuilt to include Ceres, Pallas, Juno, Vesta and Pholus alongside existing bodies
- [x] #3 Named asteroids are selectable chart points on the wheel once the file is loaded
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Source: Lammy list item 5, via Lila via Pixelbook 2027-01-01.
Issue #286 (Lammy, 2027-01-01): Dark Moon is the Waldemath Dark Moon (separate from Black Moon Lilith, which the app already has); named asteroids should be selectable points on the wheel once the file is loaded; Ceres, Pallas, Juno, Vesta and Pholus are missing from the current asteroid file (which has Chiron, 1181 Lilith, Kaali, Hekate and the dwarf planets), so the file must be rebuilt with them added.
Landed in PR #293 (`v1.34.0`) with `What's new` entry and `CHANGELOG.md` section. Made-up charts only in tests and screenshots.
<!-- SECTION:NOTES:END -->
