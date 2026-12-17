---
id: TASK-14
title: Engine/printer boundary cleanup
status: To Do
assignee: []
created_date: '2026-12-17T17:03:00Z'
labels:
  - engine
dependencies: []
priority: low
ordinal: 14000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Naming unification (natal_points vs natal_chart body names) and moving derived facts (sid map, karakamsa co-tenants) from the printers into the engine. Behaviour stays byte-identical; the two fmt() roundings differ by design and stay.
<!-- SECTION:DESCRIPTION:END -->
