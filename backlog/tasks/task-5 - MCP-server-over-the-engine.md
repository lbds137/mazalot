---
id: TASK-5
title: MCP server over the engine
status: To Do
assignee: []
created_date: '2026-12-17T17:03:00Z'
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
