---
id: TASK-49
title: 'natal-orrery: a check script reproducing the Whose-you-are rate counts'
status: To Do
assignee: []
created_date: '2026-12-25T18:13:37Z'
updated_date: '2026-12-25T18:24:47Z'
labels:
  - tooling
dependencies: []
priority: low
ordinal: 49000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Found by the PR 159 claude-review (PASS, 2026-12-25): the question-4 rate figures in Whose you are (HOLD_RATE, HOLD_SOUL_ALONE in natal-orrery/src/jyotish/whose-you-are.js) are presented as counted on 20,000 made-up births 1950-2010, but no check script in the repo regenerates any of them; the browser test pins only the rendered text. The older HOLD_RATE figures never had one either, so this is not a regression. A check/ rule file like check/kuta.js would pin the counts against the code.
<!-- SECTION:DESCRIPTION:END -->
