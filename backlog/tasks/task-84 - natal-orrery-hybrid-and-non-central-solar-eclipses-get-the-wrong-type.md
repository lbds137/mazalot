---
id: TASK-84
title: 'natal-orrery: hybrid and non-central solar eclipses get the wrong type'
status: To Do
assignee: []
created_date: '2026-12-27T18:31:27Z'
labels:
  - natal-orrery
  - accuracy
dependencies: []
priority: medium
ordinal: 84000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The library behind src/panels/eclipses.js never returns a hybrid. Reported for 1900-2099 against Swiss Ephemeris: 13 hybrids shown as Total (1908-12-23, 1909-06-17, 1912-04-17, 1930-04-28, 1986-10-03, 1987-03-29, 2005-04-08, 2013-11-03, 2023-04-20, 2031-11-14, 2049-11-25, 2050-05-20, 2067-12-06), and 8 non-central ones shown as Partial (total: 1928-05-19, 1957-10-23, 1967-11-02, 2043-04-09; annular: 1950-03-18, 1957-04-30, 2014-04-29, 2043-10-03). engine.py has them right, so page and command line disagree. 1800-1899 was not checked, and the page covers it.

Related: three marginal lunar eclipses are partial on the page and penumbral in Swiss Ephemeris (1900-06-13, 1988-03-03, 2042-09-29). Say in the note which shadow rule the page uses.

From the second accuracy review of 2026-12-27 (read at fa95266, made-up births). Not run again when this card was filed: repeat the check first.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Solar types agree with Swiss Ephemeris for every year the page offers, 1800-1899 included
- [ ] #2 A test holds the types to values from outside the page's library
- [ ] #3 The note names the rule for the size of the Earth's shadow
<!-- AC:END -->
