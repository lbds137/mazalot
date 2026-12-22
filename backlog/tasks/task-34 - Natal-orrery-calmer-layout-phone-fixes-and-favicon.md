---
id: TASK-34
title: 'Natal orrery: calmer layout, phone fixes and favicon'
status: To Do
assignee: []
created_date: '2026-12-22T00:42:55Z'
updated_date: '2026-12-22T00:44:08Z'
labels: []
dependencies: []
priority: high
ordinal: 34000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Lila reviewed the live page on 2026-12-21, found it busy and overwhelming, and approved seven layout fixes; she also reported the off-screen phone menu (a fix the old orrery had, lost in the TASK-25 cutover), asked for a favicon and for a phone-specific check. She looks again after they land.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Threads row lines up at the left with the rows above it
- [ ] #2 Divisional charts sit in a dropdown and overlays in one collapsible panel, so the wheel starts higher than 421 px desktop and 684 px phone
- [ ] #3 New visitors start in Simple; returning visitors keep the mode they had
- [ ] #4 Every tab is visible on desktop without sideways scrolling
- [ ] #5 Pick-one layers, on/off overlays and actions look different; Delete is not beside Sealed mode; on/off does not rely on colour
- [ ] #6 Sudarsana planet labels do not overlap and signs render as text glyphs
- [ ] #7 Message bar, chart picker date and info card gaps tidied
- [ ] #8 Phone menu opens inside the screen with no chart loaded, and a check pins it
- [ ] #9 Other fixes the old orrery had are carried over or ruled out by name
- [ ] #10 Every tab checked at phone width for clipped, overlapping or off-screen content
- [ ] #11 Hosted page has a favicon
- [ ] #12 Playwright tests in the repo open the page at phone, tablet and desktop sizes and run in CI on every PR (Lila 2026-12-21: avoid regressions from Lammy's version)
<!-- AC:END -->
