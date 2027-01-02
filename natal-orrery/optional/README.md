# Optional asteroid data

`Natal_Orrery-asteroids.js` adds Chiron, Ceres, Pallas, Juno, Vesta, Pholus, 1181 Lilith, 4227 Kaali and 100 Hekate, and the dwarf planets and TNOs Eris, Sedna, Haumea, Makemake, Orcus and Quaoar (1800 to 2099), to the page. The page's "Get the asteroids" button (in Chiron & asteroids, in the Start here guide, and on the Overview) fetches this file from the project site — it is published beside the page there — and the browser keeps it for the next visit; the "Load asteroid file" button reads the same file from disk.

It is derived from the Swiss Ephemeris (Astrodienst AG) and licensed under the GNU AGPL 3.0 or later, or a Swiss Ephemeris commercial licence. It is kept apart only because it is optional: the page works without it.

## Rebuilding it

Never edit the file by hand. From the repo root, with `.venv` set up and the main ephemeris files in place (the first `./transits` run fetches them):

```
bash natal-orrery/fetch-asteroid-files.sh
.venv/bin/python natal-orrery/build-asteroids.py
```

`build-asteroids.py --check` writes nothing and fails if the file differs from a fresh build; CI runs it on every pull request into `main`.

| Body | Swiss Ephemeris file | Longitude every | Orbit position every |
|---|---|---|---|
| Chiron | `seas_18.se1` | 10 days | 60 days |
| Ceres | `seas_18.se1` | 8 days | 30 days |
| Pallas | `seas_18.se1` | 6 days | 30 days |
| Juno | `seas_18.se1` | 8 days | 30 days |
| Vesta | `seas_18.se1` | 8 days | 30 days |
| Pholus | `seas_18.se1` | 10 days | 60 days |
| 1181 Lilith | `ast1/se01181s.se1` | 8 days | 30 days |
| 4227 Kaali | `ast4/se04227s.se1` | 8 days | 30 days |
| 100 Hekate | `ast0/se00100s.se1` | 8 days | 30 days |
| Eris | `ast136/s136199s.se1` | 10 days | none |
| Sedna | `ast90/se90377s.se1` | 10 days | none |
| Haumea | `ast136/s136108s.se1` | 10 days | none |
| Makemake | `ast136/s136472s.se1` | 10 days | none |
| Orcus | `ast90/se90482s.se1` | 10 days | none |
| Quaoar | `ast50/se50000s.se1` | 10 days | none |

The Earth and Sun come from `sepl_18.se1` and `semo_18.se1`. The asteroid files are kept on this repo's `ephe-ast1` branch, with their source, download date and licence notice.
