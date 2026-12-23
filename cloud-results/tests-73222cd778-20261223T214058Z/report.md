# Cloud test run: tests-73222cd778-20261223T214058Z

- Placement guard: hostname vm, 4 CPUs, /home/user/mazalot. Not the owner's machine.
- Branch: cloud-test/tests-73222cd778-20261223T214058Z at base 73222cd7784807e313265f28de0e867f5ca3e2a2.
- Usage gate: pinned digest matched; `cloud-gate: go week=43% stop 98%, test-only`.
- Setup (setup.sh): setup_rc=0. No MISSING, install FAILED, venv: FAILED, import: FAILED or ephe: FAILED lines.
  One proxy notice during setup: releases.astral.sh:443 refused with HTTP 403. Setup still succeeded.
- Suite: MAZALOT_EPHE_REQUIRED=1 pytest tests/ -q -rs --durations=10, rc=0.
  Summary: 312 passed in 8.06s. No SKIPPED lines. No collection errors.
- Code changed: none. Only cloud-results/tests-73222cd778-20261223T214058Z/ was added.
