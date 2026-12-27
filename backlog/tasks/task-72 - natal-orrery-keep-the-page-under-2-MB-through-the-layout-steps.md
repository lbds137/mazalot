---
id: TASK-72
title: 'natal-orrery: keep the page under 2 MB through the layout steps'
status: To Do
assignee: []
created_date: '2026-12-27T15:07:32Z'
labels: []
dependencies: []
priority: medium
ordinal: 72000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
`check/static.js` fails a page of 2,000,000 bytes or more. After TASK-66 the page has about 1,974,000, so about 26 KB is left for TASK-67 to TASK-71; TASK-66 alone took 13 KB. The old tabs stay beside the new places for one release, so their code cannot make room before that. Measure what the packed town list, the star tables and the method notes take, and save there before a step runs out. Raising the limit is the owner's decision.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 The size of each large part of the page is listed
- [ ] #2 TASK-67 to TASK-71 fit under the limit, or the owner has decided on another one
<!-- AC:END -->
