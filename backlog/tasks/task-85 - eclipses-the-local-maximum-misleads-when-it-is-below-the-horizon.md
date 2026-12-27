---
id: TASK-85
title: 'eclipses: the local maximum misleads when it is below the horizon'
status: Done
assignee: []
created_date: '2026-12-27T18:31:28Z'
updated_date: '2026-12-27T20:05:50Z'
labels:
  - engine
  - accuracy
dependencies: []
priority: medium
ordinal: 85000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
eclipses.py:50-88 and the docstring of `EclipseLocal` in engine.py; the MCP fields local.max and magnitude carry the same values. At a made-up place 48.2N 16.4E, the lunar eclipse of 2025-03-14 prints 'max 06:11, umbral magnitude 0.03', which is the moment of moonset; the true magnitude is 1.18, and totality comes after moonset. The solar eclipse of 2026-08-12 prints a partial phase until 21:03 with sunset at 20:10. The docstrings say that Swiss Ephemeris zeroes that last contact; reported as wrong. TASK-18 fixed only the case of a negative altitude.

From the second accuracy review of 2026-12-27 (read at fa95266, made-up births). Not run again when this card was filed: repeat the check first.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 When rise or set is the best moment, the line says so and does not call it the maximum
- [x] #2 Phases outside rise and set are cut or marked, in the command line and in the MCP result
- [x] #3 The docstrings match what Swiss Ephemeris returns
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-12-27 EST: both cases repeated and confirmed at the card's made-up place. When the maximum is below the horizon, Swiss Ephemeris copies the time of rise or set into it; the new field max_at says which, and the command line prints 'best at moonset ...'. The solar search gives contacts below the horizon and marks them only in its flag, so the engine now makes them 0.0 (null in the MCP result). Lunar phases are cut at moonrise and moonset in the command line; the MCP result's phases stay global, and its local contacts are null below the horizon. ./year says 'best at moonset' too. Checked at 28 made-up places over 2000 to 2040: the solar flags agree with the Sun's altitude in every case.
<!-- SECTION:NOTES:END -->
