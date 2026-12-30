---
id: TASK-114
title: >-
  natal-orrery: a group chart averages spread places without saying so (Davison
  longitude, composite closest aspect)
status: Done
assignee: []
created_date: '2026-12-30T00:43:35Z'
updated_date: '2026-12-30T01:09:32Z'
labels:
  - natal-orrery
dependencies: []
priority: medium
ordinal: 114000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
From the review of #253 (contributor PR, merged as is). (1) A group Davison takes the mean direction of the birthplaces' longitudes (davisonOf in 02-layers.js drops circleMean's agree). With birthplaces spread round the globe that longitude is near-arbitrary and it decides the lagna and houses; say so when agree is below AGREE_LOW. (2) The group composite overview's Closest aspect (compositeOverview) can use a point the same card lists as too spread out to average well; skip those points or mark them. Both found by reading the code, not run.
<!-- SECTION:DESCRIPTION:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Shipped with TASK-114's PR: panel-top note on a group Davison with timed charts when birthplace longitudes agree below AGREE_LOW; Closest aspect skips the spread-out points.
<!-- SECTION:NOTES:END -->
