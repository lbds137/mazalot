---
id: TASK-103
title: 'natal-orrery: the places browser test on lighting a tool failed once'
status: Done
assignee: []
created_date: '2026-12-29T01:46:54Z'
updated_date: '2026-12-29T18:21:16Z'
labels:
  - natal-orrery
dependencies: []
priority: low
ordinal: 103000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
places.spec.mjs:92, desktop, 2026-12-28, on the PR #237 branch: a pressed row kept an empty aria-current (line 103). It passed on the next local runs, in the full local suite and in CI. Cause not looked for.
<!-- SECTION:DESCRIPTION:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Likely cause (no log of the 12-28 failure was kept): the one test walked all three places under a 120 s limit. It took 43.5 s alone and 2.2 min with three browsers side by side, and a timeout landing on the toHaveAttribute line reads as an unlit row. Split into one test per place; 15 of 15 runs passed with three side by side.
<!-- SECTION:NOTES:END -->
