---
id: TASK-103
title: 'natal-orrery: the places browser test on lighting a tool failed once'
status: To Do
assignee: []
created_date: '2026-12-29T01:46:54Z'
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
