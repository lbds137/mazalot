---
id: TASK-28
title: >-
  Pages never deploys after an automerge: GITHUB_TOKEN pushes do not trigger
  pages.yml
status: Done
assignee: []
created_date: '2026-12-21T21:32:06Z'
updated_date: '2026-12-21T21:48:07Z'
labels:
  - ci
  - pages
dependencies: []
priority: high
ordinal: 28000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Found 12-21 at the TASK-25 cutover. automerge merges with GITHUB_TOKEN, and pushes made with it do not trigger other workflows, so pages.yml (on: push to main, paths natal-orrery/**) did not run for PR #92's merge. Its last push-triggered run was 12-18, though PRs #82-#91 changed natal-orrery/** since; the live site was stale until a manual 'gh workflow run pages.yml --ref main'. DONE 12-21 (PR #94): verified without a manual dispatch. Pages run 50906663726, event workflow_dispatch, head 176846f (the merge commit), success, started 30 s after the merge. Effects to know: a Pages deploy now follows every automerge, so a stale committed dist turns every later merge's Pages run red; a human (non-automerge) merge of a natal change would get a push deploy only, since post-merge runs after automerge only.

Cause confirmed by the comments in the automerge and post-merge job headers of claude-code-review.yml. Fix (PR #93 review): the repo already has a post-merge job (in claude-code-review.yml) that runs `gh workflow run` for each name in `.github/post-merge-workflows`; that file did not exist here (the job logged "nothing to start"). Add it with `pages.yml` (pages.yml already has workflow_dispatch). No PAT, no extra permissions. Trade-off: it dispatches a deploy after EVERY merge to main, not only natal changes; the deploy is cheap and its freshness check keeps it safe. Verify by merging this PR and checking that a Pages run with event workflow_dispatch appears for the merge commit without a manual dispatch.
<!-- SECTION:DESCRIPTION:END -->
