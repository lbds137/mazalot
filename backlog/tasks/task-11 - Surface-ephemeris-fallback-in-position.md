---
id: TASK-11
title: Surface ephemeris fallback in position()
status: To Do
assignee: []
created_date: '2026-12-17T17:03:00Z'
labels:
  - engine
dependencies: []
priority: low
ordinal: 11000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
position() silently falls back to the Moshier ephemeris when the data files are missing. Surface the fallback (error or explicit mode) so callers know their positions come from a lower-precision path.
<!-- SECTION:DESCRIPTION:END -->
