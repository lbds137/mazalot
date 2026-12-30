---
id: TASK-119
title: >-
  natal-orrery: untimed planetary return and life-cycle dates are exact days
  from a noon guess
status: Done
assignee: []
created_date: '2026-12-30T15:18:13Z'
updated_date: '2026-12-30T18:06:51Z'
labels:
  - natal-orrery
dependencies: []
priority: medium
ordinal: 119000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Measured 2026-12-30 on a made-up untimed date (1985-06-13, UTC), Pro > Returns, birth hour 00:00 against 23:59: planetary return and life-cycle dates move by 1 to 3 days (the Mercury 2014 triple pass, May 27 to May 30 and Jun 19 to Jun 16); the noon render prints them as exact days under the general no-birth-time warning. Pass counts did not change on that date; other dates were not tried. Lunar returns are already hidden for this reason. Open question for Lila: a note on the panel that these dates can be a few days out (recommended), month-only dates as for untimed progressed and Da Yun dates, or leave as is.
<!-- SECTION:DESCRIPTION:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Lila ruled 2026-12-30: keep exact days, with a note on the Returns panel. Shipped in 1.21.10. Measured on 600 made-up dates (birth hour 00:00 and 23:59 against noon): where the pass count stayed the same, no date moved more than 5.9 days; 159 of the 600 dates had at least one return whose pass count changed (a planet turning near the degree), so the note says that too.

Lila ruled 2026-12-30: keep the 1.21.10 Returns note wording as shipped, both sentences.
<!-- SECTION:NOTES:END -->
