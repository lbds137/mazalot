---
id: TASK-10
title: scan_events days cap
status: To Do
assignee: []
created_date: '2026-12-17T17:03:00Z'
labels:
  - engine
dependencies: []
priority: medium
ordinal: 10000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
scan_events should reject non-positive day counts and cap the scan window so a bad argument cannot request an unbounded ephemeris sweep.
<!-- SECTION:DESCRIPTION:END -->
