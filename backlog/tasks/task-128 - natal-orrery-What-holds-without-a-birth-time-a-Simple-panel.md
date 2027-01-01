---
id: TASK-128
title: 'natal-orrery: What holds without a birth time, a Simple panel'
status: To Do
assignee: []
created_date: '2027-01-01T20:09:52Z'
labels:
  - natal-orrery
dependencies: []
priority: high
type: feature
ordinal: 128000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Lammy build order place 5, shown in Simple: What holds without a birth time — what is true all day when the time is unknown, and what is only a guess. The classification machinery exists: the untimed work (TASK-109 to TASK-119) made hour-dependent claims say so, and panels mark time-guessed content with the needTimeBox pattern (for example src/jyotish/states.js:38). Missing is one consolidated Simple panel that lists, for the open chart, what holds all day and what is a noon guess, none silent. Made-up charts only in fixtures, tests and prompts.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 The panel lists what holds all day and what is a guess, with no silent claim families
- [ ] #2 Made-up charts only in fixtures, tests and prompts
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Source: Lammy list item 2b, via Lila via Pixelbook 2027-01-01.
<!-- SECTION:NOTES:END -->
