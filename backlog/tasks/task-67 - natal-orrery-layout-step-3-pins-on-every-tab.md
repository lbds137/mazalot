---
id: TASK-67
title: 'natal-orrery layout step 3: pins on every tab'
status: Done
assignee: []
created_date: '2026-12-27T14:13:16Z'
updated_date: '2026-12-27T21:33:47Z'
labels: []
dependencies: []
priority: medium
ordinal: 67000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
A step of the approved four-place layout (Chart, Timing, Together, Library). Nothing is removed. Where a thing belongs: natal-orrery/WHERE-THINGS-GO.md. Show the row of pins on every tab, let a dasha and a layer be pinned, and add the last few tools opened (pinRow in src/panels/plain-words.js). After step 2.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The row of pins shows on every tab
- [x] #2 A dasha and a layer can be pinned, and the last tools opened are listed
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-12-27 EST: built. One row on every tab: the star for what is open, the pins, then the last four tools opened. A pin is the id of an entry of findIndex(), so a dasha (dasha:key), a layer (layer:key) and a tab with one tool can be pinned, and older pins still work. Start here and the Library show the row without a star, because they lead to tools. The star for a layer is in the Layer panel. The Inspector is left out of the last tools, because every press on the wheel opens it. A tool that is one part of a longer panel is pinned as its panel until TASK-69 gives it a row of its own.
<!-- SECTION:NOTES:END -->
