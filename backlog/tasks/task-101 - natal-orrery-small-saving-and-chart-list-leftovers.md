---
id: TASK-101
title: 'natal-orrery: small saving and chart-list leftovers'
status: Done
assignee: []
created_date: '2026-12-28T03:18:02Z'
updated_date: '2026-12-28T05:56:34Z'
labels: []
dependencies: []
priority: low
ordinal: 101000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Found while fixing saving (PR #215), not fixed there. (1) Deleting a chart leaves its devmap, chakramap and bzsex entries in the browser. (2) Editing a chart in the form drops its redact flag (old behaviour). (3) After Keep both, two charts with the same name and date look the same in the picker. From reading the code, not reproduced: (4) the 'Another tab had removed this chart' sentence can be added to a later, unrelated save message after a refused save was replayed (PUT_BACK); (5) Try saving again replaces an unreadable devmap value with an empty one.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Each of the five is fixed, or reproduced and ruled out with the reason recorded
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
PR #215 review lows (comment on the PR), added 2026-12-27. Do them in the next PR that touches saving, not in one of their own. In the Deck session's order: (a) findings 2+3, Try saving again probes with a throwaway key and claims success only for the setting key that failed; (b) finding 6, do not take over the other tab's chart while someone types in the empty first form (typing() in render); (c) findings 1+7, clear PUT_BACK at the start of chartsSave and drop the leading space in the message; (d) finding 10, the missing tests (commitRectSec, clock-ok, edit form beside another tab's note, partner import with a taken name). Also worth taking: finding 4, a Cancel import button in the same-name question, with Escape mapped to it. Finding 8 is this card already. Findings 5 and 9 only if already in those lines.

Items 1, 2, 4 and 5 fixed with tests. Item 3 ruled out for the chart picker, which already numbered them on the unfixed page (chartLabels); the header partner list shows names only (on TASK-55). Also found and fixed: import dropped devmap and chakramap from a redact-marked Full export. Removing a chart now removes its settings, so a put-back from another tab says they are gone. Review findings done: 1+7, 2+3, 4, 6, 8, and finding 10's tests for commitRectSec and the edit form (clock-ok was already covered in behaviour.spec). Skipped: 5 and 9 (not in the changed lines), and finding 10's partner import test, since no caller passes asPartner (on TASK-55).
<!-- SECTION:NOTES:END -->
