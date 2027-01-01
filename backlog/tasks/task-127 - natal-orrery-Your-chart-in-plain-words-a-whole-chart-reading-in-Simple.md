---
id: TASK-127
title: 'natal-orrery: Your chart in plain words, a whole-chart reading in Simple'
status: To Do
assignee: []
created_date: '2027-01-01T20:09:51Z'
labels:
  - natal-orrery
dependencies: []
priority: high
type: feature
ordinal: 127000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Lammy build order place 4, shown in Simple: Your chart in plain words — each planet in its sign and house, how the planets link and what pulls against what, a short summary of the whole person, and every part with a why does it say this affordance. What exists today: src/panels/plain-words.js holds ONE everyday line at the top of each existing panel (a plain-language style precedent, not this panel); no whole-chart reading panel exists. The why affordance should hook the method-sources layer (src/data/method-sources-v6.js cites a source per method; TASK-61 and TASK-90 established that tables name the text they follow). Interpretation copy is new writing: cite sources like the other methods do. Made-up charts only in fixtures, tests and prompts.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Every reading line names the method or text behind it
- [ ] #2 Made-up charts only in fixtures, tests and prompts
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Source: Lammy list item 2a, via Lila via Pixelbook 2027-01-01.
<!-- SECTION:NOTES:END -->
