---
id: TASK-123
title: 'natal-orrery: gana counts bar clips a label when a gana has one or two points'
status: Done
assignee:
  - mazalot
created_date: '2027-01-01T19:31:54Z'
updated_date: '2027-01-01T21:44:52Z'
labels:
  - natal-orrery
  - bug
dependencies: []
priority: high
ordinal: 123000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Lammy report via Lila (2027-01-01, relayed by Pixelbook). In the Gana counts panel the label inside the coloured bar is clipped when a gana has only 1 or 2 points, so part of the name is cut off and its count cannot be seen. Any gana with a low count can show it. Candidate fixes from Lammy: show only the number in narrow slices, or put the labels under the bar. Floor: each gana name and count stays readable without relying on colour. Check at phone size too, with a made-up chart (charter: no real chart data). Its own PR after #281 - do not widen #281 with it.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 a gana with 1 point stays readable, desktop and phone size: the narrow slice shows the count alone, and the name and count sit on the slice's label and in the table
- [x] #2 a gana with 2 points stays readable, desktop and phone size, the same way
- [x] #3 nothing about name or count is carried by colour alone
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Shipped in PR 282 (v1.24.1). Narrow slices carry the count alone (Lammy's first candidate fix); the name and count stay on the slice's aria-label and in the table under the bar, which is the card's floor: readable without colour. Spec: natal-orrery/browser/gana-labels.spec.mjs (12 cases, all viewports, both themes). Lila approved the shipped narrow-slice form with the pictures (2027-01-01).
<!-- SECTION:NOTES:END -->
