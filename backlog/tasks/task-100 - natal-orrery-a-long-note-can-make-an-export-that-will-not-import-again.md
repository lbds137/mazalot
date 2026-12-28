---
id: TASK-100
title: 'natal-orrery: a long note can make an export that will not import again'
status: To Do
assignee: []
created_date: '2026-12-28T03:18:01Z'
labels: []
dependencies: []
priority: medium
ordinal: 100000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Found while fixing saving (PR #215), not fixed there. The notes boxes have no length limit, while import refuses notes over 20,000 characters, so an export with a very long note may not import again: a backup that does not come back. From reading the code; reproduce first.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 An exported chart imports again however long its notes were allowed to grow, or the box stops at the limit and says so
<!-- AC:END -->
