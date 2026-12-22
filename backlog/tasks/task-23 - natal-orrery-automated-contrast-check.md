---
id: TASK-23
title: 'natal-orrery: automated contrast check for map lines and labels'
status: Done
assignee: []
created_date: '2026-12-21T01:22:02Z'
updated_date: '2026-12-22T02:28:09Z'
labels:
  - natal-orrery
  - tests
dependencies: []
priority: low
ordinal: 23000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
PR #60 brought the astrocartography lines and the 3D backdrop to WCAG AA in both themes, but the figures were computed by hand, and its review (low 6) noted nothing keeps them there: a palette or `--planet-mix` change could drop a line below 3:1 unnoticed. The hand measurement also missed the lines' `opacity:.9` on its first pass.

A small check in `natal-orrery/check/` would read the planet colours, `--planet-mix`/`--planet-mix-to`, the sea and land fills and the line opacity from the source, compute WCAG relative-luminance ratios for every planet on sea and land in both themes, and fail below 3:1 (lines, drawn at their opacity) or 4.5:1 (labels on their halo). Current worst cases to reproduce as its positive control: lines 3.92:1 light (Moon on land) and 3.26:1 dark (Mars on land); labels 7.83:1 light and 7.17:1 dark.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The check computes line and label contrast from the source values, opacity included, in both themes
- [x] #2 It runs in CI and reproduces the current worst cases
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Done as a browser test (natal-orrery/browser/map.spec.mjs) that reads the colours Chromium computes, not the source values: color-mix, the theme and the line opacity are then the real ones. Worst cases match the hand figures: lines 3.27:1 dark (Mars on land) and 3.93:1 light (Moon on land), labels 7.17:1 and 7.83:1. It fails with a weaker --planet-mix or a line opacity of .6. The coloured planet names in the panel's tables are checked at 4.5:1 too.
<!-- SECTION:NOTES:END -->
