---
id: TASK-99
title: 'engine: error text for years outside the ephemeris does not carry a file path'
status: Done
assignee: []
created_date: '2026-12-28T02:42:45Z'
updated_date: '2026-12-28T05:17:44Z'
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
- [x] #1 Reproduced, or shown not to happen
- [x] #2 Years are limited or the error is a fixed text, with a test
<!-- AC:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Reproduced: out-of-range years, and a missing asteroid file in a valid year, put the data directory into MCP error text. ChartError now carries a path-free public text for Swiss Ephemeris failures, and eclipses() refuses a window past the files instead of answering empty from Moshier.
<!-- SECTION:FINAL_SUMMARY:END -->
