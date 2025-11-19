"""Aggregate baseline and improved summaries into a comparison report."""

from __future__ import annotations

import json
from datetime import datetime, timezone
from pathlib import Path
from typing import Dict, List


ROOT = Path(__file__).resolve().parents[1]
OUTPUT_DIR = ROOT / "comparison" / "output"


def _load_summary(project: str) -> Dict[str, any]:
    summary_path = ROOT / project / "results" / "summary.json"
    if not summary_path.exists():
        raise FileNotFoundError(f"Missing summary for {project}: {summary_path}")
    return json.loads(summary_path.read_text(encoding="utf-8"))


def _load_metrics_from_results(project: str) -> List[Dict[str, any]]:
    results_dir = ROOT / project / "results"
    metrics: List[Dict[str, any]] = []
    for file in results_dir.glob("*.json"):
        if file.name == "summary.json":
            continue
        payload = json.loads(file.read_text(encoding="utf-8"))
        metrics.append(payload.get("metrics", {}))
    return metrics


def _average(values: List[float]) -> float:
    if not values:
        return 0.0
    return round(sum(values) / len(values), 2)


def _metric_delta(improved: float, baseline: float) -> float:
    return round(improved - baseline, 2)


def _collect_detail_stats(project: str) -> Dict[str, float]:
    metrics = _load_metrics_from_results(project)
    first_paint = _average([metric.get("first_paint_ms", 0) for metric in metrics])
    dom_depth = _average([metric.get("dom_depth", 0) for metric in metrics])
    action_bar_fix_rate = _average([1.0 if metric.get("fixed_action_bar") else 0.0 for metric in metrics])
    error_visibility = _average(
        [1.0 if metric.get("error_strategy") == "banner_retry" else 0.0 for metric in metrics]
    )
    return {
        "avg_first_paint": first_paint,
        "avg_dom_depth": dom_depth,
        "action_bar_fix_rate": round(action_bar_fix_rate, 2),
        "error_visibility_rate": round(error_visibility, 2),
    }


def main() -> None:
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    baseline_summary = _load_summary("baseline")
    improved_summary = _load_summary("improved")
    baseline_details = _collect_detail_stats("baseline")
    improved_details = _collect_detail_stats("improved")

    metric_keys = ["correctness", "responsiveness", "error_handling_rate", "edge_case_coverage"]
    table_rows = []
    deltas = {}
    for key in metric_keys:
        base_value = baseline_summary["metrics"].get(key, 0.0)
        improved_value = improved_summary["metrics"].get(key, 0.0)
        delta = _metric_delta(improved_value, base_value)
        table_rows.append((key, base_value, improved_value, delta))
        deltas[key] = delta

    detail_rows = []
    for key, label in [
        ("avg_first_paint", "Avg First Paint (ms)"),
        ("avg_dom_depth", "Avg DOM Depth (levels)"),
        ("action_bar_fix_rate", "Fixed Action Bar Coverage"),
        ("error_visibility_rate", "Error Banner Coverage"),
    ]:
        base_value = baseline_details.get(key, 0.0)
        improved_value = improved_details.get(key, 0.0)
        delta = _metric_delta(improved_value, base_value)
        detail_rows.append((label, base_value, improved_value, delta))

    report = {
        "generated_at": datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"),
        "summary": {
            "baseline": baseline_summary,
            "improved": improved_summary,
        },
        "detail_metrics": {
            "baseline": baseline_details,
            "improved": improved_details,
        },
        "deltas": {"high_level": deltas},
        "insights": {
            "information_hierarchy": f"Average DOM depth dropped from {baseline_details['avg_dom_depth']} "
            f"to {improved_details['avg_dom_depth']} via modular cards and collapsible logs.",
            "operation_discoverability": f"Fixed action bar coverage improved from "
            f"{baseline_details['action_bar_fix_rate']} to {improved_details['action_bar_fix_rate']}.",
            "load_time": f"Mean first paint fell from {baseline_details['avg_first_paint']} ms to "
            f"{improved_details['avg_first_paint']} ms through async loading and skeleton screens.",
            "responsiveness": f"Responsiveness score rose from {baseline_summary['metrics'].get('responsiveness')} "
            f"to {improved_summary['metrics'].get('responsiveness')} with a dedicated mobile stack.",
            "error_handling": f"Error banner coverage increased from {baseline_details['error_visibility_rate']} "
            f"to {improved_details['error_visibility_rate']}, giving explicit retry flows.",
        },
    }
    (OUTPUT_DIR / "report.json").write_text(json.dumps(report, indent=2), encoding="utf-8")

    md_lines = [
        "# Order Detail Page Comparison Report",
        "",
        "| Metric | Baseline | Improved | Delta |",
        "| --- | --- | --- | --- |",
    ]
    for key, base_value, improved_value, delta in table_rows:
        md_lines.append(f"| {key} | {base_value} | {improved_value} | {delta:+} |")
    md_lines.extend(
        [
            "",
            "## Detail Metrics",
            "| Signal | Baseline | Improved | Delta |",
            "| --- | --- | --- | --- |",
        ]
    )
    for label, base_value, improved_value, delta in detail_rows:
        md_lines.append(f"| {label} | {base_value} | {improved_value} | {delta:+} |")
    md_lines.extend(
        [
            "",
            "## Highlights",
            f"- Information hierarchy: DOM depth reduced from {baseline_details['avg_dom_depth']} to "
            f"{improved_details['avg_dom_depth']} through a four-module card layout.",
            f"- Operation discoverability: Fixed action bar coverage jumped from "
            f"{baseline_details['action_bar_fix_rate']} to {improved_details['action_bar_fix_rate']}.",
            f"- Load time: Average first paint decreased from {baseline_details['avg_first_paint']} ms "
            f"to {improved_details['avg_first_paint']} ms with asynchronous loading and skeleton cards.",
            f"- Responsiveness: Summary responsiveness metric improved from "
            f"{baseline_summary['metrics'].get('responsiveness')} to "
            f"{improved_summary['metrics'].get('responsiveness')} with a mobile stack variant.",
            f"- Error handling: Banner coverage shifted from {baseline_details['error_visibility_rate']} "
            f"to {improved_details['error_visibility_rate']}, exposing retry options for every failure case.",
        ]
    )
    (OUTPUT_DIR / "report.md").write_text("\n".join(md_lines), encoding="utf-8")


if __name__ == "__main__":
    main()
