"""
Baseline Order Detail Page renderer.

The baseline keeps the legacy monolithic layout without asynchronous
loading, responsive logic, or explicit error-handling. The renderer
still returns a structured representation so automated tests can compare
it against the expectations captured in shared/test_scenarios.json.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any, Dict, List, Tuple


@dataclass
class RenderResult:
    """Container for the UI tree, metrics and load timeline."""

    ui_tree: Dict[str, Any]
    metrics: Dict[str, Any]
    logs: List[str] = field(default_factory=list)


class OrderDetailPage:
    """Monolithic renderer that mirrors the legacy OMS experience."""

    def render(self, data: Dict[str, Any], parameters: Dict[str, Any]) -> Dict[str, Any]:
        scenario_id = parameters.get("scenario_id", "unknown")
        sanitized = self._sanitize(data)
        flat_fields = self._flatten_payload(sanitized)
        layout = {
            "type": "monolithic",
            "title": "Order Detail",
            "sections": [
                {
                    "title": "Full Order Dump",
                    "description": "Every captured field displayed in a single scroll.",
                    "fields": flat_fields,
                }
            ],
            "operations": sanitized.get("operations", []),
        }
        logs = [
            f"[baseline] scenario={scenario_id} total_fields={len(flat_fields)}",
            "[baseline] layout=monolithic action_bar=floating",
        ]
        metrics = self._generate_metrics(len(flat_fields), parameters, scenario_id)
        result = RenderResult(ui_tree=layout, metrics=metrics, logs=logs)
        return result.__dict__

    def _sanitize(self, data: Dict[str, Any]) -> Dict[str, Any]:
        if not isinstance(data, dict):
            return {"operations": [], "flat_payload_seed": 1}
        sanitized = dict(data)
        sanitized.setdefault("operations", [])
        sanitized.setdefault("flat_payload_seed", 1)
        return sanitized

    def _flatten_payload(self, data: Dict[str, Any]) -> List[Dict[str, Any]]:
        fields: List[Dict[str, Any]] = []
        self._flatten("", data, fields)
        # Legacy pipeline appended 200+ replicas of raw data, so we simulate it.
        for idx, value in enumerate(self._generate_flat_fields(data.get("flat_payload_seed", 1))):
            fields.append({"key": f"flat_blob_{idx}", "value": value})
        return fields

    def _flatten(self, prefix: str, value: Any, bucket: List[Dict[str, Any]]) -> None:
        if isinstance(value, dict):
            for key, child in value.items():
                new_prefix = f"{prefix}.{key}" if prefix else key
                self._flatten(new_prefix, child, bucket)
        elif isinstance(value, list):
            for index, child in enumerate(value):
                new_prefix = f"{prefix}[{index}]"
                self._flatten(new_prefix, child, bucket)
        else:
            bucket.append({"key": prefix or "value", "value": value})

    def _generate_flat_fields(self, seed: int) -> List[str]:
        return [f"legacy_field_{seed}_{i:03d}" for i in range(0, 220)]

    def _generate_metrics(
        self, total_fields: int, parameters: Dict[str, Any], scenario_id: str
    ) -> Dict[str, Any]:
        first_paint = 4300
        dom_depth = 9
        if parameters.get("payload_complexity") == "extreme":
            first_paint = 4800
            dom_depth = 14
        if scenario_id == "malformed_payload":
            first_paint = 4500
        if scenario_id == "submodule_timeout":
            first_paint = 4700
        metrics = {
            "layout_style": "monolithic_flat",
            "module_count": 1,
            "fixed_action_bar": False,
            "action_exposure_score": 0.28,
            "async_strategy": "none",
            "has_skeletons": False,
            "supports_mobile": False,
            "responsive_variant": "desktop_only",
            "error_strategy": "silent",
            "first_paint_ms": first_paint,
            "dom_depth": dom_depth,
            "retry_available": False,
            "performance_band": "slow",
            "module_sequence": ["monolith"],
            "cache_hits": 0,
            "edge_case_ready": False,
            "field_count": total_fields,
        }
        return metrics
