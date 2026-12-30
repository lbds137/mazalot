---
id: TASK-117
title: >-
  cloud suite: the pre-push stamp runs pytest only, not the natal-orrery checks
  CI runs
status: To Do
assignee: []
created_date: '2026-12-30T03:28:40Z'
labels: []
dependencies: []
priority: medium
ordinal: 117000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
On #257 check/whose-you-are.js failed in CI (natal-orrery-fresh) after a green cloud run and green local browser specs: .claude/cloud/suite.md runs tests/ only. Run the freshness job's node checks in the cloud suite, or before push.
<!-- SECTION:DESCRIPTION:END -->
