---
id: TASK-5
title: MCP server over the engine
status: To Do
assignee: []
created_date: '2026-12-17T17:03:00Z'
updated_date: '2026-12-17T17:13:00Z'
labels:
  - mcp
dependencies:
  - TASK-3
  - TASK-4
priority: high
ordinal: 5000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Expose natal and transits to agent clients over stdio first; HTTP mode for bot clients comes later. Constraints: birth data arrives as tool arguments and is never stored or logged; error messages must not echo birth data; pyswisseph thread safety is unverified, so use a single worker or a lock; return structured facts, not interpretation.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Tzurot talks to the server only as a separate program and never imports Mazalot code (Tzurot is MIT)
- [ ] #2 If people other than the owner can use the served tools, the service offers them the source of the running version (AGPL section 13)
<!-- AC:END -->
