---
id: TASK-124
title: 'natal-orrery: panel idea, the year and your pillars (Chinese zodiac side)'
status: In Progress
assignee: []
created_date: '2027-01-01T19:32:06Z'
updated_date: '2027-01-01T20:55:02Z'
labels:
  - natal-orrery
  - idea
dependencies: []
priority: high
ordinal: 129500
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Lammy idea, relayed by Pixelbook for Lila (2027-01-01). Record only - do not build yet. A panel called The year and your pillars for the Chinese zodiac side: every harmony, clash, harm and punishment between the four pillars and the current year and month, plus the Ten Gods, hidden stems, empty branches, the Tai Sui warning and the dates an alliance completes; two charts compared the same way. It should say that the BaZi year turns around 4 February while the 2027 festival falls on 6 February - check the dates and rules against a source before any use. Lammy's own Claude proposed it and Lammy may build it when she has credits, so who builds it is Lila's call (she was asked). No personal chart data anywhere in this card, the repo or prompts, per charter.
<!-- SECTION:DESCRIPTION:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Who builds it, answered 2027-01-01: Lila said she read Lammy as asking whether Lila could do it; Pixelbook read that as this session (mazalot) building it and told Lila so (per relay, Lila has not answered that reading herself). Order: PR 281 first, then the gana label fix (TASK-123) in its own PR, then this panel in its own PR. When built: check the rules (harmonies, clashes, harms, punishments, Tai Sui, the 4 February year turn) against sources and cite them the way the app's other methods do; made-up charts only; the PR stays a draft until Lila has seen the panel.

Lammy 2027-01-01 via Lila via Pixelbook: this panel goes under Advanced on the Chinese side, even though the existing BaZi panel (world:bazi) shows in Simple today. A follow-on card records Pillars together, the same reading for two or more people.

Ordinal rank 2027-01-01: Lila said build all of Lammy's list in order (via Pixelbook), one PR per item, each new panel a draft PR until Lila has seen it. PR 281 holds place 1 and TASK-123 place 2; this panel holds place 7, after the Karma Vipaka stories (TASK-129) and before Pillars together (TASK-130). The high bucket ordered by ordinal is the build queue.

Review low F1 (PR 281, 2027-01-01): priority medium contradicted the build-queue ruling in these notes (high bucket ordered by ordinal is the queue); raised to high.

Implemented 2027-01-02 (draft PR pending Lila's review): pure BaZi interaction engine in `natal-orrery/src/world/bazi-core.js` (reused by `bazi.js` and ready for `TASK-130`) and Advanced panel `world:baziyear` ("The year and your pillars") in `natal-orrery/src/world/bazi-year.js`, listed under Timing -> Years and returns (Places), World (old tabs), Library, and Find. Verified rules and dates against *Yuan Hai Zi Ping* (Song), *San Ming Tong Hui* Vol. 2 (Ming: Six Harmonies, Three Harmonies, Three Meetings, Six Clashes, Six Harms, Three Punishments, self-punishments, Six Destructions, Kong Wang, Tai Sui), *Zi Ping Zhen Quan* (Qing: Ten Gods), and Astronomy Engine (2027 Lichun on Feb 4, 2027 09:46 Beijing time vs lunar New Year on Feb 6, 2027). Made-up charts only in tests and screenshots; version held at `1.29.0` with a `## Unreleased` entry in `natal-orrery/CHANGELOG.md`.
<!-- SECTION:NOTES:END -->
