---
id: TASK-112
title: >-
  natal-orrery: an untimed mahadasha line links to a box that refuses, and two
  tables say nothing to a screen reader for their current rows
status: Done
assignee: []
created_date: '2026-12-29T23:28:31Z'
updated_date: '2026-12-30T07:20:34Z'
labels:
  - natal-orrery
dependencies: []
priority: low
ordinal: 112000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Review lows of #252. (1) What stands out names a mahadasha held all day and links to Timing, Periods, where the Vimshottari box says it needs the birth time: drop the link or say the lord holds all day. (2) The returns and life-cycles tables (panels/pro-math.js) mark several rows cur (a gold bar and tint) with no aria-current, so a screen reader hears nothing: mark one, or add a word for current.
<!-- SECTION:DESCRIPTION:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Shipped in natal-orrery 1.21.2: no link on the untimed mahadasha line; Returns and Primary directions rows say current or next.
<!-- SECTION:FINAL_SUMMARY:END -->
