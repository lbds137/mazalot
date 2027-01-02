---
id: TASK-135
title: 'natal-orrery: curated What''s new page for visitor-visible changes'
status: Done
assignee: []
created_date: '2027-01-02T02:55:50Z'
updated_date: '2027-01-02T02:55:50Z'
labels:
  - natal-orrery
dependencies: []
priority: high
type: enhancement
ordinal: 128750
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Add a curated "What's new" view for visitors, listing only changes a visitor would notice in plain English, while keeping `CHANGELOG.md` as the detailed developer record. Approved by Lila on 2027-01-01 to build next before `TASK-129`.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Header version number is a real keyboard-accessible button (>=24px) with a clear label, plus a "What's new" button beside "About and credits" in the Library (reachable in Simple and Advanced, desktop and phone, and on the start screen).
- [x] #2 Entries cover only visitor-visible changes in 1–2 plain sentences with bold or serif titles, no jargon or code/test words, and mark Advanced-only tools.
- [x] #3 Small fixes and backend work are left out; releases with nothing visitor-visible do not appear.
- [x] #4 History includes the big additions only, presented as a timeline grouped by year, month and day newest first, with dates taken from git tags in US Eastern time.
- [x] #5 `CHANGELOG.md` stays separate for developers; the curated list lives in its own source file (`src/data/whats-new.js`).
- [x] #6 `natal-orrery/check/static.js` requires the current release version to have either a What's new entry or an explicit quiet ("nothing visible") mark (plus valid format, dates and order), and `README.md` documents the step under Versions.
- [x] #7 Works offline in the single built file, meets WCAG AA contrast in dark and light themes, and contains no names of real people.
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Source: Lila 2027-01-01 (via Pixelbook 9f37bb43), requested before TASK-129.
Timeline layout adapted from `lbds137/blog` (MIT), using Mazalot's own fonts and theme variables with US Eastern day grouping.
Keep the PR as DRAFT until Lila reviews desktop and phone screenshots in dark and light themes.
<!-- SECTION:NOTES:END -->
