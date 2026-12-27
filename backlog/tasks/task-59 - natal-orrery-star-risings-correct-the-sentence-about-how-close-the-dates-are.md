---
id: TASK-59
title: 'natal-orrery: star risings, correct the sentence about how close the dates are'
status: Done
assignee: []
created_date: '2026-12-27T07:39:32Z'
updated_date: '2026-12-27T13:48:10Z'
labels:
  - natal-orrery
  - accuracy
dependencies: []
priority: low
ordinal: 59000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The panel says bright stars agree with the Swiss Ephemeris model to a day or two. In the comparison in check/ the median is 1 day and the worst 8.9. Proposed: "Usually within two days of the model, sometimes a week."
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The sentence covers the worst case the check finds
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
The note now says usually within two days, sometimes a week or more; the check's worst case is 8.9 days.
<!-- SECTION:NOTES:END -->
