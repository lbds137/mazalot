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
Found 12-21 at the TASK-25 cutover. automerge merges with GITHUB_TOKEN, and pushes made with it do not trigger other workflows, so pages.yml (on: push to main, paths natal-orrery/**) did not run for PR #92's merge. Its last push-triggered run was 12-18, though PRs #82-#91 changed natal-orrery/** since; the live site was stale until a manual 'gh workflow run pages.yml --ref main'. Fix options: have the automerge job dispatch pages.yml after merging (needs actions: write on that job), or call the deploy from post-merge, or merge with a PAT/app token. Verify by merging a natal change and checking the live page without a manual dispatch.
<!-- SECTION:DESCRIPTION:END -->
