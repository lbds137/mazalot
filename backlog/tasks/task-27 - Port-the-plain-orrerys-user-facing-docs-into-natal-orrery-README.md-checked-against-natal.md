---
id: TASK-27
title: >-
  Port the plain orrery's user-facing docs into natal-orrery/README.md, checked
  against natal
status: To Do
assignee: []
created_date: '2026-12-21T21:20:21Z'
labels:
  - orrery
  - natal-orrery
  - docs
dependencies: []
priority: medium
ordinal: 27000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
TASK-25 cutover deleted orrery/README.md. It held user-facing parts nobody arriving from the Pages URL will find in git history: the chart file format spec (format/version/birth/notes keys and validation), accuracy notes (Placidus polar fallback, osculating Lilith error bounds, solar-return year edge cases), unknown-birth-time behaviour, place-list scope (min population, GeoNames main names, Can't find your town), phone layout. Recover with: git show <commit before the cutover merge>:orrery/README.md. Do NOT paste: check each claim against the natal page first (natal has more layers, different Lilith numbers per TASK-26, an optional AI reading that makes network calls). natal-orrery/README.md is currently a source map only. Found by the claude-review of PR #92.
<!-- SECTION:DESCRIPTION:END -->
