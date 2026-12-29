---
id: TASK-109
title: 'natal-orrery: a chart without a birth time still prints exact dasha dates'
status: To Do
assignee: []
created_date: '2026-12-29T16:01:14Z'
labels: []
dependencies: []
priority: medium
ordinal: 109000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Found reviewing PR #247. Without a birth time the dasha balance depends on the noon guess: across 00:00 to 23:59 a mahadasha end date moves by up to 19 years (453 made-up dates, all over 2 years). overviewTop() in src/app/places.js prints the mahadasha and an exact antardasha end with no tu() check; the Inspector dasha line appears in Summary too (check it, and the Timing panels). Guard them or say the dates are a noon guess.

Also (Deck, 2026-12-29): look for any other panel that asserts signs without a birth time. And from the second review of #248: the What stands out box (app/stands-out.js, outAllDay) does not check that the untimed closest aspect stays within its orb all day, so it can name a pair that is no aspect at some hours.
<!-- SECTION:DESCRIPTION:END -->
