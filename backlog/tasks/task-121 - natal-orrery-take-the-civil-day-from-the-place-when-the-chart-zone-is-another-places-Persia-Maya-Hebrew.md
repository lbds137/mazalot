---
id: TASK-121
title: >-
  natal-orrery: take the civil day from the place when the chart zone is another
  place's (Persia, Maya, Hebrew)
status: Done
assignee: []
created_date: '2026-12-30T20:42:26Z'
updated_date: '2026-12-30T21:47:12Z'
labels:
  - natal-orrery
dependencies: []
priority: medium
ordinal: 121000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
A public file says UTC. persia.js compares the sunrise and birth day in the chart zone; maya.js and hebrew.js take the day the same way, so the day can be wrong. Mahabote (src/world/more-world.js) has the zone-fit rule to share, as planetaryHours does in src/chart/chart.js. Found by the PR #271 review.
<!-- SECTION:DESCRIPTION:END -->
