from __future__ import annotations

from functools import lru_cache
from pathlib import Path

from tests.harness import ScenarioHarness


PROJECT_ROOT = Path(__file__).resolve().parents[1]


@lru_cache(maxsize=1)
def _run_harness():
    harness = ScenarioHarness(PROJECT_ROOT, profile_key="improved")
    return harness.execute()


def test_order_detail_scenarios_pass():
    summary = _run_harness()
    assert summary["failed"] == 0, f"Improved scenario mismatches: {summary}"


def test_artifacts_exist():
    _run_harness()
    assert (PROJECT_ROOT / "results" / "summary.json").exists()
    assert (PROJECT_ROOT / "logs" / "execution.log").exists()
