---
id: TASK-33
title: >-
  natal-orrery: pin the new calendar and Jyotish arithmetic with pure-function
  checks
status: Done
assignee: []
created_date: '2026-12-21T23:20:48Z'
updated_date: '2026-12-22T02:36:21Z'
labels:
  - natal-orrery
dependencies: []
priority: medium
ordinal: 33000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
From the PR #99 review (test coverage): check/ has no test of the v5/v6 arithmetic. Pure functions to pin in the style of check/tz.js: mayaDay, pillar/cycOf and the BaZi day-pillar formula, karanaName, tithiName, KOTA_ZONE for both plans, specialNaks for the three Vainasika variants, ord. The reviewer's checked values: Maya 13.0.0.0.0 is 4 Ajaw 8 Kumk'u (G9, kin 160); BaZi day pillar for 2000-01-01 is wu-wu (JDN+49). Also a render-at-two-dates check for the Varshaphal year (the memo bug fixed in #99). Pairs with TASK-22 (DOM-less tier).
<!-- SECTION:DESCRIPTION:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Done as natal-orrery/browser/calendars.spec.mjs (7 tests on the page's own functions, through openInside). Expected values are published dates or hand-written rules. Six deliberately broken builds each fail exactly one test. No bug found in the arithmetic.
<!-- SECTION:NOTES:END -->
