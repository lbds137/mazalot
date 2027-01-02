---
id: TASK-134
title: 'natal-orrery: D32 counting-direction option (experimental)'
status: Done
assignee: []
created_date: '2027-01-02T02:17:27Z'
updated_date: '2027-01-02T16:22:30Z'
labels:
  - natal-orrery
dependencies: []
priority: high
type: feature
ordinal: 132000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Experimental counting-direction option for D32 (last in the build queue after TASK-131). Three preset buttons: Standard (default: fire and air count forward, earth and water backward), Inverted (fire and air backward, earth and water forward), Full Widdershins (everything counts backward), plus Custom opening four switches (one per element, forward or backward). The order of the eight Matrikas follows the same direction as the count. Save the choice with the chart and always show which version is on screen so nobody flips through all 16 until they like the answer. Everything except Standard is marked experimental. Made-up charts only.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Standard (default), Inverted, Full Widdershins presets and Custom four-element switches work and align the eight Matrikas order with the counting direction
- [x] #2 Choice is saved with the chart, active version is always shown on screen, and every non-Standard setting is clearly marked experimental
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Source: GitHub issue #286 comment (Lammy), approved by Lila via Pixelbook 2027-01-01. Build order: last in line after TASK-131.
Landed in PR #294 (`v1.35.0`) with `What's new` entry and `CHANGELOG.md` section. Made-up charts only in tests and screenshots.
<!-- SECTION:NOTES:END -->
