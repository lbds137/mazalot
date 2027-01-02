---
id: TASK-132
title: 'natal-orrery: Horary house buttons show what changed and what each system does'
status: Done
assignee: []
created_date: '2027-01-02T02:17:27Z'
updated_date: '2027-01-02T02:35:42Z'
labels:
  - natal-orrery
dependencies: []
priority: high
type: enhancement
ordinal: 128500
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Horary house system buttons (Regiomontanus, Placidus, Whole sign) currently look like they do nothing because only the cusp line at the bottom and a few house numbers further down change. Show right beside the buttons what changed when switching systems (for example "Mars moved from the 10th to the 11th", plus any change to the house of the matter's sign/ruler), or say plainly that nothing changed for this question, and add one line explaining what each house system does. Made-up charts only.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Switching Horary house systems shows right beside the buttons what changed for the active question (moved planets and/or changed house-of-the-matter sign or ruler), or says plainly that nothing changed for this question
- [x] #2 A one-line plain-English description right beside the buttons explains what each Horary house system (Regiomontanus, Placidus, Whole sign) does
- [x] #3 Works cleanly in dark and light themes at phone and desktop widths with made-up charts only
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Source: GitHub issue #286 (Lammy), approved by Lila via Pixelbook 2027-01-01. Build order: first after #285 (before TASK-129).
<!-- SECTION:NOTES:END -->
