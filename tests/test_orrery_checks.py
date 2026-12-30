"""CI names each natal-orrery check as its own step; the cloud suite runs them through check/all.sh.
A check added to one and not the other is a green pre-push stamp on a tree CI then fails."""

import re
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
