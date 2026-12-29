---
id: TASK-108
title: 'natal-orrery: the current row and the wheel drawing for a screen reader'
status: Done
assignee: []
created_date: '2026-12-29T13:00:16Z'
updated_date: '2026-12-29T18:21:20Z'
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

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
(1) The rows for the date on show carry aria-current="time". Highlight-only rows are unmarked: antiscia, shadbala, varga co-occurrence, chakras, ayanamsa, birth Hebrew month and the like; so are 'next' rows (primary directions, the next meeting), which are not current. (2) The wheel svg is role=group. Chrome exposes the same tree either way; no screen reader was tried. It was the only drawing with controls inside an image role. Lows: one-mark hint fixed, card from elsewhere moves the Tab stop, ringOf comment added. Ruled out: behaviour.spec keeps its own ringOf so the test does not borrow the code under test; the three arrow-key handlers differ (wrap or stop, keys, elements) and have no defect; flagTitle on resize reads one or two elements.
<!-- SECTION:NOTES:END -->
