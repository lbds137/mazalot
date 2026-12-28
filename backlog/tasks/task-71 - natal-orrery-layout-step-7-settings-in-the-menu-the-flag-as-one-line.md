---
id: TASK-71
title: 'natal-orrery layout step 7: settings in the menu, the flag as one line'
status: Done
assignee: []
created_date: '2026-12-27T14:13:18Z'
updated_date: '2026-12-28T20:16:33Z'
labels: []
dependencies: []
priority: medium
ordinal: 71000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
A step of the approved four-place layout (Chart, Timing, Together, Library). Nothing is removed. Where a thing belongs: natal-orrery/WHERE-THINGS-GO.md. Move the settings into the menu and make the transit flag one line. After step 4.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The settings are in the menu
- [x] #2 The transit flag takes one line on a phone
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-12-27 EST: the approved design for this step. Settings in the menu holds the theme, the house system, the ayanamsa, the node choice and the orbs. The same choices stay as small buttons on the panels they change. The transit flag becomes one line under the wheel (the flag mark, the count, the words, and a button to the full list in Timing) in place of the band on every screen. On the birth form, Save and open stays in view; on a phone it stands at the foot of the screen. The rest of the first screen stays as it is.

2026-12-28 EST: shipped. The menu's Settings entries open the panel that holds each choice (the theme switch was already in the menu), rather than repeating the choices inside the menu. Save and open is held at the foot of the screen at widths up to 640px; wider screens are unchanged. The on-screen keyboard over the sticky button is untested on a real phone.
<!-- SECTION:NOTES:END -->
