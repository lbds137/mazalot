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
- tr.cur row tint is colour alone outside .palog (src/styles/app.css:62)
- .jyh headings are <b>, so screen readers announce none (src/jyotish/jyotish-tab.js:45)
- transit-dates group headings are plain cells; the almanac uses th scope=rowgroup (src/western/transit-dates.js)
- star-name click targets are 8 to 16 px (src/app/03-wheel-diamond-3d.js starLabels, starsRing; at 390 px Spica and Arcturus are 6 px apart); 24 px needs the names moved
- each wheel glyph is its own Tab stop; consider one stop with arrow keys (browser/behaviour.spec.mjs:317)
- the flag line cut to one line on a computer may have no full-words title (not confirmed)
<!-- SECTION:DESCRIPTION:END -->
