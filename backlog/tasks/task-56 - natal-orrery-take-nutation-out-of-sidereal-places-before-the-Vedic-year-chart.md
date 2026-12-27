---
id: TASK-56
title: 'natal-orrery: take nutation out of sidereal places before the Vedic year chart'
status: To Do
assignee: []
created_date: '2026-12-27T07:39:30Z'
labels:
  - natal-orrery
  - accuracy
dependencies: []
priority: high
ordinal: 56000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The page subtracts a mean ayanamsa from places that still include nutation, and its J2000 constant (23.85306) is the value with nutation (Swiss Ephemeris: mean 23.85709, with nutation 23.85322). Over 2000 random births the year chart moment was off by 5 minutes in the median and 14 at most; the year lagna was in another sign in 95. The example chart prints Pisces where the corrected moment gives Aries. Vimshottari dates and the Varsha Narayana dasha inherit the slip. In the same panel a neutral planet scores 0, below an enemy, in three of the five strengths (pvBala), which can change the lord of the year.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Sidereal places and the ayanamsa treat nutation the same way, checked against Swiss Ephemeris
- [ ] #2 The example chart year lagna agrees with Swiss Ephemeris
- [ ] #3 A neutral planet scores between a friend and an enemy
<!-- AC:END -->
