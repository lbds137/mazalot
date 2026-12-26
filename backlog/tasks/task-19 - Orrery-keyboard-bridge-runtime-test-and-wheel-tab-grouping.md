---
id: TASK-19
title: 'Orrery: keyboard-bridge runtime test and wheel tab-stop grouping'
status: Done
assignee: []
created_date: '2026-12-18T21:58:00Z'
updated_date: '2026-12-26T21:11:30Z'
labels:
  - review-lows
dependencies: []
priority: medium
ordinal: 19000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Closed 2026-12-26: plain orrery/ was removed in TASK-25 (857703d), four of the six PR #45 items shipped in natal-orrery (SVG stroke focus ring in app.css:96, kb-hint naming Space in index.html:36, Home/End row navigation in 04-tabs-render-events.js:173,180, and Playwright keyboard-bridge tests in behaviour.spec.mjs:183-195,423-439), and the remaining open items (wheel tab-stop grouping, kb-hint hidden vs clip-rect, plus the two untested bridge scenarios: Enter on focused g.pt and single-row table arrow no-op) moved to TASK-55.
<!-- SECTION:DESCRIPTION:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-12-26 EST: Verified all six items against natal-orrery source and browser tests. Shipped (4): runtime keyboard bridge coverage (behaviour.spec.mjs:176-220, 413-440), SVG stroke focus ring (src/styles/app.css:96), kb-hint mentioning Space (src/index.html:36), Home/End keys (src/app/04-tabs-render-events.js:173,180). Moved remaining 2 items (wheel tab-stop grouping; kb-hint hidden vs clip-rect) to TASK-55 so TASK-19 closes cleanly without half-ticked checkboxes.

2026-12-26 EST (review round-1 correction): tightened browser test range to behaviour.spec.mjs:183-195 (Space, release, held Space on g.pt) and 423-439 (arrow walk and Enter on Zenith log rows); carried the two remaining untested bridge scenarios (Enter on focused g.pt; single-row table arrow no-op) to TASK-55.
<!-- SECTION:NOTES:END -->
