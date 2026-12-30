---
id: TASK-122
title: 'natal-orrery: review lows of PR #271'
status: Done
assignee: []
created_date: '2026-12-30T20:50:05Z'
updated_date: '2026-12-30T21:47:13Z'
labels:
  - natal-orrery
  - review-lows
dependencies: []
priority: low
ordinal: 122000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Left open by the review of #271.
1. check/more.js passed 14 of 15 deliberate rule changes (curse conditions, bird table rows, friendships, doings). Both browser charts share one bird and date. Pin the bird table cell by cell from a small JSON, and a count of met rules over fixed made-up charts (which also pins 'about one in four' and 'one in thirteen').
2. Junctions: at 65.7 and 66.3 N a birth 5 to 11 minutes before the sign knot can read 'far from any', because the knot is picked by degrees. Try all three and keep the nearest in minutes (states-core.js junction).
3. Mahabote's before-sunrise sentence shows in public mode, so the PR text 'everything counted from sunrise is hidden' is not quite true. Persian and Panchanga panels already say as much.
4. Public mode hides 'What it is doing' and the birds' current part, though the Ghatika lagna sign and the planetary hour show. Lila's call.
<!-- SECTION:DESCRIPTION:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Item 4 done in the PR: public mode shows the doings and the birds' current part (Lila, 2026-12-30), without the minutes of the ghati left.

2026-12-30 (1.22.2): items 1 (bird table and curse and state counts pinned in check/states.json) and 2 (every knot tried, nearest in time) done; 4 was done in #272. Item 3 obsolete: it is about the wording of #271's description, and the page already says before sunrise in the Persian and Panchanga panels.
<!-- SECTION:NOTES:END -->
