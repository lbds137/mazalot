---
id: TASK-91
title: 'engine and MCP: seven eclipse types differ from NASA'
status: Done
assignee: []
created_date: '2026-12-27T19:58:34Z'
updated_date: '2026-12-28T05:19:17Z'
labels:
  - accuracy
dependencies: []
priority: low
ordinal: 91000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Swiss Ephemeris (sol_eclipse_when_glob) flags six solar eclipses between 1800 and 2100 as annular-total that NASA's catalogues have as annular (1822-02-21, 1840-03-04, 1858-03-15, 1876-03-25, 1927-01-03, 1948-05-09), and 1825-12-09 as total where NASA has a hybrid. eclipses.py and the MCP server print the Swiss types; the page prints NASA's since TASK-84. Measured on 2026-12-27; the data is in natal-orrery/check/eclipse-types.json. Either correct them in engine.py or say in the docs which source the tools follow.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The command line and the page name the same type for these seven, or the docs say why not
<!-- AC:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
engine.py follows NASA for the ten solar eclipses of 1800-2200 where Swiss differs (the card's seven and three after 2100); a test compares every type with natal-orrery/check/eclipse-types.json.
<!-- SECTION:FINAL_SUMMARY:END -->
