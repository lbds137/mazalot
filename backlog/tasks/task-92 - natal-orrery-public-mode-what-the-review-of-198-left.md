---
id: TASK-92
title: 'natal-orrery: public mode, what the review of #198 left'
status: Done
assignee: []
created_date: '2026-12-27T20:06:13Z'
updated_date: '2026-12-27T20:16:33Z'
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
- [x] #1 In public mode no divisional chart of a point counted from sunrise is offered beyond the Rasi
- [x] #2 The note shows only beside a point counted from sunrise
- [x] #3 The day-part points are listed once
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-12-27 EST, done: Sudarsana offers D1 only for upagrahas and special lagnas in public mode; riseNote() takes whether its table has a point counted from sunrise; UPA_DAY is the one list of day-part points. A browser test covers Sudarsana, a day with no sunrise and an unknown birth time. The review lows of #199 went in with it: check/saros.js uses the page's own eclipse list, a missing space in the eclipse note, and TASK-84's first criterion.
<!-- SECTION:NOTES:END -->
