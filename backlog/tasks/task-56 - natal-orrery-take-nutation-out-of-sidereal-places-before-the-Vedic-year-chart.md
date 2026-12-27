---
id: TASK-56
title: 'natal-orrery: take nutation out of sidereal places before the Vedic year chart'
status: Done
assignee: []
created_date: '2026-12-27T07:39:30Z'
updated_date: '2026-12-27T13:40:53Z'
labels:
  - natal-orrery
  - accuracy
dependencies: []
priority: high
ordinal: 56000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The page subtracts a mean ayanamsa from places that still include nutation, and its J2000 constant (23.85306) is close to the value with nutation (Swiss Ephemeris: mean 23.85709, with nutation 23.85322). Over 2000 random births the year chart moment was off by 5 minutes in the median and 14 at most; the year lagna was in another sign in 95. The example chart prints Pisces where the corrected moment gives Aries. Vimshottari dates and the Varsha Narayana dasha inherit the slip. In the same panel a neutral planet scores 0, below an enemy, in three of the five strengths (pvBala), which can change the lord of the year.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Sidereal places and the ayanamsa treat nutation the same way, checked against Swiss Ephemeris
- [x] #2 The example chart year lagna agrees with Swiss Ephemeris
- [x] #3 A neutral planet scores between a friend and an enemy
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Both halves ship together because both can change the lord of the year. The ayanamsas (Lahiri, Raman, KP, Surya Siddhanta) now include nutation, like the longitudes they are taken from; True Chitra already did. The mean node, mean Lilith, the planetary apogees and the fixed stars gained nutation in the tropical zodiac, or the change would have moved the slip into them. check/sidereal.js holds the Sun, Moon, Ascendant, mean node and mean Lilith to Swiss Ephemeris at 76 moments of large nutation (the engine before the change fails it), and a browser test holds four year returns of the example chart and their rising signs. Friend, neutral and enemy count 3/4, 1/2 and 1/4 of the full part, after M. S. Mehta, so the friend's step rose too. Mehta's own drekkana table is not used; that is a line on TASK-61.
<!-- SECTION:NOTES:END -->
