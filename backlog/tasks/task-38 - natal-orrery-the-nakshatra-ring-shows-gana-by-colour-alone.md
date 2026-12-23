---
id: TASK-38
title: 'natal-orrery: the nakshatra ring shows gana by colour alone'
status: Done
assignee: []
created_date: '2026-12-23T03:41:18Z'
updated_date: '2026-12-23T10:49:12Z'
labels: []
dependencies: []
priority: low
ordinal: 38000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The 27 ring's fill is the only visible sign of a slice's gana; the word is in the tooltip, the accessible name and the card. In light mode the Deva and Manushya fills are 1.01:1 against each other (1.5:1 in dark), so the two cannot be told apart by eye there. Older than 1.3.0; measured in the accessibility pass for TASK-35. Taste call for Lila: a small mark or letter per gana, or a pattern.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Each gana can be told apart without colour on the ring, in both themes
- [x] #2 The names on the slices still fit at every zoom step
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Lila's choice (2026-12-23): a small letter for the gana on each slice, D, M or R, explained in the legend.

Lila approved the pictures (both themes, widest and closest zoom) in the ask dialog, 2026-12-23. Ships as orrery 1.5.0. Contrast of the letters, measured: 4.82:1 or more in dark, 5.99:1 or more in light. The browser test checks the letters and the fit at every zoom step on four screen sizes. The 3D sphere has the same gap: TASK-39.
<!-- SECTION:NOTES:END -->
