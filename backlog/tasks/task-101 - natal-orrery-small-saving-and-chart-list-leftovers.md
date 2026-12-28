---
id: TASK-101
title: 'natal-orrery: small saving and chart-list leftovers'
status: To Do
assignee: []
created_date: '2026-12-28T03:18:02Z'
labels: []
dependencies: []
priority: low
ordinal: 101000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Found while fixing saving (PR #215), not fixed there. (1) Deleting a chart leaves its devmap, chakramap and bzsex entries in the browser. (2) Editing a chart in the form drops its redact flag (old behaviour). (3) After Keep both, two charts with the same name and date look the same in the picker. From reading the code, not reproduced: (4) the 'Another tab had removed this chart' sentence can be added to a later, unrelated save message after a refused save was replayed (PUT_BACK); (5) Try saving again replaces an unreadable devmap value with an empty one.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Each of the five is fixed, or reproduced and ruled out with the reason recorded
<!-- AC:END -->
