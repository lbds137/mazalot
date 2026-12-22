# Asteroid ephemeris files for mazalot

Swiss Ephemeris files for single asteroids and dwarf planets. `se01181s.se1` (1181 Lilith) is read by
`engine.py`'s POINTS list; all nine are read by `natal-orrery/build-asteroids.py`, which writes the
orrery's optional asteroid data. Astrodienst distributes them at ephe.scryr.io, but that host serves
403 to datacenter IPs (cloud VMs), so this branch carries copies for `.claude/cloud/setup.sh` and CI
to fetch from their authenticated clones of this repo. The interactive wrappers keep fetching
from scryr.

| File | Body | Source | Downloaded | sha256 |
|---|---|---|---|---|
| `se01181s.se1` | 1181 Lilith | https://ephe.scryr.io/ephe/ast1/se01181s.se1 | 2026-12-17 | `cbc77938627e92358320f4fb3cd260f9d08585e41a559ce490a6f9d10f034dd6` |
| `se00100s.se1` | 100 Hekate | https://ephe.scryr.io/ephe/ast0/se00100s.se1 | 2026-12-21 | `3771afe9fe1c17a0c82724e29ff6ae0a273311f46e7856db8c22c224a73cad4b` |
| `se04227s.se1` | 4227 Kaali | https://ephe.scryr.io/ephe/ast4/se04227s.se1 | 2026-12-21 | `cd13400e2b3a390dcdf8da38d4e942e05a5dc8c51cc315dd79a5fc72c1944a8d` |
| `se50000s.se1` | 50000 Quaoar | https://ephe.scryr.io/ephe/ast50/se50000s.se1 | 2026-12-21 | `820f08aba963593caa3cf51d058eb182b7f66d79e4d48566ae22d781d0ac4fb1` |
| `se90377s.se1` | 90377 Sedna | https://ephe.scryr.io/ephe/ast90/se90377s.se1 | 2026-12-21 | `4cd49d10d102bc3c78a9591d2847b6a5ceb8b0e15afce6b6016d880eef4a142a` |
| `se90482s.se1` | 90482 Orcus | https://ephe.scryr.io/ephe/ast90/se90482s.se1 | 2026-12-21 | `7f240a0b6582de68d25a42aa718b458306ea99dc6f8642c9de73287a14896a0d` |
| `s136108s.se1` | 136108 Haumea | https://ephe.scryr.io/ephe/ast136/s136108s.se1 | 2026-12-21 | `f4f04a0df664e5b434736f5f0805614554ae5dc9fb4d4456ac71e5057c6c5c01` |
| `s136199s.se1` | 136199 Eris | https://ephe.scryr.io/ephe/ast136/s136199s.se1 | 2026-12-21 | `37b5320af5867002ceee1849325a8230ac42a4628e20dd034499aa4aa6e5ef7f` |
| `s136472s.se1` | 136472 Makemake | https://ephe.scryr.io/ephe/ast136/s136472s.se1 | 2026-12-21 | `4ba93e9b989ab3c99b8dcd0f1976b2ac627b184e02d4634d5fa4eb8d416e14f9` |

Regenerate: re-download from scryr and compare the hash; if it differs, stop and re-verify before
replacing.

`LICENSE` in this branch is Swiss Ephemeris's copyright and licence notice, verbatim. The repo chose
the AGPL option (see SWISS_EPHEMERIS_NOTICE in the main repo and TASK-1 in backlog/ for the terms
research); preserving this notice on copies is the licence's condition for redistribution.
