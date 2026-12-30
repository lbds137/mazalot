#!/usr/bin/env bash
# Every check of CI's natal-orrery-fresh job (.github/workflows/ci.yml), in one run, for the cloud
# suite and for a machine before a push. It needs Node and git, and no packages. It rebuilds the
# page first, so a stale dist/ is left rebuilt in the tree. Every check runs; exit 1 if any failed.
# tests/test_orrery_checks.py keeps this list the same as the job's.
set -u
cd "$(dirname "$0")/../.." || exit 1
command -v node >/dev/null 2>&1 || { echo "MISSING: node, so no natal-orrery check ran"; exit 1; }
echo "node $(node -v)"
failed=()
run() { echo "== $*"; "$@" || failed+=("$*"); }
unchanged() { local out; out=$(git status --porcelain -- "$1") && [ -z "$out" ] || { printf '%s\n' "$out"; return 1; }; }

run node natal-orrery/build.mjs
run unchanged natal-orrery/src
run unchanged natal-orrery/dist

run node natal-orrery/check/static.js
run node natal-orrery/check/build.js
run node natal-orrery/check/tz.js
run node natal-orrery/check/cmp.js
run node natal-orrery/check/eclipses.js
run node natal-orrery/check/saros.js
run node natal-orrery/check/points.js
run node natal-orrery/check/houses.js
run node natal-orrery/check/cells.js
run node natal-orrery/check/spread.js
run node natal-orrery/check/conception.js
run node natal-orrery/check/dashas.js
run node natal-orrery/check/western.js
run node natal-orrery/check/sidereal.js
run node natal-orrery/check/kuta.js
run node natal-orrery/check/more.js
run node natal-orrery/check/whose-you-are.js
run node natal-orrery/check/cmp-gate.js
run node natal-orrery/check/lens.mjs natal-orrery/src

[ "${#failed[@]}" -eq 0 ] && { echo "orrery checks: all passed"; exit 0; }
printf 'orrery check FAILED: %s\n' "${failed[@]}"
exit 1
