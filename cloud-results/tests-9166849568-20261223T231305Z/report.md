# Cloud test run tests-9166849568-20261223T231305Z

- Branch: cloud-test/tests-9166849568-20261223T231305Z, base 916684956822d0727245dd23bf58fa8eea768583
- Placement guard: host vm, 4 cores, path /home/user/mazalot. Passed.
- Usage gate: digest matched; `cloud-gate: go week=46% stop 98%, test-only`. Passed.
- Setup: setup_rc=0. No MISSING / install FAILED / venv: FAILED / import: FAILED / ephe: FAILED lines.
  Proxy note from setup: releases.astral.sh:443 connect_rejected HTTP 403 (uv python download). The venv was still created with CPython 3.11.15.
- Suite: rc=0. `312 passed in 13.95s`. No SKIPPED lines, no collection errors, no xfailed.
- Repo code unchanged; only files added under cloud-results/tests-9166849568-20261223T231305Z/.
