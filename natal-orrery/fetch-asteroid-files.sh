#!/usr/bin/env bash
# Puts the asteroid files build-asteroids.py reads into the ephemeris folder, from this repo's ephe-ast1 branch,
# each checked against its pinned sha256. The planet files and 1181 Lilith come with `./transits` or .claude/cloud/setup.sh,
# which use the default folder; with MAZALOT_EPHE_PATH set, copy those there yourself.
set -euo pipefail
cd "$(dirname "$0")"
ephe="${MAZALOT_EPHE_PATH:-$HOME/.local/share/swisseph}"
fetched= tmp=
trap 'rm -f "$tmp"' EXIT
while read -r sha dir file; do
  if echo "$sha  $ephe/$dir/$file" | sha256sum -c - >/dev/null 2>&1; then echo "ok (existing) $dir/$file"; continue; fi
  # a named ref, because another git fetch in the same checkout can overwrite FETCH_HEAD
  if [ -z "$fetched" ]; then git fetch --quiet origin +ephe-ast1:refs/remotes/origin/ephe-ast1; fetched=refs/remotes/origin/ephe-ast1; fi
  mkdir -p "$ephe/$dir"
  tmp="$ephe/$dir/$file.tmp.$$"
  git show "$fetched:$file" > "$tmp"
  echo "$sha  $tmp" | sha256sum -c - >/dev/null 2>&1 || { echo "FAILED $file: its sha256 is not the pinned one" >&2; exit 1; }
  mv -fT "$tmp" "$ephe/$dir/$file"
  echo "fetched $dir/$file"
done <<'FILES'
3771afe9fe1c17a0c82724e29ff6ae0a273311f46e7856db8c22c224a73cad4b ast0 se00100s.se1
cd13400e2b3a390dcdf8da38d4e942e05a5dc8c51cc315dd79a5fc72c1944a8d ast4 se04227s.se1
820f08aba963593caa3cf51d058eb182b7f66d79e4d48566ae22d781d0ac4fb1 ast50 se50000s.se1
4cd49d10d102bc3c78a9591d2847b6a5ceb8b0e15afce6b6016d880eef4a142a ast90 se90377s.se1
7f240a0b6582de68d25a42aa718b458306ea99dc6f8642c9de73287a14896a0d ast90 se90482s.se1
f4f04a0df664e5b434736f5f0805614554ae5dc9fb4d4456ac71e5057c6c5c01 ast136 s136108s.se1
37b5320af5867002ceee1849325a8230ac42a4628e20dd034499aa4aa6e5ef7f ast136 s136199s.se1
4ba93e9b989ab3c99b8dcd0f1976b2ac627b184e02d4634d5fa4eb8d416e14f9 ast136 s136472s.se1
FILES
