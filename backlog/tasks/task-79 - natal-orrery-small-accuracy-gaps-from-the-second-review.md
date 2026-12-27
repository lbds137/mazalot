---
id: TASK-79
title: 'natal-orrery: small accuracy gaps from the second review'
status: Done
assignee: []
created_date: '2026-12-27T16:45:30Z'
updated_date: '2026-12-27T20:23:21Z'
labels:
  - natal-orrery
  - accuracy
dependencies: []
priority: low
ordinal: 79000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
1. Rounding at a sign border: `fmt(59.995)` prints 00 degrees 00 minutes Gemini while the sign is Taurus (src/chart/chart.js, src/app/01-state-and-chart.js); about 1 point in 3,600. Round down. 2. No note on Old Style dates (src/app/05-chrome-form-boot.js): a birth in Russia before 1918 or Greece before 1923, entered as recorded, is 12 to 13 days off. 3. `solarReturn` (src/chart/chart.js) mislabels the year for births around 1 January: for a 1990-01-01 03:00 UT birth "2024" gives 31 December 2024. 4. src/jyotish/v5-common.js marks the nodes as always retrograde, the true node too, which does move forward at times. 5. The page defaults to the true node and a dasha year of 365.2422 days, the command-line tools to the mean node and 365.25: say so where a reader can compare them.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Each of the five is fixed or ruled out with a reason
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
1 fixed: E.fmt cuts to the minute and second, and posShort is built from it. 2 fixed: a note in the birth form, with the first New Style day of each country. 3 fixed: the return is searched near the birthday; the Vedic year charts share runningYear. 4 ruled out: the traditional rule counts Rahu and Ketu as always retrograde, no retrograde mark is shown for them, and the Kota method note says they walk the other way; a code comment says so. 5 fixed: natal-orrery/README.md gives both differences. Also the review lows of PR #200 in eclipses.py and engine.py; the sweep test stays as it is, at under a second a case.
<!-- SECTION:NOTES:END -->
