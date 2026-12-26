---
id: TASK-19
title: 'Orrery: keyboard-bridge runtime test and wheel tab-stop grouping'
status: Done
assignee: []
created_date: '2026-12-18T21:58:00Z'
updated_date: '2026-12-26T21:04:45Z'
labels:
  - review-lows
dependencies: []
priority: medium
ordinal: 19000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Closed 2026-12-26: plain orrery/ was removed in TASK-25 (857703d), four of the six PR #45 items shipped in natal-orrery (Playwright keyboard-bridge runtime tests in behaviour.spec.mjs, stroke-based SVG focus ring in app.css:96, kb-hint naming Space in index.html:36, and Home/End row navigation in 04-tabs-render-events.js:173,180), and the two remaining open items (wheel tab-stop grouping, kb-hint hidden vs clip-rect) moved to TASK-55.
<!-- SECTION:DESCRIPTION:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-12-26 EST: Verified all six items against natal-orrery source and browser tests. Shipped (4): runtime keyboard bridge coverage (behaviour.spec.mjs:176-220, 413-440), SVG stroke focus ring (src/styles/app.css:96), kb-hint mentioning Space (src/index.html:36), Home/End keys (src/app/04-tabs-render-events.js:173,180). Moved remaining 2 items (wheel tab-stop grouping; kb-hint hidden vs clip-rect) to TASK-55 so TASK-19 closes cleanly without half-ticked checkboxes.
<!-- SECTION:NOTES:END -->
