#!/usr/bin/env bash
# Cloud VM setup for the mazalot repo (cloud suite adoption), run once by
# .claude/cloud/step0.md. Builds the repo venv, installs requirements-dev.txt,
# and fetches the Swiss Ephemeris data files into ~/.local/share/swisseph
# (the same files, from the same place, as the ./transits and ./natal wrappers).
# The venv uses python 3.11 on purpose: pyswisseph publishes prebuilt wheels only
# for CPython <= 3.11, so 3.11 installs without a compiler (see requirements-dev.txt).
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

echo "== venv"
if [ -x .venv/bin/python ]; then
  echo "venv exists; reusing"
elif command -v uv >/dev/null 2>&1; then
  uv venv --managed-python --python 3.11 --seed .venv || { echo "venv: FAILED (uv)"; exit 1; }
elif command -v python3.11 >/dev/null 2>&1; then
  python3.11 -m venv .venv || { echo "venv: FAILED (python3.11 -m venv)"; exit 1; }
else
  echo "venv: python3.11 not found, falling back to $(python3 --version 2>&1); pyswisseph will build from source and needs a C compiler"
  python3 -m venv .venv || { echo "venv: FAILED (python3 -m venv)"; exit 1; }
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
for f in sepl_18.se1 semo_18.se1 seas_18.se1 sefstars.txt; do
  if [ -s "$ephe/$f" ]; then
    echo "ephe: ok (existing $f)"
  elif command -v curl >/dev/null 2>&1 && curl -fsSL -o "$ephe/$f" \
      "https://raw.githubusercontent.com/aloistr/swisseph/master/ephe/$f" && [ -s "$ephe/$f" ]; then
    echo "ephe: fetched $f"
  else
    echo "ephe: FAILED $f (curl missing or download failed)"
    rc=1
  fi
done
# Asteroid 1181 (Lilith) is in engine.POINTS, so natal_chart needs it; aloistr's
# GitHub does not carry the ast1 files, and ephe.scryr.io (engine.py's named source)
# 403s datacenter IPs. First choice is this repo's own ephe-ast1 branch (the VM's
# clone is already authenticated); scryr is the fallback for machines it serves.
# Either way the downloaded bytes must match the hash recorded on that branch.
ast1="$ephe/ast1/se01181s.se1"
ast1_sha=cbc77938627e92358320f4fb3cd260f9d08585e41a559ce490a6f9d10f034dd6
mkdir -p "$ephe/ast1"
if [ -s "$ast1" ]; then
  echo "ephe: ok (existing ast1/se01181s.se1)"
else
  got=""
  if git fetch --depth 1 origin ephe-ast1 >/dev/null 2>&1 && git show FETCH_HEAD:se01181s.se1 > "$ast1"; then
    got="from origin branch ephe-ast1"
  elif command -v curl >/dev/null 2>&1 && curl -fsSL -o "$ast1" \
      "https://ephe.scryr.io/ephe/ast1/se01181s.se1"; then
    got="from ephe.scryr.io"
  fi
  if [ -n "$got" ]; then
    if echo "$ast1_sha  $ast1" | sha256sum -c - >/dev/null 2>&1; then
      echo "ephe: fetched ast1/se01181s.se1 $got (sha256 ok)"
    else
      echo "ephe: FAILED ast1/se01181s.se1 (sha256 mismatch)"
      rc=1
    fi
  else
    echo "ephe: FAILED ast1/se01181s.se1 (origin fetch and scryr both unreachable)"
    rc=1
  fi
fi
[ "$rc" -eq 0 ] || exit 1

echo "== engine"
.venv/bin/python -c "import engine; print('engine import: ok')" || { echo "import: FAILED (engine)"; exit 1; }
.venv/bin/python -c "import engine; print('ephe: ok' if engine.ephe_ready() else 'ephe: MISSING')" || { echo "import: FAILED (ephe check)"; exit 1; }
echo "setup: ok"
