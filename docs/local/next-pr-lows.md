# Carried lows

Lows from PR review that didn't fit the PR; fold each into the next same-area PR and close it citing that PR (source: fresh-context review of PR #4, tests + cloud suite).

- `.claude/cloud/setup.sh` — the venv-reuse path never checks the venv's python version against requirements; a stale venv self-reports only through later import or install failures. (area: cloud setup)
- `.claude/cloud/setup.sh` — a truncated ephemeris download passes the `[ -s ]` existence check; only `se01181s.se1` gets a sha256 check. (area: cloud setup; the wrappers have the same shape)

From Deck's PR #5 review (source: Deck, 12-17):

- `.github/workflows/ci.yml` — `push: ['**']` plus `pull_request` runs the suite twice per PR push; limit push to `main` unless branch runs without a PR are wanted. (area: CI)
- `.github/dependabot.yml` — confirm the pip entry actually picks up `requirements-dev.txt` from `/` after the first Monday run; Dependabot's requirements-file matching may need the exact filename. (area: CI, watch item)

From the CI review of PR #2 (claude-review, lows; fold into the next ci.yml-touching PR):

- `.github/workflows/assign-author.yml` — the `ready_for_review` trigger is redundant (`opened` already fires for drafts; it only covers a re-assignment edge). Drop it or comment why it stays. (area: CI)
- `.github/workflows/assign-author.yml` — optional `concurrency: assign-author-${{ number }}` group would spare duplicate runs on back-to-back events; the API is idempotent, so runner time is the only cost. (area: CI, optional)

Closed by the TASK-16 polar-seam PR (engine area, 2026-12-17): PR #12's four lows — the rise_trans finding went to TASK-8's notes; the wrap-test gap and the with_tz docstring, the body-id position() message and the duplicated houses-label f-string folded in — and PR #11's two engine lows — the `_checked_zone` OSError catch and the load_chart unknown-tz path pin. PR #11's third item (HOUSE_NAMES display-name capitalisation) stays declined as recorded above.
