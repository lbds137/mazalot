---
id: TASK-31
title: 'natal-orrery: make the two exports unmistakable (full backup vs public)'
status: Done
assignee: []
created_date: '2026-12-21T23:12:39Z'
updated_date: '2026-12-22T02:48:28Z'
labels:
  - natal-orrery
dependencies: []
priority: medium
ordinal: 31000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Lila 12-21 ruled (via Deck, her AUQ): keep the current public export as is, plus a private export that does not redact. Both already exist, so nothing new is built: a public file (Export Public, or Export while Public mode is on) carries no name, place or notes, rounded coordinates, UTC (chartToFile in src/app/01-state-and-chart.js:258); the full file keeps name, place, exact zone, notes, devmap and chakramap (Export while Public mode is off, and the Export Full Backup JSON button in the Alfonsine panel, src/panels/alfonsine.js:189). Gap: the header button reads only Export or Export Public and its tooltip describes only the public case, so nobody can tell from the label that the plain one carries personal data. Make the labels and tooltips name which is which (e.g. Export (full, includes name and notes) vs Export Public (no name or notes)); wording is user-visible, so run it past Lila.
<!-- SECTION:DESCRIPTION:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Lila picked the names 'Export Full' and 'Export Public'. EXPORT_HOLDS in src/app/05-chrome-form-boot.js is the one text both the tooltips and the messages after saving use. File contents unchanged.
<!-- SECTION:NOTES:END -->
