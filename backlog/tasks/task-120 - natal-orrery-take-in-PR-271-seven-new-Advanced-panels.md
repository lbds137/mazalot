---
id: TASK-120
title: 'natal-orrery: take in PR #271 (seven new Advanced panels)'
status: In Progress
assignee: []
created_date: '2026-12-30T20:01:06Z'
updated_date: '2026-12-30T20:50:05Z'
labels:
  - natal-orrery
dependencies: []
priority: high
ordinal: 120000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Lammy's PR #271: states of the planets, curses, junctions, past-life chapter, five birds, Mahabote, Nine Star Ki. Rebased onto main locally. CI failure found: the three new chips push the dasha selector below the fold on a small phone; findGo should scroll to the selector itself.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Fresh-context review findings are fixed or filed
- [ ] #2 Browser suite passes at all four sizes
- [ ] #3 Lila has approved the merge
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Review (Opus, fresh context) 2026-12-30: 0 high, 1 medium, 6 low. Fixed: Mahabote day and before-sunrise in a UTC file and near the poles; Rahu/Ketu note; birth house labelled in words; dasha jump on a small phone. Unfixed lows are in TASK-122; the same day-from-zone fault on main is TASK-121.
<!-- SECTION:NOTES:END -->
