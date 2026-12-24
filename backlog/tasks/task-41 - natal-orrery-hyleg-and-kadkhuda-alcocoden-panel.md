---
id: TASK-41
title: 'natal-orrery: hyleg and kadkhuda (alcocoden) panel'
status: In Progress
assignee: []
created_date: '2026-12-24T13:57:57Z'
labels: []
dependencies: []
priority: high
ordinal: 41000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The Persian/Hellenistic longevity technique, as the counterpart of the Ayurdaya panel (natal-orrery/src/jyotish/ayurdaya.js). Shown as the texts' arithmetic, not a prediction; hidden in public mode; needs a birth time. It sits with the Hellenistic techniques, not in the Jyotish tab.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Every rule is taken from a source that was read, and the panel cites it
- [ ] #2 Candidates are listed in the order tested, each with what passed or failed
- [ ] #3 The kadkhuda is named with the reason it was chosen
- [ ] #4 Where the authors disagree, the variants are offered side by side or by a switch
- [ ] #5 Years are shown as arithmetic, with each addition and subtraction; no date of death
- [ ] #6 Hidden in public mode; asks for a birth time when it is missing
- [ ] #7 Tests use a made-up chart; the panel meets WCAG AA in both themes
<!-- AC:END -->
