"""Run the offline pipeline: validate → normalise (SQLite) → export (static packs + reports).

  python3 scripts/historical-data/run_pipeline.py --expansion12  # 12-country journal and preservation audit
  python3 scripts/historical-data/run_pipeline.py            # original six-country journal
  python3 scripts/historical-data/run_pipeline.py --collect  # first refresh missing Wikidata entities (network)
"""
from __future__ import annotations

import subprocess
import sys
import fcntl
from pathlib import Path

HERE = Path(__file__).resolve().parent


def step(*args: str) -> None:
    print(f"\n== {' '.join(args)}")
    result = subprocess.run([sys.executable, *args])
    if result.returncode:
        sys.exit(result.returncode)


if __name__ == "__main__":
    lock_path = HERE.parents[1] / 'data' / 'research' / '.pipeline.lock'
    lock_path.parent.mkdir(parents=True, exist_ok=True)
    lock = lock_path.open('a')
    try:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
    except BlockingIOError:
        sys.exit('Another historical pipeline is running; retry after its checkpoint.')
    if "--collect" in sys.argv:
        step(str(HERE / "collect" / "wikidata_locations.py"))
    step(str(HERE / "validate" / "validate.py"), "--quiet-warnings", "--report", "docs/VALIDATION_REPORT.md")
    step(str(HERE / "normalize" / "build_sqlite.py"))
    step(str(HERE / "export" / "export.py"))
    if "--expansion30" in sys.argv:
        step(str(HERE.parents[0] / "research" / "checkpoint30.py"))
    elif "--expansion12" in sys.argv:
        step(str(HERE.parents[0] / "research" / "checkpoint12.py"))
        step(str(HERE.parents[0] / "research" / "coverage12.py"), "--write")
    elif (HERE.parents[1] / "research_progress" / "tasks.json").exists():
        step(str(HERE.parents[0] / "research" / "export_checkpoint.py"))
