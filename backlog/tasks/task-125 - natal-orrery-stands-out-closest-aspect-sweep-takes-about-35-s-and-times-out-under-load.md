---
id: TASK-125
title: >-
  natal-orrery: stands-out closest-aspect sweep takes about 35 s and times out
  under load
status: To Do
assignee: []
created_date: '2027-01-01T19:59:49Z'
labels:
  - natal-orrery
  - flaky
dependencies: []
priority: low
ordinal: 125000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
stands-out.spec.mjs:118 (without a birth time the closest aspect is within its orb all day) ran 35-37 s per project on a quiet machine (2027-01-01, small phone and tablet both) and blew its timeout with retries at 1.1 min in the full-suite deck-job while the machine was at load 12 with three sessions testing - the only 2 failures of 1367. Flaky by load, green on rerun. If it recurs, split the day sweep or cut its work; do not raise the timeout.
<!-- SECTION:DESCRIPTION:END -->
