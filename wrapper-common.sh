# Setup shared by the mazalot wrappers (transits, mcp-server): fetch the ephemeris files
# and build the Python environment, repairing either when a piece goes missing. Sourced,
# never run: a wrapper sets here, venv, ephe, uv and box first, then sources this file.

mkdir -p "$ephe"
for f in sepl_18.se1 semo_18.se1 seas_18.se1 sefstars.txt; do
  [ -s "$ephe/$f" ] || curl -fsSL -o "$ephe/$f" "https://raw.githubusercontent.com/aloistr/swisseph/master/ephe/$f"
done
# Asteroid 1181 (Lilith) — natal needs it (engine.POINTS); aloistr's GitHub does not
# carry the ast1 tree, ephe.scryr.io does.
mkdir -p "$ephe/ast1"
[ -s "$ephe/ast1/se01181s.se1" ] || curl -fsSL -o "$ephe/ast1/se01181s.se1" "https://ephe.scryr.io/ephe/ast1/se01181s.se1"

# The setup sessions read no input — and a distrobox session would otherwise drain the
# caller's stdin, which mcp-server's client is speaking protocol on. Never leave one
# inheriting a pipe. Their stdout goes to stderr too: ./mcp-server's client reads the
# protocol on stdout.
if ! box "$venv/bin/python" -c 'import swisseph' >/dev/null 2>&1 </dev/null; then
  echo "Setting up Swiss Ephemeris in the tools box (about a minute, first run only)..." >&2
  [ -x "$venv/bin/python" ] || "$uv" venv --quiet --python 3.13 "$venv" </dev/null >&2
  box "$uv" pip install --quiet --python "$venv/bin/python" pyswisseph </dev/null >&2
fi
