# Mazalot

Mazalot draws and calculates astrology charts: Western, Vedic, and traditions from several other
parts of the world.

**[Open the chart page](https://lbds137.github.io/mazalot/)**. It needs only a browser: nothing to
install, no account.

![A birth chart wheel from the page: the twelve signs around the edge, the planets and houses of a made-up chart inside, and coloured lines for the aspects between them](docs/images/chart-page.png)

<sub>The wheel for a [made-up chart](natal-orrery/example-chart.json).</sub>

## The chart page

Enter a birth date, time and place, and the page draws the chart.

- **Charts:** tropical, sidereal, draconic and Vedic divisional charts
- **Timing:** transits, progressions, solar arc, solar and lunar returns, planetary periods
- **Two people:** synastry, composite and Davison charts
- **Traditions:** Western, Vedic and World; switch off the ones you don't use
- **Simple or Advanced:** a first visit starts in Simple
- **No birth time?** Tick a box, and the page hides what it cannot know

Your charts stay in your browser. The place search and the calculations work offline, so you can also
download [`Natal_Orrery.html`](natal-orrery/dist/Natal_Orrery.html) and open it from disk. The one
exception is the optional AI reading: it sends the reading text and your API key to the provider you
choose.

Birth dates from 1800 to 2100 are supported. [How the page works](natal-orrery/README.md)

## Command-line tools and MCP server

For scripts and AI agents, the same repository has tools built on Swiss Ephemeris. They run on Linux.

| Tool | What it gives you |
| --- | --- |
| `natal` | a birth chart in several systems, as Markdown |
| `transits` | current transits, and exact dates for the days ahead |
| `eclipses` | eclipses in a period, and what can be seen from a place |
| `year` | one year of transits, sign changes and eclipses |
| `mcp-server` | the same calculations for AI agents, as four MCP tools |

```
git clone https://github.com/lbds137/mazalot.git
cd mazalot
./natal --chart examples/chart.example.json
```

What you need and every option: [command-line tools](docs/command-line.md),
[MCP server](docs/mcp-server.md).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Original orrery by Lammy / Nevae.

## AI-assisted development

Development of mazalot is AI-assisted, using several AI models from multiple providers, openly labeled as such. Every change lands by pull request after an automated AI review, the full automated test suite and CI; green checks merge it automatically, and the maintainer decides product and design questions.

## License

AGPL-3.0-only, see `LICENSE`. The tools use Swiss Ephemeris (pyswisseph and its
`.se1` data files) under Swiss Ephemeris's AGPL option; its copyright and licence
notice is preserved verbatim in `SWISS_EPHEMERIS_NOTICE`. Astronomy Engine
(Don Cross) is MIT, notice kept in its script block in `natal-orrery/dist/Natal_Orrery.html`; the
orrery's place list is GeoNames (CC BY 4.0).

Swiss Ephemeris's AGPL option asks a program offered over a network to give its
users the source of the version they run (AGPL section 13). If you host mazalot
or the orrery, publish your modified source and link it from the hosted page,
the way [machloket-client](https://github.com/lbds137/machloket-client) does.
