---
id: TASK-99
title: 'engine: error text for years outside the ephemeris does not carry a file path'
status: To Do
assignee: []
created_date: '2026-12-28T02:42:45Z'
labels: []
dependencies: []
priority: medium
ordinal: 99000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
engine.py (near lines 49-54 and 502-508) and mcp_server.py (near line 497): a year outside 1800 to 2399 may put the ephemeris file path into the error text. Found by reading the code; reproduce it first.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Reproduced, or shown not to happen
- [ ] #2 Years are limited or the error is a fixed text, with a test
<!-- AC:END -->
