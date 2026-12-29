---
id: TASK-107
title: 'natal-orrery: accessibility floor items carried as review lows'
status: To Do
assignee: []
created_date: '2026-12-29T05:16:26Z'
labels:
  - natal-orrery
dependencies: []
priority: medium
ordinal: 107000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
From the TASK-55 ledger of 2026-12-29. These are below the accessibility floor or near it, so they are not lows:
- shipped (PR A): tr.cur has a bar at the first cell
- shipped (PR A): the .jyh headings are h4
- shipped (PR A): transit-dates groups use th scope=rowgroup
- star-name click targets are 8 to 16 px (src/app/03-wheel-diamond-3d.js starLabels, starsRing; at 390 px Spica and Arcturus are 6 px apart); 24 px needs the names moved
- each wheel glyph is its own Tab stop; consider one stop with arrow keys (browser/behaviour.spec.mjs:317)
- the current row is marked for the eye only: no aria-current outside the paran log (not every .cur means "now": antiscia.js, shadbala.js), and the tint and bar both go in forced-colors mode
- shipped (PR A): the flag line has a title on a computer; "See transit flags" is its keyboard way to the full words
<!-- SECTION:DESCRIPTION:END -->
