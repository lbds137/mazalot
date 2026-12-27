---
id: TASK-77
title: 'engine.py: sidereal places mix a true place with a mean ayanamsa'
status: To Do
assignee: []
created_date: '2026-12-27T16:45:28Z'
labels:
  - engine
  - accuracy
dependencies: []
priority: medium
ordinal: 77000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
`ayanamsa` in engine.py returns `swe.get_ayanamsa_ut`, which leaves nutation out, and it is taken from places of date that include it. This is the slip TASK-56 fixed on the page. Computed: 11.0 arcseconds on 2027-06-01, up to 19. The comment in `ingresses` measures the difference without naming it. The fix proposed is `get_ayanamsa_ex_ut`: check its flags, and every caller, before changing it.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Sidereal places in engine.py agree with sidereal places asked of Swiss Ephemeris directly
- [ ] #2 The comment in ingresses is right after the change
<!-- AC:END -->
