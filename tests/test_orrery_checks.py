"""CI names each natal-orrery check as its own step; the cloud suite runs them through check/all.sh.
A check added to one and not the other is a green pre-push stamp on a tree CI then fails."""

import base64
import datetime
import json
import re
import subprocess
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
COMMAND = re.compile(r"\bnode natal-orrery/\S+(?: natal-orrery/\S+)?")


def test_all_sh_runs_every_check_the_ci_job_runs():
    workflow = (ROOT / ".github" / "workflows" / "ci.yml").read_text()
    job = workflow[workflow.index("\n  natal-orrery-fresh:"):workflow.index("\n  natal-orrery-asteroids:")]
    in_ci = [m for line in job.splitlines() if "echo" not in line for m in COMMAND.findall(line)]
    script = (ROOT / "natal-orrery" / "check" / "all.sh").read_text()
    in_script = [line.removeprefix("run ") for line in script.splitlines() if line.startswith("run node ")]
    assert len(in_ci) > 10
    assert in_script == in_ci


def _run_static_with_whats_new(tmp_path, mutate):
    # natal-orrery-fresh keeps dist/Natal_Orrery.html in sync with src/
    html = (ROOT / "natal-orrery" / "dist" / "Natal_Orrery.html").read_text()
    m = re.search(r"JSON\.parse\(unpackText\(`([^`]*)`\)\)", html)
    assert m, "packed tables not found in built page"
    tables = json.loads(zlib.decompress(base64.b64decode(m.group(1)), -15).decode("utf-8"))
    ver = re.search(r"<title>Mazalot Orrery · v([^<]+)</title>", html).group(1)
    mutate(tables["WHATS_NEW"], ver)
    co = zlib.compressobj(9, zlib.DEFLATED, -15)
    packed = base64.b64encode(co.compress(json.dumps(tables).encode("utf-8")) + co.flush()).decode("ascii")
    out = tmp_path / "page.html"
    out.write_text(html[:m.start(1)] + packed + html[m.end(1):])
    return subprocess.run(["node", str(ROOT / "natal-orrery" / "check" / "static.js"), str(out)], capture_output=True, text=True)


def test_static_check_whats_new_rules(tmp_path):
    def move_to_quiet(wn, ver):
        wn["entries"] = [e for e in wn["entries"] if e["v"] != ver]
        wn["quiet"].append(ver)

    ok = _run_static_with_whats_new(tmp_path, move_to_quiet)
    assert ok.returncode == 0, ok.stdout + ok.stderr

    def missing_from_both(wn, ver):
        wn["entries"] = [e for e in wn["entries"] if e["v"] != ver]
        wn["quiet"] = [v for v in wn["quiet"] if v != ver]

    r = _run_static_with_whats_new(tmp_path, missing_from_both)
    assert r.returncode != 0 and "current version is listed in What's new or marked quiet" in r.stdout

    def in_both(wn, ver):
        wn["quiet"].append(ver)

    r = _run_static_with_whats_new(tmp_path, in_both)
    assert r.returncode != 0 and "current version is listed in What's new or marked quiet" in r.stdout

    def dup_version(wn, ver):
        wn["entries"].append({"v": ver, "date": "2026-12-20", "items": [["Dup", "Duplicate entry."]]})

    r = _run_static_with_whats_new(tmp_path, dup_version)
    assert r.returncode != 0 and "dupes:" in r.stdout

    def bad_item_tag(wn, ver):
        wn["entries"][0]["items"].append(["Bad", "Invalid tag.", "simple"])

    r = _run_static_with_whats_new(tmp_path, bad_item_tag)
    assert r.returncode != 0 and "bad items:" in r.stdout

    def bad_date(wn, ver):
        wn["entries"][0]["date"] = "2027-02-30"

    r = _run_static_with_whats_new(tmp_path, bad_date)
    assert r.returncode != 0 and "bad dates:" in r.stdout

    def bad_ver(wn, ver):
        wn["entries"][1]["v"] = "1.28.O"

    r = _run_static_with_whats_new(tmp_path, bad_ver)
    assert r.returncode != 0 and "bad vers:" in r.stdout

    def bad_quiet(wn, ver):
        wn["quiet"].append("1.28.O")

    r = _run_static_with_whats_new(tmp_path, bad_quiet)
    assert r.returncode != 0 and "bad quiet:" in r.stdout

    def out_of_order(wn, ver):
        wn["entries"][0], wn["entries"][1] = wn["entries"][1], wn["entries"][0]

    r = _run_static_with_whats_new(tmp_path, out_of_order)
    assert r.returncode != 0 and "order:" in r.stdout

    def out_of_order_date(wn, ver):
        wn["entries"][1]["date"] = (datetime.date.fromisoformat(wn["entries"][0]["date"]) + datetime.timedelta(days=1)).isoformat()

    r = _run_static_with_whats_new(tmp_path, out_of_order_date)
    assert r.returncode != 0 and "order:" in r.stdout
