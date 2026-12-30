---
id: TASK-117
title: >-
  cloud suite: the pre-push stamp runs pytest only, not the natal-orrery checks
  CI runs
status: Done
assignee: []
created_date: '2026-12-30T03:28:40Z'
updated_date: '2026-12-30T04:00:37Z'
labels: []
dependencies: []
priority: medium
ordinal: 117000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
On #257 check/whose-you-are.js failed in CI (natal-orrery-fresh) after a green cloud run and green local browser specs: .claude/cloud/suite.md runs tests/ only. Run the freshness job's node checks in the cloud suite, or before push.
<!-- SECTION:DESCRIPTION:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
natal-orrery/check/all.sh runs the natal-orrery-fresh job's checks; .claude/cloud/suite.md runs it as tier suite-orrery.rc; tests/test_orrery_checks.py keeps its list equal to ci.yml's. Seen red locally: a failing check, a committed stale dist, no node.
Ruled out for the stamp: natal-orrery-browser (the full suite takes about 27 min on the dev machine; run it with npx playwright when the page changes) and natal-orrery-asteroids (needs the asteroid files; only build-asteroids.py and its data change its result).
<!-- SECTION:NOTES:END -->
