---
id: TASK-32
title: 'natal-orrery: paran-log rows are mouse-only (no keyboard jump)'
status: To Do
assignee: []
created_date: '2026-12-21T23:20:46Z'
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
