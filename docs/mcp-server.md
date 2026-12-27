# MCP server

`mcp-server` gives an AI agent the same calculations as the [command-line tools](command-line.md),
over the Model Context Protocol (stdio). The agent's program starts it; there is nothing to host.

## Setup

1. Follow the [setup for the command-line tools](command-line.md#setup), up to and including the
   `./natal` example. That does the first-run download, which might otherwise outlast your client's
   patience.
2. Add the server to your MCP client, with the full path to your copy:

```json
{"command": "/path/to/mazalot/mcp-server", "args": []}
```

Many clients want that under a name, inside `mcpServers`:

```json
{"mcpServers": {"mazalot": {"command": "/path/to/mazalot/mcp-server", "args": []}}}
```

## Tools

| Tool | What it returns |
| --- | --- |
| `mazalot_natal` | the birth chart as facts: ayanamsa, sidereal and tropical longitudes, house cusps, chara karakas, karakamsa |
| `mazalot_transits` | positions now, aspects within orb, and the exact hits and stations in the days ahead |
| `mazalot_eclipses` | every eclipse in a period, with what can be seen from the birthplace |
| `mazalot_year` | one calendar year of exact transits, sidereal sign changes and eclipses |

The answers are JSON facts, with no interpretation. Sidereal longitudes are Lahiri and the others
tropical; times are ISO strings in the chart's time zone.

Every tool takes `datetime_utc`, `lat`, `lon` and an optional `tz`, which mean the same as in the
[chart file](command-line.md#the-chart-file). All but `mazalot_eclipses` also take `house_system`. The
server describes the other options to the client itself.

Every answer ends with `settings`: the birth moment in UTC as the server read it, the house system
(`null` for eclipses, which use none), the ayanamsa, the node, the time zone and the ephemeris version.
The ayanamsa is the true Lahiri value, with nutation, as in the command-line tools and the web page. The
`node` setting (`"mean"`) is the one used wherever a result gives only one node.

## Differences from the web page

The server and the command-line tools use Swiss Ephemeris. The [Natal Orrery page](../natal-orrery/README.md)
calculates in the browser with shorter models of the planets and the Moon, so its places differ a little.
The largest differences in 1,905 moments from 1900 to 2026:

| Point | Largest difference |
| --- | --- |
| Sun, Moon | 2.2″, 4.6″ |
| Mercury, Venus | 10.5″, 20.4″ |
| Uranus, Neptune | 12.1″, 18.5″ |
| true node | 21″ |
| true Lilith | 10.5′ (3.4′ on average): it follows the Moon's orbit at one instant, so a small error in the Moon grows |

After 2026 the two also expect the Earth's rotation to slow down at different rates. By 2099 their clocks are 108
seconds apart, which moves the Moon by up to about 67″. The page uses the true node unless you choose the mean
one; the tools use the mean node wherever only one is given.

## Privacy

The birth data arrives with each call. The server reads no chart file, stores nothing, and logs only
method names and timings. Your AI client and its provider do see the birth data and the answers.
