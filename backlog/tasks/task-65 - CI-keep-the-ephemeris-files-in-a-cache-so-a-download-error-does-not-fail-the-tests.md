---
id: TASK-65
title: >-
  CI: keep the ephemeris files in a cache, so a download error does not fail the tests
status: To Do
assignee: []
created_date: '2026-12-27T13:48:10Z'
labels:
  - ci
dependencies: []
priority: medium
ordinal: 65000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
On 2026-12-27 the Python 3.11 job of PR 181 failed before any test ran: the host of sepl_18.se1 answered 503 six times in 25 seconds. The files are pinned by hash and never change, so the workflow could keep them with actions/cache (key: the hash list in .claude/cloud/setup.sh) and download only on a miss.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 A run with a warm cache downloads no ephemeris file, and the hashes are still checked
<!-- AC:END -->
