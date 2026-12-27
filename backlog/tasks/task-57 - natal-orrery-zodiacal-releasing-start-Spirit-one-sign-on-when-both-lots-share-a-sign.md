---
id: TASK-57
title: >-
  natal-orrery: zodiacal releasing, start Spirit one sign on when both lots
  share a sign
status: Done
assignee: []
created_date: '2026-12-27T07:39:31Z'
updated_date: '2026-12-27T13:43:54Z'
labels:
  - natal-orrery
  - accuracy
dependencies: []
priority: high
ordinal: 57000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Valens (Anthology IV) starts Spirit from the next sign when the Lots of Fortune and Spirit fall in one sign; the page starts from the shared sign. About 1 birth in 12 (486 of 6000 random births), and the whole Spirit timeline moves. The panel also names Brennan, whose book was not opened: fix it, or label it.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 With both lots in one sign, Spirit starts one sign on, or the panel says that it does not follow Valens here
- [x] #2 A test pins one invented chart of this kind
- [x] #3 The source line that names Brennan is dropped, or his book was opened and agrees
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
zrStart() (src/panels/releasing-chara.js) gives the starting sign to both the panel and the time-lord line. It applies to Spirit only; peaks still count from Fortune's real sign, and the lead line names the Lot's real sign and says why the periods start one sign on. The Brennan line was dropped from this panel's sources; the same book is named for profections, which is a line on TASK-61. Test: an invented birth with both lots in Aquarius, one with them apart, and Fortune's own periods.
<!-- SECTION:NOTES:END -->
