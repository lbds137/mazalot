---
id: TASK-28
title: >-
  Pages never deploys after an automerge: GITHUB_TOKEN pushes do not trigger
  pages.yml
status: To Do
assignee: []
created_date: '2026-12-21T21:32:06Z'
labels:
  - ci
  - pages
dependencies: []
priority: high
ordinal: 28000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Found 12-21 at the TASK-25 cutover. automerge merges with GITHUB_TOKEN, and pushes made with it do not trigger other workflows, so pages.yml (on: push to main, paths natal-orrery/**) did not run for PR #92's merge. Its last push-triggered run was 12-18, though PRs #82-#91 changed natal-orrery/** since; the live site was stale until a manual 'gh workflow run pages.yml --ref main'. Cause confirmed by the comments at claude-code-review.yml:847-849 and :991-995. Fix (PR #93 review): the repo already has a post-merge job (claude-code-review.yml:996) that runs `gh workflow run` for each name in `.github/post-merge-workflows`; that file did not exist here (the job logged "nothing to start"). Add it with `pages.yml` (pages.yml already has workflow_dispatch). No PAT, no extra permissions. Trade-off: it dispatches a deploy after EVERY merge to main, not only natal changes; the deploy is cheap and its freshness check keeps it safe. Verify by merging this PR and checking that a Pages run with event workflow_dispatch appears for the merge commit without a manual dispatch.
<!-- SECTION:DESCRIPTION:END -->
