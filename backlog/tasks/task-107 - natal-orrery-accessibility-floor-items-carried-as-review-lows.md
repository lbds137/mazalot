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

Decided by the owner, 2026-12-29, for PR B: (1) star names: add a list of the bright stars with rows of at least 24 px that open the same card, the wheel looks as it does now; (2) one Tab stop per ring, arrow keys move inside it. Measured at 390 / 1440 px wide with bright stars on: 15 targets 6-8 / 10-14 px across, names about 3 px tall on the phone, 100 Tab stops (27 by default).

Lows from the review of PR #244, fold into PR B: one shared selector for "pane headings but not Method headings" (app/find.js, app/04-tabs-render-events.js); the almanac tests should not name .jyh; the flag title repeats the visible words to a screen reader, set it only when the line is cut; Method headings as h5 so they nest under a panel h4; the new more.spec test should check the bar in both themes and the Yogas row-group first-row as it does Transit dates.
<!-- SECTION:DESCRIPTION:END -->
