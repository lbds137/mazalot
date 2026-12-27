---
id: TASK-82
title: 'natal-orrery: decide what else public mode hides, sunrise times first'
status: Done
assignee: []
created_date: '2026-12-27T18:15:14Z'
updated_date: '2026-12-27T19:45:43Z'
labels:
  - natal-orrery
  - privacy
dependencies: []
priority: low
ordinal: 82000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
In public mode some panels can still narrow the birthplace down. TASK-76 closed the direct leaks: universal and sidereal time in the two 3D views, and the distance from the birth latitude under Pro math, Parans. It searched the text of all 15 tabs in public mode, with folds and sub-views open, for the zone, the coordinates, the place, universal time and sidereal time, and found no other. That search covered text only, with one made-up chart, at the desktop size.

Left to decide with the owner, because the panels lose their use without them: Panchanga gives the sunrise and sunset of the birthplace, and from two such times the latitude can be worked out (and, with the zone, the longitude). The Ascendant with the birth time narrows the place down too. Astrocartography lines were not looked at as drawings.
<!-- SECTION:DESCRIPTION:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-12-27 EST: the owner decided that public mode hides the sunrise and sunset times in Panchanga, and that the Ascendant stays. Look for other panels that show sunrise, sunset or planetary-hour times of the birthplace and treat them the same way.

2026-12-27 EST: public mode now hides the sun times in Panchanga, in Timing (The sky, Planetary hours, Muhurta's night hours), in the note on the Bhava lagna, and the list of crossings under the Zenith dome, which gave the Sun's rise and set to the minute from the birth. They are hidden for every place, not only the birthplace, because the home place is as private. Known limit, by reasoning and not computed: the places of the Moon and the Midheaven at full precision still give the birth moment and the longitude, and the Ascendant then gives the latitude, so public mode keeps a reader from seeing the place, not from working it out.
<!-- SECTION:NOTES:END -->
