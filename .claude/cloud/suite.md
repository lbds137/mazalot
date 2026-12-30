Run this repo's pytest suite and its natal-orrery checks once on this VM and return the complete output through git. This is a test run, so change nothing in the repo's code: the only files you add are under `@RESULTS@/`.

<!-- cloud-test rc files: suite.rc suite-orrery.rc -->

1. After Step 0 the repo has `.venv` with the dev requirements and the ephemeris files installed. From the checkout root, in ONE Bash call (timeout 600000 ms): capture the commit, then run the whole suite (under a second on the authoring machine; the `timeout 540` bounds a hung run so `suite.rc` always appears):

   ```bash
   if git rev-parse HEAD > /tmp/head.txt; then
     MAZALOT_EPHE_REQUIRED=1 timeout 540 .venv/bin/python -m pytest tests/ -q -rs --durations=10 > /tmp/suite.out 2>&1; echo rc=$? > /tmp/suite.rc
   else
     echo "rc=1 (git rev-parse HEAD failed; no suite ran)" > /tmp/suite.rc
   fi
   ```

   `MAZALOT_EPHE_REQUIRED=1` turns a missing-ephemeris skip into a failure: setup fetched those files, so a skip means a broken environment and must not read as green.

   If the Bash call itself times out, run `pgrep -a -f '[p]ytest'` (the bracket keeps pgrep from matching its own command line): if a run is alive, do not start another; poll `/tmp/suite.rc` every 2 minutes, at most 5 times. Only when nothing is running and `/tmp/suite.rc` is absent, rerun the same call.
2. Then, whatever step 1 gave, run the chart page's checks (under a minute on the authoring machine) in a second Bash call (timeout 600000 ms):

   ```bash
   timeout 540 bash natal-orrery/check/all.sh > /tmp/suite-orrery.out 2>&1; echo rc=$? > /tmp/suite-orrery.rc
   ```

   If this call itself times out, poll `/tmp/suite-orrery.rc` in the same way, with `pgrep -a -f '[c]heck/all.sh'` as the test for a live run.
3. `mkdir -p @RESULTS@ && cp /tmp/head.txt /tmp/cloud-setup.out /tmp/suite.out /tmp/suite.rc /tmp/suite-orrery.out /tmp/suite-orrery.rc @RESULTS@/`, then save `nproc; free -g; uname -a; .venv/bin/python --version; node -v` to `@RESULTS@/host.txt`. `head.txt` is the commit the suite ran on, captured before the run, and must be written before any commit.
4. `git add @RESULTS@ && git commit -m "cloud-test: suite output"`, then push the branch (see Delivery). The pushed files are the deliverable: the driver reads them from git, not from your report.
5. In the report, give both rc values, the pytest summary line (`N passed, M xfailed in Xs`), every `MISSING` / `install FAILED` / `venv: FAILED` / `import: FAILED` / `ephe: FAILED` line from setup verbatim, every `SKIPPED` line from the suite verbatim with its reason, any collection-error summary verbatim, and every `orrery check FAILED` or `MISSING` line of `suite-orrery.out` verbatim. Do not analyse the failures.
