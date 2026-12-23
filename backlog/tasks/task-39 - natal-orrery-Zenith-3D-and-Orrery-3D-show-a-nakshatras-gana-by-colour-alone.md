---
id: TASK-39
title: 'natal-orrery: Zenith 3D and Orrery 3D show a nakshatra''s gana by colour alone'
status: Done
assignee: []
created_date: '2026-12-23T10:47:38Z'
updated_date: '2026-12-23T13:12:27Z'
labels: []
dependencies: []
priority: low
ordinal: 39000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The arcs of the 27 nakshatras on the 3D sphere (src/app/03-wheel-diamond-3d.js, the outer 27-nakshatra sphere) differ by gana only in colour; Rakshasa arcs are also thicker, but Deva and Manushya have the same width. The word is in the hover text. Same gap as TASK-38, which put a letter on the wheel's ring; found while doing it.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Each gana can be told apart without colour on the 3D sphere, in both themes
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Built as natal-orrery 1.6.0; shipped after Lila saw the pictures. Only Orrery 3D draws the nakshatra sphere: Zenith 3D has no nakshatra arcs, so the title is wrong about it and nothing changes there. The letter (D, M, R) stays the cue: measured, all 27 letters have room at the opening tilt at canvas widths 300, 330 and 700 px. Nearly edge-on or zoomed far out some do not, and those are left out (names first, then letters where the arcs crowd together, mostly at the two ends of the ring). A dash pattern was ruled out: at those tilts the arcs are only a few pixels long. The 3D canvas has the same dark background in both themes. Contrast on it: letters 7.3 or better; the grey short names went from 3.8 to 5.2 or better.

After a fresh-context review (Claude Sonnet, same family; an OpenAI council review found no bug): letters are drawn last and keep clear of planets, knots, the key and the caption, sliding along the arc or just outside it; a name shows only beside its own letter; the 'Asteroids not shown' line moved down so the key does not cover it. The browser test was broken on purpose four ways and caught each.

Second review (Claude Sonnet, fresh context) found that a letter could cover the Earth in the centre when the sphere is nearly edge-on: measured 19 to 31 of 72 angles before the fix at widths 360 and 1440, 0 of 72 after (example chart, elevations 0 to 6). Also fixed: letters keep off the 'Asteroids not shown' line, and the test now checks each letter against the arc that is really drawn. Known and accepted: exactly edge-on, the front and back arcs lie on each other, so there the hover text is the sure way to tell which nakshatra a letter belongs to; letters can move between their places while the sphere turns.

Lila approved the pictures on 2026-12-23.
<!-- SECTION:NOTES:END -->
