---
id: TASK-77
title: 'engine.py: sidereal places mix a true place with a mean ayanamsa'
status: Done
assignee: []
created_date: '2026-12-27T16:45:28Z'
updated_date: '2026-12-27T19:41:29Z'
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
- [x] #1 Sidereal places in engine.py agree with sidereal places asked of Swiss Ephemeris directly
- [x] #2 The comment in ingresses is right after the change
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-12-27 EST: ayanamsa() now asks Swiss Ephemeris for the ayanamsa with nutation. Measured on 1100 dates over 293 years: the old places were up to 18.6 arcseconds off, the new ones agree with FLG_SIDEREAL to 0.00001 arcseconds for every body, the Ascendant and the Midheaven. Sign changes move with it: the Sun's by about 4 minutes in 2027, Saturn's by 44 and 61. The bounds in the INGRESS_WALK_STEP comment were measured again. The callers (natal, eclipses, year, MCP) all go through ayanamsa().
<!-- SECTION:NOTES:END -->
