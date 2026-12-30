---
id: TASK-113
title: 'natal-orrery: untimed claims the noon warning does not fully cover'
status: To Do
assignee: []
created_date: '2026-12-29T23:59:02Z'
updated_date: '2026-12-30T01:09:32Z'
labels:
  - natal-orrery
dependencies: []
priority: medium
ordinal: 113000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Left from TASK-111, which put a warning on every panel, named both values in the Inspector, Positions and Kuta, and dropped the Chakras syllable and Kota pala. Still printed from the guessed noon under that warning: lunar return times, the Da Yun start age and progressed Moon dates (exact dates from a guessed hour, the class TASK-109 refused); a pada for points other than the natal Moon star card (ayanamsa comparison, Panchanga, other wheel tooltips), not checked one by one; davison or composite with an untimed partner.
<!-- SECTION:DESCRIPTION:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Review lows of #254 (all from reading the diff): (1) user-visible: the Inspector's all-systems card still prints the untimed Moon's D9 and other vargas, and D9 is the pada the card calls unknown; (2) user-visible: ring cards say 'at noon' on a composite Moon even when the active chart is what is untimed only in part, and still give a pada when only the partner is untimed; (3) other natal layers (draconic, divisional) name one star in Positions; (4) saved pictures carry no noon caption for an untimed partner or group member; (5) 'the other one' reads wrongly on a three-value day; (6) Kuta samples noon +-12h, the warning samples the civil day, so they can disagree at midnight: share noonVals (also outSignSure); (7) noonNotes() sits inside the panel's main try and is recomputed every render: own try, cache by date, tz, ayanamsa; (8) no text assertion for Kuta, Chakras, Kota pala, Neecha Bhanga, Ganda Mula, ring label.

From TASK-114: a PAIR Davison with birthplaces near 180 degrees of longitude apart picks an arbitrary longitude for its houses and says nothing (the pair composite warns above 175 degrees; the pair Davison does not). Read from the code, not run.
<!-- SECTION:NOTES:END -->
