---
id: TASK-52
title: 'natal-orrery: land Nevae''s #166, the page under 2 MB'
status: Done
assignee: []
created_date: '2026-12-26T04:49:36Z'
updated_date: '2026-12-26T05:35:28Z'
labels: []
dependencies: []
priority: high
ordinal: 52000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Review, merge on Lila's yes, release. Fork PR lbds137/mazalot#166. Lila 2026-12-25: review and release tonight.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Reviewed and posted
- [x] #2 Merged on Lila's yes
- [x] #3 Built page keeps the world-atlas (ISC) line: the new comment filter drops it
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Reviewed (every town identical to main, opens offline, load 1013->744 ms on a phone profile); merged on Lila's yes as 6e0a6eb. AC 3 goes in the release PR: add ISC to the comment keep pattern in build.mjs.

ISC and public domain added to the comment keep pattern in the 1.17.0 release PR.
<!-- SECTION:NOTES:END -->
