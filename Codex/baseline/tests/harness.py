"""Shared scenario harness used by pytest to evaluate the renderer."""

from __future__ import annotations

import json
import shutil
from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List

from app import OrderDetailPage


@dataclass
class ScenarioResult:
    scenario_id: str
    status: str
    mismatches: Dict[str, Any]
    metrics: Dict[str, Any]
    classification: str


class ScenarioHarness:
    """Load shared scenarios, run the renderer, and emit artifacts."""

    def __init__(self, project_root: Path, profile_key: str) -> None:
        self.project_root = project_root
        self.profile_key = profile_key
        self.results_dir = project_root / "results"
        self.logs_dir = project_root / "logs"
        self.scenario_file = project_root.parent / "shared" / "test_scenarios.json"

    def execute(self) -> Dict[str, Any]:
        self._prepare_dirs()
        renderer = OrderDetailPage()
        scenarios = json.loads(self.scenario_file.read_text(encoding="utf-8"))
        results: List[ScenarioResult] = []
        log_lines: List[str] = []
        for scenario in scenarios:
            scenario_id = scenario["id"]
            parameters = dict(scenario["parameters"])
            parameters["scenario_id"] = scenario_id
            render_output = renderer.render(scenario["data"], parameters)
            metrics = render_output.get("metrics", {})
            expected = scenario["expectations"][self.profile_key]
            mismatches = self._compare_metrics(metrics, expected)
            status = "passed" if not mismatches else "failed"
            result = ScenarioResult(
                scenario_id=scenario_id,
                status=status,
                mismatches=mismatches,
                metrics=metrics,
                classification=scenario["classification"],
            )
            results.append(result)
            self._write_result_file(result, render_output)
            log_lines.append(
                f"{scenario_id} status={status} modules={metrics.get('module_sequence', [])} "
                f"first_paint={metrics.get('first_paint_ms')}ms"
            )
        summary = self._build_summary(results)
        (self.results_dir / "summary.json").write_text(json.dumps(summary, indent=2), encoding="utf-8")
        self._write_log(log_lines)
        return summary

    def _prepare_dirs(self) -> None:
        for directory in (self.results_dir, self.logs_dir):
            if directory.exists():
                shutil.rmtree(directory)
            directory.mkdir(parents=True, exist_ok=True)

    def _compare_metrics(self, actual: Dict[str, Any], expected: Dict[str, Any]) -> Dict[str, Any]:
        mismatches: Dict[str, Any] = {}
        for key, expected_value in expected.items():
            if actual.get(key) != expected_value:
                mismatches[key] = {"expected": expected_value, "actual": actual.get(key)}
        return mismatches

    def _write_result_file(self, result: ScenarioResult, render_output: Dict[str, Any]) -> None:
        payload = {
            "status": result.status,
            "metrics": result.metrics,
            "mismatches": result.mismatches,
            "ui_tree": render_output.get("ui_tree"),
            "loading_trace": render_output.get("loading_trace", []),
            "timestamp": self._utc_now(),
        }
        target = self.results_dir / f"{result.scenario_id}.json"
        target.write_text(json.dumps(payload, indent=2), encoding="utf-8")

    def _write_log(self, lines: List[str]) -> None:
        timestamp = self._utc_now()
        log_content = "\n".join(f"[{timestamp}] {line}" for line in lines)
        (self.logs_dir / "execution.log").write_text(log_content, encoding="utf-8")

    def _build_summary(self, results: List[ScenarioResult]) -> Dict[str, Any]:
        total = len(results)
        passed = sum(1 for result in results if result.status == "passed")
        failed = total - passed
        classification_counts = {}
        for result in results:
            classification_counts.setdefault(result.classification, 0)
            classification_counts[result.classification] += 1
        summary = {
            "profile": self.profile_key,
            "total": total,
            "passed": passed,
            "failed": failed,
            "metrics": {
                "correctness": round(passed / total, 2),
                "responsiveness": self._ratio(results, lambda r: r.metrics.get("performance_band") == "fast"),
                "error_handling_rate": self._classification_success(results, "error-handling"),
                "edge_case_coverage": self._classification_success(results, "edge-case"),
            },
            "classification_counts": classification_counts,
            "generated_at": self._utc_now(),
        }
        return summary

    def _ratio(self, results: List[ScenarioResult], predicate) -> float:
        if not results:
            return 0.0
        matched = sum(1 for result in results if predicate(result))
        return round(matched / len(results), 2)

    def _classification_success(self, results: List[ScenarioResult], classification: str) -> float:
        filtered = [result for result in results if result.classification == classification]
        if not filtered:
            return 1.0
        passed = sum(1 for result in filtered if result.status == "passed")
        return round(passed / len(filtered), 2)

    def _utc_now(self) -> str:
        return datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")
