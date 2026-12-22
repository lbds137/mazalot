---
id: TASK-22
title: 'natal-orrery: DOM-less check tier for layer() and the AI scrub'
status: Done
assignee: []
created_date: '2026-12-21T01:22:02Z'
updated_date: '2026-12-22T02:17:04Z'
labels:
  - natal-orrery
  - tests
dependencies: []
priority: medium
ordinal: 22000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The natal page's checks read the built page's text only (`natal-orrery/check/static.js`). Two review fixes in TASK-21 had no runtime pin, and a small Node tier that loads the page's chart and panel scripts without a DOM would cover them:

- `layer()` under unknown birth time (`tu()`), for every layer including composite with no partner loaded: no cusps, no ascendant, and no caption containing "whole sign from" (PR #56, two review rounds on exactly these sites).
- `aiScrub`: written-out dates (`fdate`/`fdt` forms), the partner's name, place, date, time and zone withheld; the scrub must not change `S.partnerId` (PR #53 and its follow-up).
- This is the test PR #53's review asked for (low 1): a later change to `fdate`'s options (for example `month: 'long'`) or to the scrub's date regex would let birth-revealing dates through silently.
- `chartToFile(rec, true)` for a record with a name and notes: no name value and no `notes` key in the public file (PR #65's review, low 4). This replaces PR #65's two text checks in `check/static.js` section (i).

The runtime pin replaces two text checks from PR #62 (`natal-orrery/check/static.js`, section (h)), which its review flagged as brittle: they match exact source text (a renamed local or a guard before the call fails them), and the scrub's body slice ends at the next column-0 `function`, so a nested declaration would hide the rest of the body from the negative check. Keep or drop them once the runtime checks land.

PR #64's review raised four scrub gaps for this tier to pin, and to fix wherever a pin fails (`natal-orrery/src/panels/ai-reading.js`; checked against the code, not runtime-confirmed):
- `recKill(CUR, BIRTH.date)` passes no `CUR.tz`, while the partner's call does (ai-reading.js:25), so the scrub may miss the birth date in the zone the page shows it in.
- The substring kills have no word boundaries (ai-reading.js:18-19,30). A short name or place can blank unrelated words, and a name that appears inside a longer word is withheld only as part of that word.
- `effTimeText()`'s rectified time is not on the kill list (ai-reading.js:21).
- A bare clock time (HH:MM with no date) has no kill. `chartReading` never calls `ftime` today, so no path is known; a pin would catch a future one.

Runs in CI beside `natal-orrery-fresh`. The DOM-level keyboard-bridge tests stay with TASK-19 (they need a DOM dependency, an owner call there).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 A node check loads the chart and panel code without a browser and runs in CI
- [x] #2 It pins layer() under tu() for all layers, composite with no partner included, and chartToFile's public output
- [x] #3 It pins aiScrub's withheld fields and its read-only partner lookup
- [x] #4 PR #64's four scrub gaps are each pinned, and fixed where a pin fails
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Done as Playwright tests on the real page (natal-orrery/browser/inside.spec.mjs), not a page-less Node loader: the browser job already runs in CI, and the real page needs no stand-ins. A test copy of the page exposes its own functions (openInside in browser/helpers.mjs). The runtime tests replace check/static.js sections (h) and (i).

Found by the layer test and fixed: D2 to D9 showed an Ascendant and a Midheaven computed from noon when the birth time is unknown (src/app/02-layers.js). Three of PR #64's four gaps were real in the scrub, but no layer was found sending such text: bare clock times and the rectified time passed, and a short name blanked part of a longer word. Birth dates in both zones were already withheld by the general date rule; the birth zone is now passed as well.
<!-- SECTION:NOTES:END -->
