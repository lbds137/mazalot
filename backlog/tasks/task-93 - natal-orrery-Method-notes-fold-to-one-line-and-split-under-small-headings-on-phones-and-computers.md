---
id: TASK-93
title: >-
  natal-orrery: Method notes fold to one line and split under small headings, on
  phones and computers
status: Done
assignee: []
created_date: '2026-12-27T22:57:10Z'
updated_date: '2026-12-28T00:34:05Z'
labels: []
dependencies: []
priority: high
ordinal: 93000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Lila's request and pick of 12-27, relayed by the Deck session: long walls of text look bad on a phone. Every Method note becomes one closed line, Method and sources, that opens with a tap. Inside, long notes become short paragraphs with small headings, one topic each. Labels such as this tool's interpretation stay visible while closed. No text is lost and no rule, number or source is reworded. Its own PR; need not wait for the four places.

Measured by Deck on v1.18.0, 412 px, example chart, 103 views: 111 blocks of 300+ characters, 84 of them Method notes, all but one from GUESS() in src/jyotish/jyotish-tab.js (the other in src/jyotish/ayurdaya.js, check by hand). Longest in lines: Western periods 68, More dashas 56, Shadbala 54, Ishta-devata seat 44, Tree of Life 43, Kota 35, Varshaphal 34.
Other long blocks, to judge: pro aspects run (31 lines, a list or table reads better), threads Alfonsine catalog hits (16), reading Sends the written reading above (14; says what leaves the browser, keep in plain sight), Western periods Valens apheta span (12), World Manazil (10).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Each Method note is a details/summary, closed at first, at least 44 px high, reachable by keyboard, and stays open when the page redraws
- [x] #2 Printing or saving the page still holds the text
- [x] #3 The AI reading send still removes the notes, summary line included (src/panels/ai-reading.js)
- [x] #4 A layout test fails when an unbroken block gets too long, with the limit taken from what is left after the change
- [x] #5 The page stays under 2 MB, and no wording, rule, number or source changes
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-12-27: notes fold to one closed line with their source kinds; 77 notes split under headings, proved by a source diff that ignores only the heading markers. Judged blocks: the 90-degree list is a list, the Alfonsine hits one to a line, the Valens, Manazil and AI-send paragraphs split (the AI-send one stays in sight). The ayurdaya block Deck counted is not a Method note from outside GUESS that we could find; no block there is over the limit. Limit in browser/notes.spec.mjs: 450 characters. Print handling checked by dispatching beforeprint in Chromium only; Firefox and Safari not run.
<!-- SECTION:NOTES:END -->
