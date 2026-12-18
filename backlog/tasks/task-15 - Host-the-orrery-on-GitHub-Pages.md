---
id: TASK-15
title: Host the orrery on GitHub Pages
status: In Progress
assignee: []
created_date: '2026-12-17T17:13:00Z'
updated_date: '2026-12-18T14:35:40Z'
labels:
  - reports
  - ci
dependencies:
  - TASK-1
priority: medium
ordinal: 15000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Publishing landed 2026-12-18: the repo is public, and PR #33 shipped the SHA-pinned Pages workflow (build_type workflow; the page deploys on pushes to main). The pre-public items — keyboard-reachable list rows, no third-party fetch, a visible AGPL source link — shipped 2026-12-17 (738c4d5). Remaining before it goes live: check on the live URL the birth form, saving and reloading a chart, Export/Import, and phone width. PR #33's round-1 review carried five lows (deploy-freshness check, push-path scoping, job-level permissions, persist-credentials, exact pin comments) — in docs/local/next-pr-lows.md.
<!-- SECTION:DESCRIPTION:END -->
