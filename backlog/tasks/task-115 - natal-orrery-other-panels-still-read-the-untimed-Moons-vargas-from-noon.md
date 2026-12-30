---
id: TASK-115
title: 'natal-orrery: other panels still read the untimed Moon''s vargas from noon'
status: To Do
assignee: []
created_date: '2026-12-30T01:38:46Z'
updated_date: '2026-12-30T02:56:57Z'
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
From the PR #256 round 2 review (lows): (1) Positions: a composite or Davison Moon with an untimed member says pada unknown but gives its degree with no uncertainty hint; add one. (2) Positions: a composite or synastry Moon of an untimed person still names one star, lord and deity from noon; name both, as starsNow does for the natal frames. (optional) isComposite in inspector-positions-threads-timing.js can use JOINT_LAYERS.

Done on branch task115: co-occupancy, two-varga chart, lords table, Sudarsana, ishta seat, Across systems, Neecha-bhanga, synastry D9/D20, both Positions lows.
Left, found by grep and not checked for whether an untimed chart reaches them: the atmakaraka and chara karakas rank the Moon by its noon degree (used page-wide); dashas.js, ayurdaya.js, strength-more.js, shadbala.js, more-jyotish.js, release-markers.js and reading.js read a Moon varga; the 88th-pada Vainasika counts from the noon pada; a pair composite Moon within a day of opposition can take the other midpoint.
<!-- SECTION:NOTES:END -->
