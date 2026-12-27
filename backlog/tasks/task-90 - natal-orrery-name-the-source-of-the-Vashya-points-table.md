---
id: TASK-90
title: 'natal-orrery: name the source of the Vashya points table'
status: Done
assignee: []
created_date: '2026-12-27T18:31:31Z'
updated_date: '2026-12-27T20:46:43Z'
labels:
  - natal-orrery
  - jyotish
dependencies: []
priority: low
ordinal: 90000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
src/jyotish/kuta-core.js:8. The row and the column of the wild signs look transposed against the table the reviewer remembers, and human to insect is 0 where that table has 1. The reviewer was not sure, and published tables differ. Find the source, then either correct the table or name the source in the note.

From the second accuracy review of 2026-12-27 (read at fa95266, made-up births). Not run again when this card was filed: repeat the check first.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The table matches a source that was opened, and the note names it
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Searched on 2026-12-27: three websites (one of them astroyogi.com) are reported to print one table, bride in rows and groom in columns: four-footed 2 1 1 1.5 1, human 1 2 1.5 0 1, water-born 1 1.5 2 1 1, forest 0 0 0 2 0, insect 1 1 1 0 2. It differs from the page in more cells than the review named, and none of them names a text. Read from a search summary, not opened. A printed source is still needed.

Opened: Muhurta Chintamani 6.23 with the Piyushadhara, Kedar Datt Joshi's edition, pp. 331-332 (archive.org scan). The points are said to hold alike for bride and groom, and the human signs rule every sign but Leo, so human with insect is 1, as in the book's own table. The page's table now equals the five-group table at vedicguruji.co.in; two cells changed (human-insect 0 to 1, forest-four-footed 0.5 to 0). The rows were not transposed. The book's own table has four groups and other points; the source list says so.
<!-- SECTION:NOTES:END -->
