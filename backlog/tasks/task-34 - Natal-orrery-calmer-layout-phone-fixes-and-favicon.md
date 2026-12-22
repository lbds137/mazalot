---
id: TASK-34
title: 'Natal orrery: calmer layout, phone fixes and favicon'
status: Done
assignee: []
created_date: '2026-12-22T00:42:55Z'
updated_date: '2026-12-22T01:43:50Z'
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
- [x] #1 Threads row lines up at the left with the rows above it
- [x] #2 Divisional charts sit in a dropdown and overlays in one collapsible panel, so the wheel starts higher than 421 px desktop and 684 px phone
- [x] #3 New visitors start in Simple; returning visitors keep the mode they had
- [x] #4 Every tab is visible on desktop without sideways scrolling
- [x] #5 Pick-one layers, on/off overlays and actions look different; Delete is not beside Sealed mode; on/off does not rely on colour
- [x] #6 Sudarsana planet labels do not overlap and signs render as text glyphs
- [x] #7 Message bar, chart picker date and info card gaps tidied
- [x] #8 Phone menu opens inside the screen with no chart loaded, and a check pins it
- [x] #9 Other fixes the old orrery had are carried over or ruled out by name
- [x] #10 Every tab checked at phone width for clipped, overlapping or off-screen content
- [x] #11 Hosted page has a favicon
- [x] #12 Playwright tests in the repo open the page at phone, tablet and desktop sizes and run in CI on every PR (Lila 2026-12-21: avoid regressions from Lammy's version)
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Verified 2026-12-21 with natal-orrery/browser (128 tests: 360, 390, 820 and 1440 px, both themes for contrast; WCAG ratios computed from the rendered styles). The same tests fail on the build before this task (14 of 30 at 390 px).
AC 9: all 110 functions and every data- attribute of the old orrery's ui.js (857703d^) exist in the new source. Restored here: the off-screen phone menu, the import message scrolling into view, the in-page delete confirmation. Ruled out: instant scroll on Back (this page has no smooth scrolling to override).
Not covered by the tests: label overlap on the wheel itself (it has zoom, and Positions lists the same data) and on the Alfonsine star layer.

AC 12 stays open until the natal-orrery-browser CI job has run green on the PR (the runner's fonts differ from this machine's). The desktop tests were also run on the old build: Threads row, tabs, picker, delete, divisional list, chart height and icon all fail there. The first version of the Threads test passed on the old build and was rewritten to measure the Threads label itself.

Landed 12-21 through PR #101 (merge c53dec8), live on Pages. The natal-orrery-browser job passed on the runner in 1m2s. The review's lows are in docs/local/next-pr-lows.md.
<!-- SECTION:NOTES:END -->
