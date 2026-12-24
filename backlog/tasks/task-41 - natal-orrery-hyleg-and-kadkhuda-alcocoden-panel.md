---
id: TASK-41
title: 'natal-orrery: hyleg and kadkhuda (alcocoden) panel'
status: Done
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
- [x] #1 Every rule is taken from a source that was read, and the panel cites it — sources read raw this session (Ptolemy III.10 Robbins, Dorotheus III.1–2 Pingree/Houlding, Valens III Riley PDF, Lilly CA CIV); `docs/local/hyleg-sources-greek.md` records them and the panel's method note cites each (PR #144, four review rounds)
- [x] #2 Candidates are listed in the order tested, each with what passed or failed — the candidates table, both walks, `ok` = reached and accepted (pinned by the inside spec)
- [x] #3 The kadkhuda is named with the reason it was chosen — the kadkhuda section names the star and its reason under both authors
- [x] #4 Where the authors disagree, the variants are offered side by side or by a switch — the Ptolemy/Dorotheus chip switch; Valens's schemes shown as arithmetic beside each other
- [x] #5 Years are shown as arithmetic, with each addition and subtraction; no date of death — the kv card shows each term; the no-date regex is pinned by a browser test
- [x] #6 Hidden in public mode; asks for a birth time when it is missing — redact-first guard order, pinned by a browser test at all four sizes
- [x] #7 Tests use a made-up chart; the panel meets WCAG AA in both themes — made-up fixtures only (a test pins the example label); existing classes only, contrast suite green in both themes
<!-- AC:END -->
