---
id: TASK-70
title: 'natal-orrery layout step 6: Together holds the pair'
status: Done
assignee: []
created_date: '2026-12-27T14:13:18Z'
updated_date: '2026-12-28T22:01:06Z'
labels: []
dependencies: []
priority: medium
ordinal: 70000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
A step of the approved four-place layout (Chart, Timing, Together, Library). Nothing is removed. Where a thing belongs: natal-orrery/WHERE-THINGS-GO.md. One place to pick the partner, On the wheel buttons on panels with a matching drawing, and Show this day on the wheel on dated rows. After step 4.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The partner is picked in one place
- [x] #2 A panel with a matching drawing and a dated row can each show it on the wheel
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-12-27 EST: the approved design for this step. The partner is picked above the wheel and again in the Synastry panel now, and the Synastry layer and the Synastry tab do not follow each other. The place Together has the only picker and draws both people on the wheel; comparing two people is then one press. Elsewhere the wheel never changes by itself: a panel with a matching drawing offers buttons after the words "On the wheel" (Now, for example: Transits, Progressions, Solar arc), and a dated row has "Show this day on the wheel". The date control holds one date and place, shared by the wheel and every Timing tool.

2026-12-27: the wheel buttons are in: On the wheel on Now (transits, progressions, solar arc), Progressed Moon, Returns and Synastry (synastry, composite, Davison); Show on wheel on transit dates, eclipses, muhurta nights (not when redacted) and electional moments (app/show-wheel.js). Open: the one partner picker (AC 1, waits for PR #216 to merge) and Show on wheel on the period tables (dasha, firdaria and the like).

2026-12-28: shipped. Picker at the top of Together panels (old tabs: over the wheel, else in the Synastry tab). Show on wheel on the period tables. Left without it on purpose: the folded Show all periods list (a press would close it), Bazi luck pillars, the great conjunctions and the other world calendars.
<!-- SECTION:NOTES:END -->
