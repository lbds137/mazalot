---
id: TASK-98
title: >-
  natal-orrery: the page sets a content security policy and reaches out only
  when asked
status: Done
assignee: []
created_date: '2026-12-28T02:42:44Z'
updated_date: '2026-12-28T04:15:00Z'
labels: []
dependencies: []
priority: medium
ordinal: 98000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
From a security and privacy read of main. Paths are under natal-orrery/src/. Stay out of the saving and import code until the pending saving fixes land.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 build.mjs writes a content security policy meta tag with a hash per inline script; suggested: default-src 'none'; script-src 'self' plus hashes; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; connect-src https: http://localhost:* http://127.0.0.1:*; base-uri 'none'; form-action 'none'. The AI panel, asteroid loading and export still work
- [x] #2 panels/ai-reading.js loads the provider's model list on a click, not on drawing the Reading panel with a remembered key
- [x] #3 index.html no longer runs a Natal_Orrery-asteroids.js lying beside a downloaded copy, if the Load asteroid file button covers it; the README's offline steps stay true
<!-- AC:END -->
