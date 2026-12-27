---
id: TASK-73
title: 'README front page, and start scripts that run anywhere on Linux'
status: Done
assignee: []
created_date: '2026-12-27T15:30:58Z'
labels: []
dependencies: []
priority: high
ordinal: 73000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The README described the page of long ago and opened with a list for insiders. The command-line tools and the MCP server started only on a machine with a distrobox container named `tools` and uv installed through mise.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The README opens with the page, its link and a picture of a made-up chart
- [x] #2 A fresh clone runs in a clean Linux image with Python 3.11, and in one with only a newer Python plus uv; without either, the message says what to install
- [x] #3 docs/command-line.md and docs/mcp-server.md cover every option and tool, and a test fails when one is missing
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
The container is gone rather than kept beside a second way: it existed only to compile pyswisseph, which has ready-made builds for Python 3.10 and 3.11 (none for 3.12 or 3.13, tried 2026-12-27). The asteroid file has a second address, this repo's ephe-ast1 branch, because the first refuses hosted machines. Not tried: macOS and Windows; the scripts use GNU sha256sum and mv.

The picture `docs/images/chart-page.png` is the wheel for `natal-orrery/example-chart.json`, the made-up chart of 2001-07-15 14:30 in "Example city" that the browser tests use too; its birth data is all in that file.

`docs/hyleg-sources-greek.md` left `docs/local/` because it is source research that readers of the lifespan panel can use, not a local note.

Left as they are: CLAUDE.md, which still names the container (for the owner to allow); natal-orrery/PR_NOTES.md (out of date; removing it is the owner's call, and its credits for the Uranian elements, the Kota table and the Tripataki steps would have to move first) and docs/local/next-pr-lows.md (the review tooling reads it there).
<!-- SECTION:NOTES:END -->
