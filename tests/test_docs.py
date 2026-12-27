"""The public docs keep up with the code: every command-line option stands in its own tool's section of
docs/command-line.md, and every MCP tool and every option all tools share is in docs/mcp-server.md. No ephemeris needed."""

import re
from pathlib import Path

import pytest

import mcp_server

ROOT = Path(__file__).resolve().parent.parent
TOOLS = ("natal", "transits", "eclipses", "year")
COMMAND_LINE = (ROOT / "docs" / "command-line.md").read_text()


def section(tool: str) -> str:
    """The text under '## <tool>', up to the next heading."""
    found = re.search(rf"^## {tool}\n(.*?)(?=^## |\Z)", COMMAND_LINE, re.MULTILINE | re.DOTALL)
    assert found, f"docs/command-line.md has no '## {tool}' section"
    return found.group(1)


@pytest.mark.parametrize("tool", TOOLS)
def test_every_option_is_in_its_tools_section(tool):
    options = re.findall(r'add_argument\((?:"-\w", *)?"(--[a-z-]+)"', (ROOT / f"{tool}.py").read_text())
    assert "--chart" in options, f"no options found in {tool}.py: this test no longer reads its parser"
    text = section(tool)
    missing = [o for o in options if not re.search(rf"{o}(?![a-z-])", text)]
    assert not missing, f"docs/command-line.md, section {tool}: not mentioned: {missing}"
    # and the other way round: nothing documented that the tool does not take
    unknown = set(re.findall(r"(?<![\w-])--[a-z][a-z-]*", text)) - set(options)
    assert not unknown, f"docs/command-line.md, section {tool}: no such option: {unknown}"


def test_every_mcp_tool_is_documented_and_no_other():
    text = (ROOT / "docs" / "mcp-server.md").read_text()
    names = {t["name"] for t in mcp_server.TOOLS}
    assert names and set(re.findall(r"\bmazalot_[a-z]+\b", text)) == names
    shared = set.intersection(*(set(t["inputSchema"]["properties"]) for t in mcp_server.TOOLS))
    assert {"datetime_utc", "lat", "lon"} <= shared
    assert not [p for p in shared if f"`{p}`" not in text]


def test_the_front_page_names_every_tool():
    text = (ROOT / "README.md").read_text()
    assert not [t for t in (*TOOLS, "mcp-server") if f"| `{t}` |" not in text]


@pytest.mark.parametrize("page", ["README.md", "CONTRIBUTING.md", "docs/command-line.md", "docs/mcp-server.md"])
def test_links_inside_the_repository_lead_somewhere(page):
    links = re.findall(r"\]\((?!https?:|#)([^)#]+)", (ROOT / page).read_text())
    assert links, f"no links found in {page}"
    assert not [l for l in links if not ((ROOT / page).parent / l).exists()]
