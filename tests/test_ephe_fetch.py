"""Pins ephe_get's verify/refetch/delete flow: an existing file is verified; a
bad or missing one is fetched once into a temp file, verified and moved into
place atomically; a failed repair leaves the final path untouched and exits 1.

Also pins the same contract inside .claude/cloud/setup.sh: its pinned hashes
and fetch URL stay in step with wrapper-common.sh (parity), its per-file loop
continues past a failed fetch while marking rc=1, its ast1 repair verifies the
bytes BEFORE moving them into place so a failed repair leaves the final path
untouched, and its venv create chain falls through from a failed uv attempt to
python3.11 instead of stopping.

Made-up bytes only — nothing here is any person's chart data. No network: every
URL is a file:// URL into tmp_path (or a local git remote), the ephe_get body
and the setup.sh blocks are extracted and run in bash -c under set -euo
pipefail, so a bad extraction dies loudly instead of testing a phantom
function, and a stub curl (exit 1) sits first on PATH in every ast1 test so
the scryr fallback can never reach the network.
"""

import hashlib
import json
import os
import re
import shlex
import subprocess
from pathlib import Path

import pytest

WRAPPER = Path(__file__).resolve().parent.parent / "wrapper-common.sh"
SETUP = Path(__file__).resolve().parent.parent / ".claude" / "cloud" / "setup.sh"

GOOD = b"sephemeris bytes: made-up fixture data, not any person's chart data\n"
BAD = b"corrupt fixture bytes, also made-up\n"
GOOD_SHA = hashlib.sha256(GOOD).hexdigest()
NO_SUCH_URL = "file:///nonexistent-mazalot-test"

LOOP_NAMES = ("sepl_18.se1", "semo_18.se1", "seas_18.se1", "sefstars.txt")
AST1_NAME = "ast1/se01181s.se1"


def _extract_ephe_get() -> str:
    lines = WRAPPER.read_text().splitlines(keepends=True)
    out, on = [], False
    for line in lines:
        if line.startswith("ephe_get() {"):
            on = True
        if on:
            out.append(line)
            if line.rstrip("\n") == "}":
                break
    src = "".join(out)
    assert src.startswith("ephe_get() {") and "exit 1" in src, (
        "ephe_get() not extracted intact from wrapper-common.sh"
    )
    return src


def _run_ephe_get(
    tmp_path: Path, target: str, sha: str, *urls: str, path: Path | None = None,
) -> subprocess.CompletedProcess:
    """urls: the address and, when wanted, the spare one. path replaces PATH for the call."""
    script = (
        "set -euo pipefail\n"
        f'ephe={json.dumps(str(tmp_path))}\n'
        'mkdir -p "$ephe"\n'
        + _extract_ephe_get()
        + (f'PATH={shlex.quote(str(path))}\n' if path else '')
        + f'ephe_get {json.dumps(target)} {json.dumps(sha)} {" ".join(json.dumps(u) for u in urls)}\n'
        + 'echo RC_OK\n'
    )
    return subprocess.run(["bash", "-c", script], capture_output=True, text=True)


def test_fresh_fetch_verifies_and_installs(tmp_path):
    src = tmp_path / "good-src"
    src.write_bytes(GOOD)
    result = _run_ephe_get(tmp_path, "sepl_18.se1", GOOD_SHA, src.as_uri())
    assert result.returncode == 0
    assert result.stdout == "RC_OK\n"
    assert result.stderr == ""
    assert (tmp_path / "sepl_18.se1").read_bytes() == GOOD
    assert list(tmp_path.glob("*.tmp.*")) == []


def test_existing_good_file_is_reused_without_fetch(tmp_path):
    (tmp_path / "sepl_18.se1").write_bytes(GOOD)
    result = _run_ephe_get(tmp_path, "sepl_18.se1", GOOD_SHA, NO_SUCH_URL)
    assert result.returncode == 0
    assert result.stdout == "RC_OK\n"
    assert result.stderr == ""
    assert (tmp_path / "sepl_18.se1").read_bytes() == GOOD
    assert list(tmp_path.glob("*.tmp.*")) == []


def test_corrupt_cache_is_refetched(tmp_path):
    src = tmp_path / "good-src"
    src.write_bytes(GOOD)
    (tmp_path / "sepl_18.se1").write_bytes(BAD)
    result = _run_ephe_get(tmp_path, "sepl_18.se1", GOOD_SHA, src.as_uri())
    assert result.returncode == 0
    assert result.stderr == ""
    assert (tmp_path / "sepl_18.se1").read_bytes() == GOOD
    assert list(tmp_path.glob("*.tmp.*")) == []


def test_wrong_bytes_url_fails_and_cleans_up(tmp_path):
    src = tmp_path / "bad-src"
    src.write_bytes(BAD)
    result = _run_ephe_get(tmp_path, "sepl_18.se1", GOOD_SHA, src.as_uri())
    assert result.returncode == 1
    assert "ephe: FAILED" in result.stderr
    assert not (tmp_path / "sepl_18.se1").exists()
    assert list(tmp_path.glob("*.tmp.*")) == []


def test_failed_refetch_leaves_cache_untouched(tmp_path):
    (tmp_path / "sepl_18.se1").write_bytes(BAD)
    result = _run_ephe_get(tmp_path, "sepl_18.se1", GOOD_SHA, NO_SUCH_URL)
    assert result.returncode == 1
    assert "ephe: FAILED" in result.stderr
    assert (tmp_path / "sepl_18.se1").read_bytes() == BAD
    assert list(tmp_path.glob("*.tmp.*")) == []


@pytest.mark.parametrize("first", ["missing", "bad bytes"])
def test_spare_address_is_used_when_the_first_fails(tmp_path, first):
    good, bad, ephe = tmp_path / "good-src", tmp_path / "bad-src", tmp_path / "ephe"
    good.write_bytes(GOOD)
    bad.write_bytes(BAD)
    url = NO_SUCH_URL if first == "missing" else bad.as_uri()
    result = _run_ephe_get(ephe, "sepl_18.se1", GOOD_SHA, url, good.as_uri())
    assert result.returncode == 0, result.stderr
    assert result.stdout == "RC_OK\n"
    assert (ephe / "sepl_18.se1").read_bytes() == GOOD
    assert list(ephe.glob("*.tmp.*")) == []


def test_bad_bytes_at_both_addresses_fail(tmp_path):
    bad, ephe = tmp_path / "bad-src", tmp_path / "ephe"
    bad.write_bytes(BAD)
    result = _run_ephe_get(ephe, "sepl_18.se1", GOOD_SHA, bad.as_uri(), bad.as_uri())
    assert result.returncode == 1
    assert "ephe: FAILED" in result.stderr
    assert list(ephe.iterdir()) == []


def test_missing_curl_is_named(tmp_path):
    # With no programs at all, sha256sum is missing too. The empty cache is what keeps ephe_get from
    # calling it: the check of a cached file stops at "no such file", before the hash.
    no_programs = tmp_path / "bin"
    no_programs.mkdir()
    result = _run_ephe_get(tmp_path / "ephe", "sepl_18.se1", GOOD_SHA, NO_SUCH_URL, path=no_programs)
    assert result.returncode == 1
    assert "please install curl" in result.stderr


# --- F1: pin parity between wrapper-common.sh and .claude/cloud/setup.sh ----


def test_parity_setup_sh_pins_match_wrapper_common():
    wtext = WRAPPER.read_text()
    stext = SETUP.read_text()
    wurl = re.search(r'^ephe_url="([^"]+)"$', wtext, re.MULTILINE)
    surl = re.search(r'^ephe_url="([^"]+)"$', stext, re.MULTILINE)
    assert wurl and surl, "an ephe_url line is missing from one of the two files"
    assert wurl.group(1) == surl.group(1), "ephe_url differs between the two files"
    wpins = dict(re.findall(r"^ephe_get\s+(\S+)\s+([0-9a-f]{64})\b", wtext, re.MULTILINE))
    spins = dict(re.findall(r"^\s*(\S+)\)\s+sha=([0-9a-f]{64})\b", stext, re.MULTILINE))
    ast1 = re.search(r"^ast1_sha=([0-9a-f]{64})$", stext, re.MULTILINE)
    assert ast1, "ast1_sha line not found in setup.sh"
    spins[AST1_NAME] = ast1.group(1)
    assert len(wpins) == 5, f"wrapper-common.sh should yield 5 pins, found {len(wpins)}"
    assert len(spins) == 5, f"setup.sh should yield 5 pins, found {len(spins)}"
    assert wpins == spins, f"pinned hashes differ between the two files: {wpins} vs {spins}"
    # The scryr ast1 URL is hard-coded on both sides (the wrapper's ephe_get line and
    # setup.sh's ast1 curl); parity must cover it too.
    wurls = re.findall(r'^ephe_get\s+(\S+)\s+[0-9a-f]{64}\s+"([^"]+)"(?: \\)?$', wtext, re.MULTILINE)
    ast1_w = [u for name, u in wurls if name.startswith("ast1/")]
    assert len(ast1_w) == 1, (
        f"wrapper-common.sh should carry exactly one ast1 ephe_get line, found {len(ast1_w)}"
    )
    surls = re.findall(r'curl\s+-fsSL\s+-o\s+"\$tmp"\s+"([^"]+)"', stext)
    ast1_s = [u for u in surls if "ast1" in u]
    assert len(ast1_s) == 1, (
        f"setup.sh should carry exactly one ast1 curl line, found {len(ast1_s)}"
    )
    assert ast1_w[0] == ast1_s[0], (
        f"the scryr ast1 URL differs between the two files: {ast1_w[0]} vs {ast1_s[0]}"
    )


# --- F2a: setup.sh per-file loop ---------------------------------------------


def _extract_setup_loop() -> str:
    marker = f"for f in {' '.join(LOOP_NAMES)}; do"
    lines = SETUP.read_text().splitlines(keepends=True)
    start = next((i for i, l in enumerate(lines) if l.startswith(marker)), None)
    assert start is not None, f"marker {marker!r} not found in setup.sh"
    out = []
    for line in lines[start:]:
        out.append(line)
        if line.strip() == "done":
            break
    src = "".join(out)
    assert src.startswith(marker) and out and out[-1].strip() == "done", (
        "setup.sh per-file loop not extracted intact"
    )
    return src


def _swap_loop_shas(block: str, sha: str) -> str:
    out, count = [], 0
    for line in block.splitlines(keepends=True):
        stripped = line.rstrip("\n")
        m = re.fullmatch(r"(\s*)(\S+)\)\s+sha=[0-9a-f]{64}\s*;;", stripped)
        if m:
            out.append(f"{m.group(1)}{m.group(2)})  sha={sha} ;;\n")
            count += 1
        else:
            out.append(line)
    assert count == len(LOOP_NAMES), (
        f"expected {len(LOOP_NAMES)} case-arm sha lines in the setup.sh loop, found {count}"
    )
    return "".join(out)


def _run_setup_loop(tmp_path: Path, srcdir: Path, corrupt: str | None = None) -> subprocess.CompletedProcess:
    ephe = tmp_path / "ephe"
    ephe.mkdir()
    if corrupt is not None:
        (ephe / corrupt).write_bytes(BAD)
    script = (
        "set -euo pipefail\n"
        f'ephe={json.dumps(str(ephe))}\n'
        f'ephe_url={json.dumps(srcdir.as_uri())}\n'
        "rc=0\n"
        'mkdir -p "$ephe"\n'
        + _swap_loop_shas(_extract_setup_loop(), GOOD_SHA)
        + "echo RC_OK\n"
        + "echo RC=$rc\n"
    )
    return subprocess.run(["bash", "-c", script], capture_output=True, text=True, cwd=str(tmp_path))


def test_setup_fetch_loop_good_bytes_install(tmp_path):
    srcdir = tmp_path / "src"
    srcdir.mkdir()
    for name in LOOP_NAMES:
        (srcdir / name).write_bytes(GOOD)
    result = _run_setup_loop(tmp_path, srcdir)
    assert result.returncode == 0, result.stderr
    assert result.stderr == ""
    assert "RC_OK" in result.stdout and "RC=0" in result.stdout
    for name in LOOP_NAMES:
        assert (tmp_path / "ephe" / name).read_bytes() == GOOD
    assert list((tmp_path / "ephe").glob("*.tmp.*")) == []


def test_setup_fetch_loop_bad_bytes_continue_and_mark_rc(tmp_path):
    srcdir = tmp_path / "src"
    srcdir.mkdir()
    for name in LOOP_NAMES:
        (srcdir / name).write_bytes(BAD)
    result = _run_setup_loop(tmp_path, srcdir)
    assert result.returncode == 0, result.stderr
    assert "RC_OK" in result.stdout and "RC=1" in result.stdout
    assert result.stdout.count("ephe: FAILED") == len(LOOP_NAMES)
    for name in LOOP_NAMES:
        assert not (tmp_path / "ephe" / name).exists()
    assert list((tmp_path / "ephe").glob("*.tmp.*")) == []


def test_setup_fetch_loop_failed_refetch_leaves_corrupt_target_untouched(tmp_path):
    srcdir = tmp_path / "src"
    srcdir.mkdir()
    for name in LOOP_NAMES:
        (srcdir / name).write_bytes(BAD)
    result = _run_setup_loop(tmp_path, srcdir, corrupt=LOOP_NAMES[0])
    assert result.returncode == 0, result.stderr
    assert "RC_OK" in result.stdout and "RC=1" in result.stdout
    assert (tmp_path / "ephe" / LOOP_NAMES[0]).read_bytes() == BAD
    for name in LOOP_NAMES[1:]:
        assert not (tmp_path / "ephe" / name).exists()
    assert list((tmp_path / "ephe").glob("*.tmp.*")) == []


# --- F2b: setup.sh ast1 repair block -----------------------------------------


def _extract_setup_ast1_block() -> str:
    start_marker = 'ast1="$ephe/ast1/se01181s.se1"'
    lines = SETUP.read_text().splitlines(keepends=True)
    start = next((i for i, l in enumerate(lines) if l.startswith(start_marker)), None)
    assert start is not None, f"marker {start_marker!r} not found in setup.sh"
    out, depth = [], 0
    for line in lines[start:]:
        stripped = line.strip()
        if stripped.startswith("if ") or stripped.endswith("{"):
            depth += 1
        elif stripped == "fi" or stripped == "}":
            depth -= 1
        out.append(line)
        if depth == 0 and stripped == "fi":
            break
    src = "".join(out)
    assert src.startswith("ast1=") and "FAILED ast1" in src and out and out[-1].strip() == "fi", (
        "setup.sh ast1 block (through the caller's closing fi) not extracted intact"
    )
    return src


def _swap_ast1_sha(block: str, sha: str) -> str:
    lines = block.splitlines(keepends=True)
    hits = [i for i, l in enumerate(lines) if l.startswith("ast1_sha=")]
    assert len(hits) == 1, (
        f"expected exactly one ast1_sha line in the setup.sh ast1 block, found {len(hits)}"
    )
    lines[hits[0]] = f"ast1_sha={sha}\n"
    return "".join(lines)


GIT_SHIELD = {
    "GIT_CONFIG_GLOBAL": "/dev/null",
    "GIT_CONFIG_SYSTEM": "/dev/null",
    "GIT_CONFIG_NOSYSTEM": "1",
}


def _git(*args: str, cwd: Path) -> None:
    env = {**os.environ, **GIT_SHIELD}
    subprocess.run(["git", *args], cwd=str(cwd), check=True, capture_output=True,
                   text=True, env=env)


def _write_curl_stub(stub: Path, payload: bytes | None) -> None:
    """None keeps the exit-1 stub (the scryr fallback can never reach a network);
    bytes makes the stub serve those bytes from its -o target and exit 0."""
    if payload is None:
        stub.write_text("#!/bin/sh\nexit 1\n")
    else:
        served = stub.with_name(stub.name + ".payload")
        served.write_bytes(payload)
        stub.write_text(
            "#!/bin/sh\n"
            'out=""\n'
            'while [ $# -gt 0 ]; do\n'
            '  [ "$1" = "-o" ] && out="$2"\n'
            "  shift\n"
            "done\n"
            f'cp {shlex.quote(str(served))} "$out"\n'
            "exit 0\n"
        )
    stub.chmod(0o755)


def _run_setup_ast1(
    tmp_path: Path, branch_bytes: bytes, pre_final: bytes | None, swap_sha: bool,
    with_branch: bool = True, curl_bytes: bytes | None = None,
) -> subprocess.CompletedProcess:
    """Run setup.sh's ast1 block against a local git fixture. swap_sha=True pins
    the verification hash to GOOD_SHA (so GOOD branch bytes verify); False keeps
    setup.sh's real pinned hash, which GOOD fixture bytes deliberately do not
    match, forcing the repair path. with_branch=False leaves the origin
    branchless (no ephe-ast1 branch, no commits), so the block's branch fetch
    genuinely fails and only the scryr fallback can answer; curl_bytes=None
    keeps the exit-1 stub curl first on PATH (no network), bytes makes the stub
    serve those bytes and exit 0."""
    ephe = tmp_path / "ephe"
    ephe.mkdir()
    origin = tmp_path / "origin"
    origin.mkdir()
    _git("init", cwd=origin)
    if with_branch:
        (origin / "se01181s.se1").write_bytes(branch_bytes)
        _git("checkout", "-b", "ephe-ast1", cwd=origin)
        _git("add", "se01181s.se1", cwd=origin)
        _git("-c", "commit.gpgsign=false", "-c", "user.name=fixture",
             "-c", "user.email=fixture@example.invalid",
             "commit", "-m", "fixture ephe bytes", cwd=origin)
    clone = tmp_path / "clone"
    clone.mkdir()
    _git("init", cwd=clone)
    _git("remote", "add", "origin", str(origin), cwd=clone)
    stubdir = tmp_path / "stub"
    stubdir.mkdir()
    _write_curl_stub(stubdir / "curl", curl_bytes)
    if pre_final is not None:
        (ephe / "ast1").mkdir()
        (ephe / "ast1" / "se01181s.se1").write_bytes(pre_final)
    block = _extract_setup_ast1_block()
    if swap_sha:
        block = _swap_ast1_sha(block, GOOD_SHA)
    script = (
        "set -euo pipefail\n"
        f'export PATH={json.dumps(str(stubdir))}:$PATH\n'
        f'ephe={json.dumps(str(ephe))}\n'
        "rc=0\n"
        f'cd {json.dumps(str(clone))}\n'
        + block
        + "echo RC=$rc\n"
    )
    # The block's git fetch runs in this subprocess: shield it from the
    # developer's global/system git config the same way the fixture is shielded.
    env = {**os.environ, **GIT_SHIELD}
    return subprocess.run(["bash", "-c", script], capture_output=True, text=True,
                          cwd=str(tmp_path), env=env)


def test_setup_ast1_good_bytes_from_branch(tmp_path):
    result = _run_setup_ast1(tmp_path, GOOD, pre_final=None, swap_sha=True)
    assert result.returncode == 0, result.stderr
    assert result.stderr == ""
    assert "RC=0" in result.stdout and "ephe: fetched ast1" in result.stdout
    assert (tmp_path / "ephe" / AST1_NAME).read_bytes() == GOOD
    assert list((tmp_path / "ephe").rglob("*.tmp.*")) == []


def test_setup_ast1_failed_fetch_leaves_final_path_absent(tmp_path):
    result = _run_setup_ast1(tmp_path, BAD, pre_final=None, swap_sha=True)
    assert result.returncode == 0, result.stderr
    assert "RC=1" in result.stdout and "FAILED ast1" in result.stdout
    assert not (tmp_path / "ephe" / AST1_NAME).exists()
    assert list((tmp_path / "ephe").rglob("*.tmp.*")) == []


def test_setup_ast1_failed_fetch_leaves_existing_file_untouched(tmp_path):
    result = _run_setup_ast1(tmp_path, BAD, pre_final=GOOD, swap_sha=False)
    assert result.returncode == 0, result.stderr
    assert "RC=1" in result.stdout and "FAILED ast1" in result.stdout
    assert (tmp_path / "ephe" / AST1_NAME).read_bytes() == GOOD
    assert list((tmp_path / "ephe").rglob("*.tmp.*")) == []


def test_setup_ast1_scryr_fallback_installs_verified_bytes(tmp_path):
    """The branch arm fails (an origin without the ephe-ast1 branch) and the scryr
    fallback's curl serves bytes matching the pinned hash: the fallback's verify
    passes and the move installs the fetched bytes."""
    result = _run_setup_ast1(tmp_path, GOOD, pre_final=None, swap_sha=True,
                             with_branch=False, curl_bytes=GOOD)
    assert result.returncode == 0, result.stderr
    assert result.stderr == ""
    assert "RC=0" in result.stdout and "ephe: fetched ast1" in result.stdout
    assert (tmp_path / "ephe" / AST1_NAME).read_bytes() == GOOD
    assert list((tmp_path / "ephe").rglob("*.tmp.*")) == []


def test_setup_ast1_scryr_verify_failure_leaves_cache_untouched(tmp_path):
    """The branch arm fails and the scryr fallback's curl serves bytes that fail
    the pinned-hash verify AFTER the download: rc=1, the pre-seeded final file
    stays byte-identical and no temp file is left behind."""
    result = _run_setup_ast1(tmp_path, BAD, pre_final=GOOD, swap_sha=False,
                             with_branch=False, curl_bytes=BAD)
    assert result.returncode == 0, result.stderr
    assert "RC=1" in result.stdout and "FAILED ast1" in result.stdout
    assert (tmp_path / "ephe" / AST1_NAME).read_bytes() == GOOD
    assert list((tmp_path / "ephe").rglob("*.tmp.*")) == []


# --- F4: setup.sh venv create chain ------------------------------------------


def _extract_setup_venv_chain() -> str:
    start_marker = "if [ -x .venv/bin/python ]"
    lines = SETUP.read_text().splitlines(keepends=True)
    start = next((i for i, l in enumerate(lines) if l.startswith(start_marker)), None)
    assert start is not None, f"marker {start_marker!r} not found in setup.sh"
    out, depth = [], 0
    for line in lines[start:]:
        stripped = line.strip()
        if stripped.startswith("if "):
            depth += 1
        elif stripped == "fi":
            depth -= 1
        out.append(line)
        if depth == 0:
            break
    src = "".join(out)
    assert src.startswith(start_marker) and out and out[-1].strip() == "fi" and depth == 0, (
        "setup.sh venv chain (through its closing fi) not extracted intact"
    )
    return src


def _run_venv_chain(tmp_path: Path, uv_exit: int, with_py311: bool) -> subprocess.CompletedProcess:
    """Run setup.sh's venv chain with PATH holding only test stubs: uv exits
    uv_exit, python3.11 (when present) prints MARKER311. Both stubs echo their
    arguments (the chain tests pin the command lines they received) and create
    nothing."""
    stubdir = tmp_path / "stub"
    stubdir.mkdir()
    uv = stubdir / "uv"
    uv.write_text(f'#!/bin/sh\necho "$@"\nexit {uv_exit}\n')
    uv.chmod(0o755)
    if with_py311:
        py = stubdir / "python3.11"
        py.write_text('#!/bin/sh\necho "$@"\necho MARKER311\nexit 0\n')
        py.chmod(0o755)
    script = (
        "set -euo pipefail\n"
        f'export PATH={json.dumps(str(stubdir))}\n'
        + _extract_setup_venv_chain()
        + "echo RC_OK\n"
    )
    return subprocess.run(["bash", "-c", script], capture_output=True, text=True, cwd=str(tmp_path))


def test_venv_chain_uv_success_needs_no_python311(tmp_path):
    result = _run_venv_chain(tmp_path, uv_exit=0, with_py311=True)
    assert result.returncode == 0, result.stderr
    assert "RC_OK" in result.stdout
    assert "MARKER311" not in result.stdout
    assert "FAILED" not in result.stdout
    # The stubs echo their arguments, so the chain's command line is pinned.
    assert "venv --managed-python --python 3.11 --seed --clear .venv" in result.stdout


def test_venv_chain_failed_uv_falls_through_to_python311(tmp_path):
    result = _run_venv_chain(tmp_path, uv_exit=2, with_py311=True)
    assert result.returncode == 0, result.stderr
    assert "RC_OK" in result.stdout
    assert "MARKER311" in result.stdout
    assert "FAILED (uv)" not in result.stdout + result.stderr
    assert "-m venv --clear .venv" in result.stdout


def test_venv_chain_failed_uv_without_python311_fails(tmp_path):
    result = _run_venv_chain(tmp_path, uv_exit=2, with_py311=False)
    assert result.returncode == 1
    assert "venv: FAILED (uv)" in result.stdout + result.stderr
    assert "venv --managed-python --python 3.11 --seed --clear .venv" in result.stdout
