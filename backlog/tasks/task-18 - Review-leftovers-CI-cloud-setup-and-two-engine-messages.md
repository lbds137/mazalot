---
id: TASK-18
title: 'Review leftovers: CI, cloud setup and two engine messages'
status: To Do
assignee: []
created_date: '2026-12-17T20:11:00Z'
labels:
  - review-lows
dependencies: []
priority: low
ordinal: 18000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Small leftovers from reviews of merged PRs, gathered here so they are visible. The lines were copied from the carried-lows list on 2026-12-17 and not re-checked against the code.

How to use it: a PR that touches one of these areas can take any of its lines. Tick a line when it ships (add the PR number) or when it is declined (add the reason). Check the line against the code first; a line marked "not confirmed" needs that most. The task is done when every line is ticked.

- [ ] cloud setup: the venv-reuse path in .claude/cloud/setup.sh never checks the venv's Python version.
- [ ] cloud setup: a truncated ephemeris download passes the -s check; only se01181s.se1 gets a sha256 check (the wrappers have the same shape).
- [ ] CI: ci.yml runs the suite twice per PR push (push to ** plus pull_request); limit push to main unless branch runs are wanted.
- [ ] CI: after the first Monday run, confirm Dependabot picks up requirements-dev.txt.
- [ ] CI: assign-author.yml's ready_for_review trigger is redundant; drop it or say why it stays.
- [ ] CI (optional): a concurrency group on assign-author.yml.
- [x] engine: birth_sensitivity and sky_data catch any ChartError from hora and natal.py prints a fixed "circumpolar" phrase, so another failure is mislabelled; carry the reason through or add a CircumpolarError (PR #14) — both halves shipped in PR #15: CircumpolarError is the only downlabelled subclass, and any other hora failure carries its reason to the printers (hora_note) so the report survives with an honest note.
- [x] engine: _checked_polar_system prints the limit with .2f, which can round past the rejected latitude; use .3f or floor it (PR #14) — shipped in PR #15: the displayed limit floors to three decimals, pinned with a controlled obliquity.
- [ ] natal printer tests: nothing runs natal.main() through the hora_note day/hour line or the hour cell — only the circumpolar branch is smoked; add a unit test monkeypatching hora to raise a plain ChartError and checking the note in both spots (PR #15).
- [ ] natal printer: the raw ChartError text sits in a Markdown table cell — a | or newline breaks the table, the note repeats in every shifted row, and the day/hour line assumes the note ends with a period; short cell ("no hour (see note)"), full reason once (PR #15).
- [ ] engine: scan_events' docstring paragraph on FP truncation, guard exactness and the CLI guarantee is dense and wraps oddly ("A step that contains a station" breaks into a short line); reflow it (PR #19 round 1, cosmetic).
<!-- SECTION:DESCRIPTION:END -->
