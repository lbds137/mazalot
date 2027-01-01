---
id: TASK-127
title: 'natal-orrery: Your chart in plain words, a whole-chart reading in Simple'
status: To Do
assignee: []
created_date: '2027-01-01T20:09:51Z'
updated_date: '2027-01-01T20:13:28Z'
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

Lammy detail 2027-01-01 via Pixelbook: the panel should explain how things relate instead of listing data points, so a newcomer gets a general reading. The existing Reading panel (src/panels/reading.js) already goes planet by planet but is said to read like three word lists glued together (check at design time). Page order: short summary of the whole person; Sun, Moon and rising; the other planets; the three to five strongest links; what pulls against what. No jargon, and a small why does it say this under each part. Tone: a heading with the placement, then two to four short concrete sentences said to you, then a paragraph for each link headed like Linked to Saturn (tension). A made-up example of the shape (Pixelbook's, not from any real chart): Moon in Taurus, 2nd house. You settle when life is steady. Good food, your own things and money put by calm you more than talking does.
<!-- SECTION:NOTES:END -->
