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

Review lows from PR #245 (same area): kb-ring and the ring hint show on one-mark rings where the arrows do nothing (profection ring, a lone angle lock: fix first, the words are wrong there); a card opened from elsewhere does not move its ring's Tab stop (RING_AT wins); ringOf's lock fallback wants a comment; behaviour.spec copies ringOf; three roving-tabindex handlers could share one helper; the resize flagTitle listener is unthrottled.
<!-- SECTION:DESCRIPTION:END -->
