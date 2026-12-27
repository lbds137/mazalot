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

## Privacy

The birth data arrives with each call. The server reads no chart file, stores nothing, and logs only
method names and timings. Your AI client and its provider do see the birth data and the answers.
