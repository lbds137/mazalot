"""The start scripts' Python setup (the end of wrapper-common.sh), with stand-ins for uv and Python: which one it
takes, what it says when none works, and that nothing reaches stdout, where ./mcp-server's client reads its protocol.
No network and no real environment."""

import subprocess
from pathlib import Path

import pytest

WRAPPER = Path(__file__).resolve().parent.parent / "wrapper-common.sh"
NOISE = 'echo "noise on stdout"; echo "$0 $*" >> "$LOG"\n'
# a python that makes an environment: `-m venv --clear DIR` puts a python in DIR that can do everything asked of it
WORKS = (NOISE + 'case "$*" in "-m venv --clear "*) /bin/mkdir -p "$4/bin"; printf "#!/bin/sh\\necho noise\\n" > "$4/bin/python";'
         ' /bin/chmod +x "$4/bin/python";; esac\n')
TOO_OLD = NOISE + 'case "$1" in -c) exit 1;; esac\n'
FAILS = NOISE + "exit 2\n"


@pytest.fixture
def setup(tmp_path):
    def run(**stand_ins):
        path, log = tmp_path / "path", tmp_path / "log"
        path.mkdir(), log.touch()
        for name, body in stand_ins.items():
            f = path / name.replace("_", ".")
            f.write_text("#!/bin/sh\n" + body)
            f.chmod(0o755)
        text = WRAPPER.read_text()
        block = text[text.index("build_venv() {"):]
        script = f'set -euo pipefail\nhere="{tmp_path}"\nvenv="$here/.venv"\n{block}\necho READY >&2\n'
        result = subprocess.run(["/bin/bash", "-c", script], capture_output=True, text=True,
                                env={"PATH": str(path), "LOG": str(log)})
        assert result.stdout == ""
        return result, log.read_text()
    return run


def test_without_uv_an_older_named_python_comes_before_python3(setup):
    result, log = setup(python3_10=WORKS, python3=WORKS)
    assert result.returncode == 0 and result.stderr.endswith("READY\n")
    assert "/python3.10 -m venv" in log and "/python3 " not in log


def test_a_failing_uv_falls_through_to_python(setup):
    result, log = setup(uv=FAILS, python3_11=WORKS)
    assert result.returncode == 0 and "/uv venv" in log and "/python3.11 -m venv" in log


@pytest.mark.parametrize("stand_ins, says", [
    ({}, "install uv"), ({"python3": TOO_OLD}, "install uv"), ({"python3": FAILS}, "install uv"),
    ({"uv": FAILS}, "uv self update"),
])
def test_when_nothing_works_it_says_what_to_do(setup, stand_ins, says):
    result, log = setup(**stand_ins)
    assert result.returncode == 1 and says in result.stderr and "READY" not in result.stderr
    assert "-m venv" not in log


def test_an_environment_that_works_is_left_alone(setup, tmp_path):
    python = tmp_path / ".venv" / "bin" / "python"
    python.parent.mkdir(parents=True)
    python.write_text("#!/bin/sh\nexit 0\n")
    python.chmod(0o755)
    result, log = setup(uv=FAILS)
    assert result.returncode == 0 and result.stderr == "READY\n" and log == ""
