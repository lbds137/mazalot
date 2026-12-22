---
id: TASK-32
title: 'natal-orrery: paran-log rows are mouse-only (no keyboard jump)'
status: Done
assignee: []
created_date: '2026-12-21T23:20:46Z'
updated_date: '2026-12-22T02:32:37Z'
labels:
  - natal-orrery
dependencies: []
priority: medium
ordinal: 32000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
From the PR #99 review (finding 5): in src/app/paran-animator.js paranLogHTML the rows are tr data-paranjump with cursor:pointer, no tabindex, no click class, and paranjump is not in ROW_ATTRS (src/app/04-tabs-render-events.js). Jumping the dome from the log works with a mouse only. Fix: class click + tabindex and add paranjump to ROW_ATTRS, or a button in the time cell; extend check/static.js to pin it.
<!-- SECTION:DESCRIPTION:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Rows are class click rows with a roving tabindex (Tab lands on the crossing at or after the time shown), paranjump is in ROW_ATTRS and check/static.js pins it. Also: the log opens at the time shown and keeps its scroll after a jump (it went back to the top on every render), rows are 24 px tall, the current row has a bar and aria-current besides its tint, and the clock no longer rounds to 60 minutes. Browser test 'the crossings under the Zenith dome can be jumped to by mouse and by keyboard'.
<!-- SECTION:NOTES:END -->
