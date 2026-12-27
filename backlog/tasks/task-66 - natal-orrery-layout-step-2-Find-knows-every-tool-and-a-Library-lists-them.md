---
id: TASK-66
title: 'natal-orrery layout step 2: Find knows every tool, and a Library lists them'
status: Done
assignee: []
created_date: '2026-12-27T14:13:16Z'
labels: []
dependencies: []
priority: high
ordinal: 66000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
A step of the approved four-place layout (Chart, Timing, Together, Library). Nothing is removed. Where a thing belongs: natal-orrery/WHERE-THINGS-GO.md. Add a Find entry for each dasha and for each tool inside a long panel, with a place to scroll to (src/app/find.js). Show the same index, with the plain lines, as a Library tab (src/panels/plain-words.js).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Every dasha and every tool inside a long panel has a Find entry that opens it in view
- [x] #2 The Library lists every tool with its plain line, by tradition or by purpose
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-12-27 EST: one table, `natal-orrery/src/app/tools.js`, feeds Find and the Library tab; the 49 dashas come from the `DX_*` tables. Row ids (`tab:panel#Heading`, `dasha:key`) are stable, for the pins of TASK-67. The page grew by about 13 KB and stands at 1.97 of the 2 MB limit, so about 26 KB is left for the later layout steps. The walk over every row found a cache name shared by Varshaphal and Tripataki, fixed here with a test.
<!-- SECTION:NOTES:END -->
