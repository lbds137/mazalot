---
id: TASK-94
title: 'natal-orrery: remove the old row of tabs'
status: To Do
assignee: []
created_date: '2026-12-27T23:29:10Z'
updated_date: '2026-12-31T02:16:55Z'
labels: []
dependencies: []
priority: low
ordinal: 94000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The four places (TASK-68) leave the old tabs choosable in the menu for one release. Trigger: the release after the one that ships the four places. Removes the Layout switch, the tabs render path, navMode in browser/helpers.mjs, and moves the old specs to the places layout (they still run in tabs mode).
<!-- SECTION:DESCRIPTION:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-12-28, trigger made checkable (Lila, relayed): 1.19.0 ships the four places once TASK-64 and TASK-102 are merged, the panels of issue #230 are then 1.20.0, and this card follows once 1.20.0 has been live for a while. Check on 2027-01-11: if 1.20.0 has been tagged for at least 7 days, start it.
2026-12-29, Lila: keep the 2027-01-11 check; do not remove the tabs early.

2026-12-30, from TASK-55: two old-tabs-only lines go with this removal. jyotish/kuta.js says the Kuja note is 'under Doshas'; relWho() (app/04-tabs-render-events.js) and panels/alfonsine.js keep two picker conditions in step.
<!-- SECTION:NOTES:END -->
