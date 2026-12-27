---
id: TASK-92
title: 'natal-orrery: public mode, what the review of #198 left'
status: To Do
assignee: []
created_date: '2026-12-27T20:06:13Z'
labels:
  - privacy
dependencies: []
priority: medium
ordinal: 92000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Review lows of PR #198. 1. The Sudarsana view (jyotish-tab.js, the sudv and sudPts controls) shows the special lagnas and upagrahas in every divisional chart: the D60 sign gives the degree to 30 arcminutes, so the hora lagna gives sunrise to about a minute, and D45 and D40 narrow it further. In public mode, limit it to the Rasi for those points; the note on TASK-82 calls this coarser than it is, and the CHANGELOG line is true of the tables only. 2. riseNote() shows when no point counted from sunrise is listed (unknown birth time, no sunrise). 3. The six day-part upagrahas are written out twice in points-more.js (UPA_DAY and upagrahas()): one source, or a new one would show its degree. 4. 'The sky' cell and the dome message have their own wording beside SUN_HIDDEN (optional). 5. No tests of the Sudarsana views, no sunrise or an unknown time in public mode.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 In public mode no divisional chart of a point counted from sunrise is offered beyond the Rasi
- [ ] #2 The note shows only beside a point counted from sunrise
- [ ] #3 The day-part points are listed once
<!-- AC:END -->
