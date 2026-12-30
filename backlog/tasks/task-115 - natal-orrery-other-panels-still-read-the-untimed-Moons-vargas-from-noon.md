---
id: TASK-115
title: 'natal-orrery: other panels still read the untimed Moon''s vargas from noon'
status: Done
assignee: []
created_date: '2026-12-30T01:38:46Z'
updated_date: '2026-12-30T03:12:16Z'
labels:
  - natal-orrery
dependencies: []
priority: medium
ordinal: 115000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Left from TASK-113, which took the noon Moon's pada and vargas off the Inspector, Positions, ring cards, Panchanga and Ayanamsas. Still read from it, found by grep and not run: src/jyotish (varga-cooc.js, time-lords.js, yogas.js, jyotish-tab.js, tally.js), directions-wheel.js, your-layer.js and the synastry D9/D20 Moon in alfonsine.js. Each needs checking before a change.
<!-- SECTION:DESCRIPTION:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Done: co-occupancy, two-varga chart, Sudarsana, ishta seat, Across systems, Neecha-bhanga, synastry D9/D20, both Positions lows from #256. Dashas, ayurdaya, shadbala, release markers, the written readings and more-jyotish are gated on birth time already. What is left is on TASK-116.
<!-- SECTION:NOTES:END -->
