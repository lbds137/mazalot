---
id: TASK-2
title: Fix datetime_utc offset handling
status: In Progress
assignee: []
created_date: '2026-12-17T17:02:00Z'
updated_date: '2026-12-17T17:23:00Z'
labels:
  - engine
  - tests
dependencies: []
priority: high
ordinal: 2000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Seed bug: a chart whose datetime_utc carries a UTC offset is read as UT, silently wrong by hours for such charts. Pinned by a strict xfail in tests/test_chart_io.py; the fix turns that xfail red, so the same change promotes it to a passing test.
<!-- SECTION:DESCRIPTION:END -->
