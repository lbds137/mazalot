---
id: TASK-40
title: 'natal-orrery: teal text is below AA contrast in the light theme'
status: Done
assignee: []
created_date: '2026-12-23T21:40:57Z'
updated_date: '2026-12-23T22:10:47Z'
labels: []
dependencies: []
priority: low
ordinal: 40000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The light theme's --teal (#0f8f7a, src/styles/app.css) on the panel colour (#fffdf8) is 3.95:1, under the 4.5:1 that small text needs. It is text in .teal, .ag-same-t, .pill.m and .chip.thread.on.serpent. Found in the review of PR #135, where the new table stopped using it. The dark theme is 11.2:1. A darker light-theme teal probably fixes all of them; check the graphical uses too.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Every text use of teal in the light theme is at least 4.5:1, measured
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Swept all text in both themes, not only teal: natal-orrery 1.7.1, pinned by natal-orrery/browser/contrast.spec.mjs.
<!-- SECTION:NOTES:END -->
