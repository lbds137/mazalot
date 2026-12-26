---
id: TASK-47
title: 'natal-orrery: carried review lows from PR #154 (cells guard)'
status: Done
assignee: []
created_date: '2026-12-25T02:57:32Z'
updated_date: '2026-12-26T21:02:21Z'
labels: []
dependencies: []
priority: low
ordinal: 47000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Three lows from the 2026-12-24 claude-review of PR #154 (merged 351a6dd), all judged acceptable-for-a-check-script there and carried. (1) The one-line guard in check/cells.js can be fooled when a wrapped function's first line happens to end in '}' — a stricter version would parse the cut itself. (2) CRLF line endings or a trailing comment after either one-liner would make the guard's message misleading (repo is LF-only today). (3) Wording: the diamond test comment still says 'dies with this page' where the finally makes the restore unconditional. Ride the next PR touching check/cells.js or the diamond test.
<!-- SECTION:DESCRIPTION:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Fixed all three PR #154 lows (parse-based cutOneLine guard in check/cells.js handling CRLF, trailing comments, EOF, and wrapped lines ending in '}'; reworded inside.spec.mjs:183 comment). Also folded PR #168 low (hoisted/tightened KEEP_COMMENT in build.mjs and pinned attribution/licence comments in check/static.js) and PR #169 round-2 lows (documented natal out.ay in 02-layers.js return/lunar, pinned L.ay === ay in inside.spec.mjs timing test, commented T.CHARTS.splice(1) ordering).
<!-- SECTION:NOTES:END -->
