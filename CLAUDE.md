# Mazalot

Vedic astrology tools over Swiss Ephemeris: a natal table, a transit scanner, an
eclipses report and a year events report. All calculations live in `engine.py`
behind a frozen `Chart` dataclass; `transits.py`/`natal.py`/`eclipses.py`/`year.py`
(the `natal`, `eclipses` and `year` names are symlinks to the `transits` wrapper)
are printers.
The start scripts share `wrapper-common.sh`: the first run builds `.venv` from
`requirements.txt` (pyswisseph; with uv, or Python 3.10 or 3.11) and fetches the
ephemeris files into `~/.local/share/swisseph`.

## Hard rule

**No real person's chart data ever enters this repo** — not in fixtures, tests,
history, commits or prompts. Birth data in examples is made up, and the example
chart is labelled as such (a test pins the label). Applying an existing chart
file is fine; committing one is not.

## Tests

```
uv pip install --python .venv/bin/python -r requirements-dev.txt   # no uv: see CONTRIBUTING.md
.venv/bin/python -m pytest tests/ -q
```

The smoke tier needs the ephemeris files (first `./transits` run fetches them, or
run `bash .claude/cloud/setup.sh`); without them it skips — and with
`MAZALOT_EPHE_REQUIRED=1` a missing-ephemeris skip fails instead, which is how
CI and the cloud suite run it. The cloud suite (`.claude/cloud/suite.md`) is the
pre-push green stamp: `cloud-test --label tests`, then `cloud-test record RUN`.
It runs pytest and `natal-orrery/check/all.sh`; CI's browser and asteroid-data jobs are outside it.

## Workflow

- PR-only: branch off `main`, rebase merges only (no merge commits on PR branches).
- When the repo has an `automerge` CI job, never `gh pr merge` past it — green checks merge it.
  The exceptions are a PR that edits, adds, deletes or renames `.github/workflows/claude-code-review.yml` (its review is
  skipped) and one of 3000 or more files (the review check fails). Automerge leaves both alone: get a fresh-context
  review, then a hand merge with Lila's yes.
- `depends:` bumps for actions/deps land via Dependabot PRs; every `uses:` in a
  workflow stays SHA-pinned (`pin-actions --check`).
- Orrery versions are `MAJOR.MINOR.PATCH`, one bump per batch of work, set in the PR that completes it and tagged once live; the rule is under
  "Versions" in `natal-orrery/README.md`. Contributors never set the number.
- Tracking surface is `backlog/` (backlog.md): `pnpm backlog task list` etc.
  File found work there instead of fixing silently; every task carries a priority.
