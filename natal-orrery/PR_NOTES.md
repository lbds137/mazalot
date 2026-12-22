# Natal Orrery

A natal chart and sky explorer that runs as one self-contained HTML file. It works offline with no install, and it makes no network requests unless the reader asks for an AI reading.

## What the page does

- **Charts:** tropical, sidereal and draconic wheels, a North Indian diamond, Zenith 3D and Orrery 3D views, divisional charts (vargas), transits, synastry and composite charts.
- **Inspector and Positions:** an inspector for every point, plus positions, aspects, lots, apsides, the Black Moon (mean, interpolated and true), decans with upright tarot meanings, and an Alfonsine star and constellation layer.
- **Timing:** Vimshottari and Yogini dashas, Zodiacal Releasing, Chara dasha, Firdaria, profections, the progressed Moon, and muhurta (Tara bala, Chandrabala and night planetary hours).
- **Jyotish:** Sudarsana chakra, Ashtakavarga, Sarvatobhadra, Kota chakra, arudhas and special lagnas, a Saturn timeline, Shoola and Kalanala drawn as Kali's trident, and a Tripataki year chart.
- **Your layer:** gana counts, gandanta knots, the ishta-devata seat, transit flags, an eclipse hit scanner, and the Tree of Life (Sefirot, with a Qliphothic view). All of it is built from standard correspondences and works for any chart.
- **Pro math:** midpoints, a 90° dial, harmonics, lots, parans, returns, primary directions, Chiron and asteroids, and astrocartography.
- **Reading:** a written reading for each chart, plus an optional AI reading that uses the reader's own API key.
- **Glosses:** deity names follow Shakta glosses (the Mahavidyas and Nityas).
- **Method notes:** every method choice has a neutral "Method:" note that ends with a tagged source: classical text, modern author, software convention, or this tool's interpretation.
- **Simple / Advanced switch:** Simple shows the core panels and Advanced shows everything.
- **Public mode:** hides personal material such as chart notes, the birthplace and the devata map.
- **Export:** the wheel and the diamond can be saved as SVG or PNG.
- **Phones:** the layout works at phone width. Dense chakra drawings scroll sideways so their labels stay readable.

## Source and build

`src/` holds the page split into readable pieces. `build.mjs` joins them back into the single file.

```
node build.mjs                 # writes dist/Natal_Orrery.html
node build.mjs path/to/out.html
```

It uses Node 18 or later, with no dependencies and no frameworks. The output matches `dist/Natal_Orrery.html` byte for byte.

| Folder | Contents |
|---|---|
| `src/index.html` | Page skeleton; each `{{include:path}}` is replaced by that file |
| `src/styles/` | `app.css`, and `fonts.css` with the embedded woff2 fonts |
| `src/engine/` | Astronomy Engine, unchanged |
| `src/chart/` | Chart math: houses, ayanamsas, nakshatras, vargas, dashas, lots, Lilith, parans |
| `src/data/` | Content texts, the city list, Alfonsine stars and constellations, lunar mansions, Method-note sources, the world land outline |
| `src/app/` | State, layers, the wheel, diamond and 3D views, tabs, render and events, the birth form and boot |
| `src/panels/` | One file per panel |
| `src/jyotish/` | The Jyotish tab, Your layer and muhurta |

The files in `app/`, `panels/` and `jyotish/` are not ES modules. The build joins them, in the order listed in `src/index.html`, into one function scope.

`optional/Natal_Orrery-asteroids.js` is not part of the build. To use it, place it next to the built page, or load it through the page's file picker. The page works without it.

## Licences

- **The page itself:** AGPL-3.0-only, like the rest of the repository (`LICENSE` in its root). The parts below keep their own licences.
- **Astronomy Engine** by Don Cross: MIT. It is embedded unchanged, and the author's credit stays in the file.
- **Inter, Cormorant Garamond and JetBrains Mono:** SIL Open Font License 1.1. They are embedded as woff2, with the credit in the `bundled-fonts` style block.
- **City list:** GeoNames, CC BY 4.0. The credit is in the page.
- **World land outline:** Natural Earth 1:110m, public domain, taken from world-atlas (ISC).
- **Optional asteroid file:** this covers Chiron, 1181 Lilith, 4227 Kaali and 100 Hekate from 1800 to 2099. It is derived from the Swiss Ephemeris and licensed under AGPL-3.0-or-later, or a Swiss Ephemeris commercial licence. It is kept apart only because it is optional.
- **Worth a look:**
  - The Uranian (Hamburg) points use the orbital elements published in Swiss Ephemeris `seorbel.txt`.
  - The Kota pala table, 28 by 4 planet numbers, matches the one in PyJHora (AGPL-3.0). It is a short factual table from the Jagannatha Hora convention.
  - The Tripataki steps follow VedAstro's reconstruction.

## Privacy design

- **No chart data in the file:** the page ships with no charts, birth data, places or coordinates. Charts live only in the browser's localStorage.
- **No owner details:** the page has no author meta tag and no owner name, email, login or ID. The only email address in the file is in Astronomy Engine's MIT credit.
- **Public mode:** hides chart notes, the devata map and its extended reading, and the birthplace dot and nearby-lines table on the astrocartography map.
- **Two export types:** Export Full keeps the place and the exact coordinates. Export Public drops the place, the chart's name and every note, and rounds the coordinates to 0.5°.
- **AI reading:**
  - It sends only the written reading text, after removing the name, date, time, time zone, place, coordinates, notes and sealed commentary (the partner's too, in synastry and composite), and every written-out date, such as a solar return date. The planet positions are sent: they are the chart itself, and the page says so.
  - The exact text that will be sent is shown before sending.
  - The request goes straight from the browser to the chosen provider, Anthropic or OpenRouter.
  - The key stays in memory unless the reader ticks "Remember", and it is never written into exported files.

## Testing

- **Made-up charts only:** every test used invented charts. No real person's data was used.
- **Regression runs:** light and dark themes at desktop and phone widths (360, 375, 390 and 700 px) found no page errors and no sideways page overflow.
- **Other cases covered:**
  - Simple, Advanced and Public modes
  - a chart with an unknown birth time
  - births outside the asteroid file's range
  - the asteroid file loaded beside the page and through the picker
  - SVG and PNG export
  - a source build that matches the built file
- **Accuracy:**
  - Primary directions were checked against pyswisseph to within 0.005°.
  - The Hamburg points match Swiss Ephemeris to within 0.5′.
  - The asteroid positions match Swiss Ephemeris to within 7″.
- **AI reading:**
  - It was tested through OpenRouter.
  - The Anthropic path is untested against the live API.
  - A leak test on a made-up chart found no name, date, time, place or coordinates in the outgoing request.
