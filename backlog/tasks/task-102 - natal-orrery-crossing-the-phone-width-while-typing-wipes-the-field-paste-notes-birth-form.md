---
id: TASK-102
title: >-
  natal-orrery: crossing the phone width while typing wipes the field (paste,
  notes, birth form)
status: Done
assignee: []
created_date: '2026-12-28T03:56:10Z'
updated_date: '2026-12-28T19:15:58Z'
labels: []
dependencies: []
priority: medium
ordinal: 102000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
On main, the MQ change listener in natal-orrery/src/app/05-chrome-form-boot.js calls render(), so turning a phone (390 to 844 px wide) with the paste box, the notes editor or the birth form open loses the typed text. Confirmed with a browser probe on the built page of 3f25f0b. PR #216 adds a second listener of the same kind at 1000 px (places.js), which reaches tablets; one fix should cover both.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Typed text in the paste box, notes editor and birth form survives a resize across 640 px and 1000 px
<!-- AC:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Already shipped on main in 38bdfd7 (renderTyped), before this card was picked up. natal-orrery/browser/places.spec.mjs, 'what is typed stays, with the cursor, when the window crosses 640 or 1000 px', covers the paste box, the notes editor and the birth form.
<!-- SECTION:FINAL_SUMMARY:END -->
