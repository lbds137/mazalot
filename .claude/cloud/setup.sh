#!/usr/bin/env bash
# Cloud VM setup for the mazalot repo (cloud suite adoption), run once by
# .claude/cloud/step0.md. Builds the repo venv, installs requirements-dev.txt,
# and fetches the Swiss Ephemeris data files into ~/.local/share/swisseph
# (the same files, from the same place, as the ./transits and ./natal wrappers).
# The venv uses python 3.11 on purpose: pyswisseph publishes prebuilt wheels only
# for CPython <= 3.11, so 3.11 installs without a compiler (see requirements.txt).
# Exit 0 = venv + ephemeris ready; 1 = venv/install/ephe/import failed;
# 2 = refused (the dev machine's hostname, or a path under the owner's home there).
set -u
local_host=${CLOUD_SETUP_LOCAL_HOST:-steamdeck}
owner_user=${CLOUD_SETUP_OWNER_USER:-deck}   # the dev machine's username; its home must never be a repo path here
deck_home="/home/$owner_user"
case "$(uname -n)" in "$local_host") echo "cloud setup: refusing on the dev machine ($(uname -n))" >&2; exit 2 ;; esac
for p in "$(pwd -P)"; do
  case "$p" in "$deck_home"|"$deck_home"/*) echo "cloud setup: refusing a path under the owner's home ($deck_home)" >&2; exit 2 ;; esac
done

echo "== host"
uname -n; nproc
. /etc/os-release 2>/dev/null && echo "$PRETTY_NAME"
echo "python3: $(command -v python3 || echo MISSING)"
echo "git: $(command -v git || echo MISSING)"
echo "uv: $(command -v uv || echo MISSING)"
echo "curl: $(command -v curl || echo MISSING)"
echo "node: $(command -v node || echo MISSING)"

echo "== venv"
# The venv uses python 3.11 on purpose: pyswisseph publishes prebuilt wheels only
# for CPython <= 3.11, so 3.11 installs without a compiler (see requirements.txt).
# Reuse accepts 3.10-3.11 (the CI matrix legs build 3.10 venvs first; pytest 9.2
# needs >= 3.10); anything newer, older or unprobeable is rebuilt through the same
# create chain below (--clear wipes the stale venv without a bare rm of repo paths).
# A failed uv attempt falls through to the python3.11 branch instead of stopping.
if [ -x .venv/bin/python ] && \
    .venv/bin/python -c 'import sys; sys.exit(0 if (3, 10) <= sys.version_info[:2] <= (3, 11) else 1)' 2>/dev/null; then
  echo "venv exists; reusing"
elif command -v uv >/dev/null 2>&1; then
  [ -x .venv/bin/python ] && echo "venv: rebuilding; the existing interpreter is $(.venv/bin/python --version 2>&1 || echo broken), need <= 3.11"
  # A uv too old for --clear (or --managed-python) rejects the attempt outright;
  # fall through to the python3.11 branch instead of stopping when it would work.
  if uv venv --managed-python --python 3.11 --seed --clear .venv; then
    :
  elif command -v python3.11 >/dev/null 2>&1; then
    echo "venv: uv attempt failed; using python3.11"
    python3.11 -m venv --clear .venv || { echo "venv: FAILED (python3.11 -m venv)"; exit 1; }
  else
    # uv present but failed and no python3.11: a broken uv is a setup fault worth surfacing, and falling through would hand the run to the bare-python3 fallback that rebuilds from source on every setup run.
    echo "venv: FAILED (uv)"; exit 1
  fi
elif command -v python3.11 >/dev/null 2>&1; then
  [ -x .venv/bin/python ] && echo "venv: rebuilding; the existing interpreter is $(.venv/bin/python --version 2>&1 || echo broken), need <= 3.11"
  python3.11 -m venv --clear .venv || { echo "venv: FAILED (python3.11 -m venv)"; exit 1; }
else
  echo "venv: python3.11 not found, falling back to $(python3 --version 2>&1); pyswisseph will build from source and needs a C compiler; without uv or python3.11 this rebuild repeats on every setup run"
  [ -x .venv/bin/python ] && echo "venv: rebuilding; the existing interpreter is $(.venv/bin/python --version 2>&1 || echo broken), need <= 3.11"
  python3 -m venv --clear .venv || { echo "venv: FAILED (python3 -m venv)"; exit 1; }
fi
# uv-created venvs carry no pip; drive installs through uv when it exists (as the
# ./transits wrapper does), plain pip otherwise (python3 -m venv always seeds it).
if command -v uv >/dev/null 2>&1; then
  uv pip install --quiet --python .venv/bin/python -r requirements-dev.txt || { echo "install: FAILED"; exit 1; }
else
  .venv/bin/pip install --quiet --upgrade pip
  .venv/bin/pip install --quiet -r requirements-dev.txt || { echo "install: FAILED"; exit 1; }
fi
.venv/bin/python -c "import swisseph" || { echo "import: FAILED (swisseph)"; exit 1; }
.venv/bin/python --version

echo "== ephemeris"
ephe="$HOME/.local/share/swisseph"
mkdir -p "$ephe"
rc=0
# Every ephemeris file is verified by sha256 — cached and freshly fetched alike — so a
# truncated or corrupted download is rejected before use. One flow per file: an existing
# file is verified; a failed verification or a missing file is re-fetched once into a
# temp file, verified, and moved into place atomically; any failure after that leaves
# the final path untouched and fails the script (a crashed run may leave a .tmp.$$
# file behind — inert litter the next run ignores). The fetch URL pins an upstream
# commit, so upstream drift cannot break fresh setups; a refresh bumps the commit and
# the hashes together in one change (cross-check each new hash against the bytes the
# new commit serves; the GitHub blob sha is the second channel).
ephe_url="https://raw.githubusercontent.com/aloistr/swisseph/06678c788c5e944fae05c808113d55b88ece3733/ephe"
for f in sepl_18.se1 semo_18.se1 seas_18.se1 sefstars.txt; do
  case "$f" in
    sepl_18.se1)  sha=9f057b316b1890a7f9340d0bf92db96edbab4939dbcc54762b62f6a70a059eb0 ;;
    semo_18.se1)  sha=1ca07bd67c24374d77226180c20a4f9996cba013697894810518e7eb582ca4f7 ;;
    seas_18.se1)  sha=911a60ed2d706049dab426c03ebc58978fbef20ffd22f9ad957daa2a721e7d89 ;;
    sefstars.txt) sha=a9e3fbc1ac121f36458e2829848b41913d5d13b90c2b8c905bfb3811cea55599 ;;
  esac
  if [ -s "$ephe/$f" ] && echo "$sha  $ephe/$f" | sha256sum -c - >/dev/null 2>&1; then
    echo "ephe: ok (existing $f)"
  else
    tmp="$ephe/$f.tmp.$$"
    # --retry-all-errors needs curl 7.71 or newer; an older curl stops on the unknown
    # option, which shows here as a failed download.
    if command -v curl >/dev/null 2>&1 && curl -fsSL -o "$tmp" "$ephe_url/$f" --retry 6 --retry-all-errors --retry-delay 15 \
        && echo "$sha  $tmp" | sha256sum -c - >/dev/null 2>&1 && mv -fT "$tmp" "$ephe/$f"; then
      echo "ephe: fetched $f (sha256 ok)"
    else
      rm -f "$tmp"
      echo "ephe: FAILED $f (sha256 mismatch or fetch failed; if upstream re-exported the file, update the pinned hash)"
      rc=1
    fi
  fi
done
# Asteroid 1181 (Lilith) is in engine.POINTS, so natal_chart needs it; aloistr's
# GitHub does not carry the ast1 files, and ephe.scryr.io (engine.py's named source)
# 403s datacenter IPs. First choice is this repo's own ephe-ast1 branch (the VM's
# clone is already authenticated; the branch-first choice is load-bearing); scryr is
# the fallback for machines it serves. Either way the bytes must match the pinned hash.
ast1="$ephe/ast1/se01181s.se1"
ast1_sha=cbc77938627e92358320f4fb3cd260f9d08585e41a559ce490a6f9d10f034dd6
mkdir -p "$ephe/ast1"
ast1_fetch() {
  local tmp="$ast1.tmp.$$"
  # Verify before the move (as ephe_get does): a failed repair leaves the final path untouched.
  if git fetch --depth 1 origin ephe-ast1 >/dev/null 2>&1 && git show FETCH_HEAD:se01181s.se1 > "$tmp" && echo "$ast1_sha  $tmp" | sha256sum -c - >/dev/null 2>&1 && mv -fT "$tmp" "$ast1"; then
    ast1_src="from origin branch ephe-ast1"; return 0
  fi
  rm -f "$tmp"
  if command -v curl >/dev/null 2>&1 && curl -fsSL -o "$tmp" "https://ephe.scryr.io/ephe/ast1/se01181s.se1" --retry 5 --retry-delay 5 && echo "$ast1_sha  $tmp" | sha256sum -c - >/dev/null 2>&1 && mv -fT "$tmp" "$ast1"; then
    ast1_src="from ephe.scryr.io"; return 0
  fi
  rm -f "$tmp"
  return 1
}
if [ -s "$ast1" ] && echo "$ast1_sha  $ast1" | sha256sum -c - >/dev/null 2>&1; then
  echo "ephe: ok (existing ast1/se01181s.se1)"
else
  ast1_src=""
  if ast1_fetch && echo "$ast1_sha  $ast1" | sha256sum -c - >/dev/null 2>&1; then
    echo "ephe: fetched ast1/se01181s.se1 $ast1_src (sha256 ok)"
  else
    echo "ephe: FAILED ast1/se01181s.se1 (sha256 mismatch or fetch failed; if upstream changed the file, update the pinned hash)"
    rc=1
  fi
fi
[ "$rc" -eq 0 ] || exit 1

echo "== engine"
.venv/bin/python -c "import engine; print('engine import: ok')" || { echo "import: FAILED (engine)"; exit 1; }
.venv/bin/python -c "import engine; print('ephe: ok' if engine.ephe_ready() else 'ephe: MISSING')" || { echo "import: FAILED (ephe check)"; exit 1; }
echo "setup: ok"
