---
id: TASK-37
title: >-
  Natal orrery: conception chart (adhana), marked as an estimate (GitHub issue
  124, idea 2)
status: In Progress
assignee: []
created_date: '2026-12-23T03:15:56Z'
updated_date: '2026-12-23T04:18:28Z'
labels: []
dependencies: []
priority: medium
ordinal: 37000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Nevae's suggestion, GitHub issue #124: the Trutine of Hermes. Moon at conception on the birth Ascendant (waxing birth Moon) or Descendant (waning); the conception Ascendant or Descendant on the birth Moon's degree; the date nearest 273 days before birth, earlier or later by whether the birth Moon was above the horizon. Advanced panel. Check the rule against a published source before building.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The Moon condition is solved first and fixes the date; the search for the rising degree never moves the Moon; the panel shows how far off each condition is
- [x] #2 The panel says the Moon and rising sign come from the rule, and does not present their sign, nakshatra or gana as findings
- [x] #3 The date reads as an estimate, and the method note names the Hermetic rule and says Varahamihira's differs
- [x] #4 A chart without a birth time gets the "needs the birth time" note, as in the other Jyotish panels, and no date
- [ ] #5 Lila has seen the pictures, phone included, before it goes live
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Rule checked 2026-12-22, before building:
- Principle: Ptolemaeus Arabus et Latinus, work 42 (https://ptolemaeus.badw.de/work/42), the Trutina Hermetis, tied to verse 51 of the Centiloquium.
- Direction (Bailey/Sepharial's four orders, https://www.rosicrucian.com/zineen/pamen034.htm, page read 2026-12-22): Moon above the horizon and waxing 273 - x days; above and waning 273 + x; below and waxing 273 + x; below and waning 273 - x.
- So the direction needs BOTH the horizon and the phase; the issue's wording names only the horizon. In 20,000 random cases the four orders equal "the nearest pass of the Moon over the target to its birth place", so taking the pass nearest day 273 gives the same answer.
- Bailey adds a 14-day variant for irregular epochs: leave it out, and say so.
<!-- SECTION:NOTES:END -->
