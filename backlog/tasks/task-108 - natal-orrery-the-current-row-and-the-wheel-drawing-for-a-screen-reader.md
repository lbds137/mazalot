---
id: TASK-108
title: 'natal-orrery: the current row and the wheel drawing for a screen reader'
status: To Do
assignee: []
created_date: '2026-12-29T13:00:16Z'
labels:
  - natal-orrery
dependencies: []
priority: medium
ordinal: 108000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Split from TASK-107 (PR B). (1) A row that means "now" has no aria-current outside the paran log and the star list. Not every .cur means now: antiscia.js, shadbala.js, varga-cooc.js and chakras.js use it as a highlight, so it needs a pass per table. (2) The wheel svg has role="img", whose children are presentational under ARIA, so a screen reader may not reach the buttons inside it. Unverified with a screen reader; check the role (group is the likely fix) and what reads the chart then.
<!-- SECTION:DESCRIPTION:END -->
