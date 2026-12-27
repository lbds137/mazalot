# Setup shared by the start scripts (transits, mcp-server): fetch the ephemeris files into
# ~/.local/share/swisseph and build the Python environment in .venv beside this file,
# repairing either when a piece goes missing. Sourced, never run: a start script sets here
# first, then sources this file.
# Every ephemeris file is verified by sha256, cached and freshly fetched alike, so a
# truncated or corrupted download is rejected before use. One flow per file: an existing
# file is verified; a failed verification or missing file is re-fetched once into a temp
# file, verified, and moved into place atomically; any failure after that leaves the
# final path untouched and fails the script (this file is sourced under the caller's
# set -euo pipefail — nothing dies silently; ephe_get prints nothing to stdout on
# success — ./mcp-server's client speaks protocol on stdout). A crashed run may leave a
# .tmp.$$ file behind: inert litter the next run ignores. Each pin must match the bytes
# its URL serves; the fetch URL pins an upstream commit, so upstream drift cannot break
# fresh setups (a refresh bumps the commit and the hashes together in one change —
# cross-check each new hash against the bytes the new commit serves; the GitHub blob sha
# is the second channel).
venv="$here/.venv"
ephe="$HOME/.local/share/swisseph"
ephe_url="https://raw.githubusercontent.com/aloistr/swisseph/06678c788c5e944fae05c808113d55b88ece3733/ephe"
# ephe_get <name> <sha> <url>: verify-or-refetch once; silent on success. When ephe_spare
# is set, it is a second address for the same bytes, tried when the first one fails.
ephe_get() {
  if [ -s "$ephe/$1" ] && echo "$2  $ephe/$1" | sha256sum -c - >/dev/null 2>&1; then
    return 0
  fi
  command -v curl >/dev/null || { echo "ephe: FAILED $1 (curl is needed to download it; please install curl)" >&2; exit 1; }
  local tmp="$ephe/$1.tmp.$$" url
  for url in "$3" ${ephe_spare:+"$ephe_spare"}; do
    if curl -fsSL -o "$tmp" "$url" --retry 3 && echo "$2  $tmp" | sha256sum -c - >/dev/null 2>&1 && mv -fT "$tmp" "$ephe/$1"; then
      return 0
    fi
    rm -f "$tmp"
  done
  echo "ephe: FAILED $1 (sha256 mismatch or fetch failed; if upstream re-exported the file, update the pinned hash)" >&2
  exit 1
}
mkdir -p "$ephe"
ephe_get sepl_18.se1  9f057b316b1890a7f9340d0bf92db96edbab4939dbcc54762b62f6a70a059eb0 "$ephe_url/sepl_18.se1"
ephe_get semo_18.se1  1ca07bd67c24374d77226180c20a4f9996cba013697894810518e7eb582ca4f7 "$ephe_url/semo_18.se1"
ephe_get seas_18.se1  911a60ed2d706049dab426c03ebc58978fbef20ffd22f9ad957daa2a721e7d89 "$ephe_url/seas_18.se1"
ephe_get sefstars.txt a9e3fbc1ac121f36458e2829848b41913d5d13b90c2b8c905bfb3811cea55599 "$ephe_url/sefstars.txt"
# Asteroid 1181 (Lilith) — natal needs it (engine.POINTS); aloistr's GitHub does not
# carry the ast1 tree, ephe.scryr.io does. That site refuses hosted machines (403), so the
# spare address is this repo's own copy, on its ephe-ast1 branch.
# .claude/cloud/setup.sh fetches the same files with the same hashes: change both together
# (tests/test_ephe_fetch.py compares them).
mkdir -p "$ephe/ast1"
ephe_spare="https://raw.githubusercontent.com/lbds137/mazalot/ephe-ast1/se01181s.se1"
ephe_get ast1/se01181s.se1 cbc77938627e92358320f4fb3cd260f9d08585e41a559ce490a6f9d10f034dd6 "https://ephe.scryr.io/ephe/ast1/se01181s.se1"

# pyswisseph has ready-made builds for Python 3.10 and 3.11, and none for 3.12 or newer: there
# it is compiled. So uv comes first (it downloads Python 3.11 by itself), then an installed
# 3.11 or 3.10, and whatever python3 is last.
build_venv() {
  local py
  if command -v uv >/dev/null; then
    uv venv --quiet --clear --python 3.11 "$venv" && uv pip install --quiet --python "$venv/bin/python" -r "$here/requirements.txt" && return 0
  fi
  for py in python3.11 python3.10 python3; do
    command -v "$py" >/dev/null && "$py" -c 'import sys; sys.exit(sys.version_info < (3, 10))' || continue
    "$py" -m venv --clear "$venv" && "$venv/bin/python" -m pip install --quiet --disable-pip-version-check -r "$here/requirements.txt" && return 0
  done
  return 1
}
# The setup reads no input and writes to stderr only: ./mcp-server's client speaks its
# protocol on stdin and stdout.
if ! "$venv/bin/python" -c 'import swisseph' >/dev/null 2>&1 </dev/null; then
  echo "Setting up Python and Swiss Ephemeris (first run only)..." >&2
  if ! build_venv </dev/null >&2; then
    if command -v uv >/dev/null; then
      echo "Setup failed, although uv is installed: its error is above. An old uv may need an update (uv self update)." >&2
    else
      echo "Setup failed. The easiest fix: install uv (https://docs.astral.sh/uv/) and run this again; it downloads a Python that works. Without uv you need Python 3.11 or 3.10 with its venv module, or a newer Python and a C compiler." >&2
    fi
    exit 1
  fi
fi
