---
id: TASK-88
title: 'MCP server: name the settings each result used'
status: Done
assignee: []
created_date: '2026-12-27T18:31:30Z'
updated_date: '2026-12-27T20:36:38Z'
labels:
  - mcp
dependencies: []
priority: low
ordinal: 88000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
mcp_server.py:374-384. Results do not carry the house system, the UT moment that was read, the kind of ayanamsa or the ephemeris version; only the tool descriptions do. The review also measured small differences from the page (Venus 8.4 arcseconds, true node 13.5 arcseconds, true Lilith 2.6 arcminutes); the 17.2 arcseconds of ayanamsa are TASK-77.

From the second accuracy review of 2026-12-27 (read at fa95266, made-up births). Not run again when this card was filed: repeat the check first.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Each result has a settings object with the house system, UT moment, ayanamsa and ephemeris version
- [x] #2 A test reads them back
- [x] #3 Each measured difference from the page (Venus 8.4 arcseconds, true node 13.5 arcseconds, true Lilith 2.6 arcminutes) is explained in the docs or filed as its own card
- [x] #4 docs/mcp-server.md and docs/command-line.md say that the ayanamsa is the true value, with nutation (review low of #197)
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Review lows of #197 to fold in here: reflow the long line in the ingresses docstring and the stub line ending in 'The' in the INGRESS_WALK_STEP comment (engine.py); optionally share JD0_2027 and YEAR_DAYS between tests/test_ingresses.py and tests/test_sidereal.py through conftest.py.

Eclipse results give null for the house system, because none is used. The differences from the page were measured again on 3,000 neutral dates from 1900 to 2100: they come from the shorter planet and Moon models of Astronomy Engine, and after 2026 also from its other forecast of the rotation of the Earth. docs/mcp-server.md has the table. Sharing two constants between the ingress and sidereal tests was left out: one of the two files uses them once.
<!-- SECTION:NOTES:END -->
