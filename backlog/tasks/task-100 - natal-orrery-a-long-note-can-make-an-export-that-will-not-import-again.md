---
id: TASK-100
title: 'natal-orrery: a long note can make an export that will not import again'
status: Done
assignee: []
created_date: '2026-12-28T03:18:01Z'
updated_date: '2026-12-28T05:56:33Z'
labels: []
dependencies: []
priority: medium
ordinal: 100000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Found while fixing saving (PR #215), not fixed there. The notes boxes have no length limit, while import refuses notes over 20,000 characters, so an export with a very long note may not import again: a backup that does not come back. From reading the code; reproduce first.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 An exported chart imports again however long its notes were allowed to grow, or the box stops at the limit and says so
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Reproduced in a browser: a 24,000-character note saved and exported, and import refused it. Fixed by lifting the per-note and 500-entry limits and setting one 20 MB whole-file limit (a per-box cap would not have helped notes already saved, and capped point notes or non-Latin text could still pass the old 1 MB).
<!-- SECTION:NOTES:END -->
