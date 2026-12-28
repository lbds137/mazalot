---
id: TASK-72
title: 'natal-orrery: keep the page under 2 MB through the layout steps'
status: Done
assignee: []
created_date: '2026-12-27T15:07:32Z'
updated_date: '2026-12-28T03:14:05Z'
labels: []
dependencies: []
priority: medium
ordinal: 72000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
`check/static.js` fails a page of 2,000,000 bytes or more. After TASK-66 the page has about 1,974,000, so about 26 KB is left for TASK-67 to TASK-71; TASK-66 alone took 13 KB. The old tabs stay beside the new places for one release, so their code cannot make room before that. Measure what the packed town list, the star tables and the method notes take, and save there before a step runs out. Raising the limit is the owner's decision.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The size of each large part of the page is listed
- [x] #2 TASK-67 to TASK-71 fit under the limit, or the owner has decided on another one
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Built 2026-12-27. The tables of `src/data/` other than the town list go into the page as one packed text, `src/data/tables.b64`, read by the reader the town list already had. The page went from 1,974,727 bytes to 1,909,959: 64,768 saved, 90,041 left under the limit.

| Part of the page, before | Bytes |
|---|---|
| Town list (already packed) | 339,282 |
| `jyotish/` | 333,828 |
| `app/` | 322,175 |
| `panels/` | 280,376 |
| Fonts | 235,038 |
| Astronomy Engine | 116,485 |
| Tables now packed (nine files) | 110,683 → 45,708 packed |
| `world/` | 79,758 |
| `western/` | 65,153 |
| `chart/` | 44,921 |
| `app.css` | 43,724 |

Code sizes are without whole-line comments, as in the page. TASK-66 took 13 KB; five more steps of that size would take 65 KB, so they should fit. That is an estimate, and criterion 2 stays open until TASK-71 lands.

If more room is needed (approximate, not built): indentation 22 KB, trailing `//` comments 11 KB, CSS comments 3 KB. Packing the engine would save about 54 KB, but the page would have to run code from a string.

2026-12-27 EST: with TASK-67 the page has 1937037 bytes, against 1,934,920 before it.

2026-12-27 EST: with TASK-68 built the page is 1954142 bytes; the rest of the 2,000,000 is for TASK-69, 70, 71 and 93.

After TASK-69: natal-orrery/dist/Natal_Orrery.html is 1,967,606 bytes (from 1,959,481).

2026-12-27: main after TASK-69 is 1,977,075 bytes; TASK-96 (almanac fixes) makes it 1,978,050. PR #212, open, adds 9,047 on its own base.

2026-12-27, relayed by the Deck session from the owner (22:00 EST): 'if we need to exceed 2 megabytes, it's not the end of the world. That's my personal opinion, at least.' How to apply (the Deck session's reading): 2 MB stays the aim; no fix or planned feature is cut, and no readable code is squeezed, only to stay under it. When a change really does not fit, ask the owner for the new number and tell the contributor why in that PR. main is 1,987,100 bytes (about 942,000 with gzip -9). The check in check/static.js is unchanged until then.

2026-12-27: the owner set the limit to 3 MB (22:08 EST, relayed by the Deck session), which replaces the note above. Keep the page as lean as is comfortable; ask for a new number when the limit starts to get in the way of the work. check/static.js and the README say 3 MB from the TASK-97 follow-up; main was then 1,987,100 bytes, and 1,989,116 with that change.
<!-- SECTION:NOTES:END -->
