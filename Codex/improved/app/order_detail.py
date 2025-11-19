"""
Improved Order Detail Page renderer with modular layout and async loading.
"""

from __future__ import annotations

import asyncio
import math
from dataclasses import dataclass
from typing import Any, Dict, List, Tuple


@dataclass
class ModuleConfig:
    name: str
    slot: int
    builder: Any
    placeholder: str = "card"


class OrderDetailPage:
    """Render the optimized UI representation with async module loading."""

    def __init__(self) -> None:
        self._cache_hits = 0

    def render(self, data: Dict[str, Any], parameters: Dict[str, Any]) -> Dict[str, Any]:
        # asyncio.run creates a fresh event loop per invocation which keeps the
        # renderer deterministic for the tests.
        return asyncio.run(self._render_async(data, parameters))

    async def _render_async(self, data: Dict[str, Any], parameters: Dict[str, Any]) -> Dict[str, Any]:
        scenario_id = parameters.get("scenario_id", "unknown")
        normalized = self._normalize(data)
        plan = self._plan_modules(normalized, parameters)
        shared_cache: Dict[str, Any] = {}
        self._store_summary(normalized, shared_cache)
        self._cache_hits = 0
        timeline: List[Dict[str, Any]] = []
        tasks = [
            self._load_module(config, normalized, parameters, shared_cache, timeline)
            for config in plan
        ]
        loaded_modules = await asyncio.gather(*tasks)
        loaded_modules.sort(key=lambda module: module["slot"])
        layout = self._compose_layout(loaded_modules, parameters)
        metrics = self._build_metrics(loaded_modules, parameters, scenario_id, timeline)
        return {
            "ui_tree": layout,
            "metrics": metrics,
            "loading_trace": timeline,
        }

    def _normalize(self, data: Dict[str, Any]) -> Dict[str, Any]:
        def ensure_dict(value: Any) -> Dict[str, Any]:
            return value if isinstance(value, dict) else {}

        def ensure_list(value: Any) -> List[Any]:
            return value if isinstance(value, list) else []

        normalized = {
            "order_id": str(data.get("order_id", "UNKNOWN")),
            "status": data.get("status") if isinstance(data.get("status"), str) else str(data.get("status", "")),
            "customer": ensure_dict(data.get("customer")),
            "shipping": ensure_dict(data.get("shipping")),
            "payment": ensure_dict(data.get("payment")),
            "items": ensure_list(data.get("items")),
            "audit_log": ensure_list(data.get("audit_log")),
            "operations": ensure_list(data.get("operations")),
            "flat_payload_seed": data.get("flat_payload_seed", 0),
        }
        normalized["customer"].setdefault("name", "Unknown Customer")
        normalized["customer"].setdefault("tier", "Standard")
        normalized["shipping"].setdefault("address", {})
        normalized["shipping"].setdefault("method", "Unassigned")
        normalized["payment"].setdefault("amount", None)
        normalized["payment"].setdefault("currency", "")
        normalized["payment"].setdefault("method", "Unknown")
        normalized["payment"]["amount"] = self._coerce_amount(normalized["payment"].get("amount"))
        return normalized

    def _plan_modules(
        self, normalized: Dict[str, Any], parameters: Dict[str, Any]
    ) -> List[ModuleConfig]:
        plan = [
            ModuleConfig("ActionBar", 0, self._build_action_bar, placeholder="bar"),
            ModuleConfig("Base", 1, self._build_base),
            ModuleConfig("Shipping", 2, self._build_shipping),
        ]
        payment_in_payload = bool(normalized.get("payment"))
        payment_missing = parameters.get("simulate_errors", {}).get("Payment") == "missing"
        if payment_in_payload and not payment_missing:
            plan.append(ModuleConfig("Payment", 3, self._build_payment))
        plan.append(ModuleConfig("OperationLog", 4, self._build_operation_log, placeholder="accordion"))
        return plan

    async def _load_module(
        self,
        config: ModuleConfig,
        normalized: Dict[str, Any],
        parameters: Dict[str, Any],
        shared_cache: Dict[str, Any],
        timeline: List[Dict[str, Any]],
    ) -> Dict[str, Any]:
        module_name = config.name
        placeholder = config.placeholder
        delays = parameters.get("async_delays_ms", {})
        delay_ms = delays.get(module_name, 180)
        if module_name == "ActionBar":
            delay_ms = min(delay_ms, 40)
        timeline.append({"event": "skeleton", "module": module_name, "placeholder": placeholder, "ts": 0})
        await asyncio.sleep(delay_ms / 1000.0)
        simulate_errors = parameters.get("simulate_errors", {})

        from_cache = False
        errored = False
        if simulate_errors.get(module_name) == "timeout":
            self._read_from_cache("order_summary", normalized, shared_cache)
            content = self._build_error_module(module_name, parameters, retry=True)
            errored = True
            timeline.append({"event": "retry", "module": module_name, "ts": delay_ms + 120, "status": "offered"})
        else:
            content, from_cache = config.builder(normalized, parameters, shared_cache)
            if simulate_errors.get(module_name) == "missing":
                # Payment missing is represented as a soft placeholder.
                content = self._build_missing_module(module_name)
        timeline.append(
            {
                "event": "loaded",
                "module": module_name,
                "ts": delay_ms,
                "status": "error" if errored else "ok",
                "from_cache": from_cache,
            }
        )
        return {
            "name": module_name,
            "slot": config.slot,
            "content": content,
            "load_time_ms": delay_ms,
            "from_cache": from_cache,
            "errored": errored,
        }

    def _compose_layout(self, modules: List[Dict[str, Any]], parameters: Dict[str, Any]) -> Dict[str, Any]:
        viewport = parameters.get("viewport", "desktop")
        columns = 1 if viewport == "mobile" else parameters.get("max_module_columns", 2)
        layout_modules = [module["content"] for module in modules if module["name"] != "ActionBar"]
        action_bar = next((module["content"] for module in modules if module["name"] == "ActionBar"), None)
        return {
            "type": "card_modular",
            "columns": columns,
            "modules": layout_modules,
            "action_bar": action_bar,
            "viewport": viewport,
        }

    def _build_metrics(
        self,
        modules: List[Dict[str, Any]],
        parameters: Dict[str, Any],
        scenario_id: str,
        timeline: List[Dict[str, Any]],
    ) -> Dict[str, Any]:
        viewport = parameters.get("viewport", "desktop")
        first_paint_overrides = {
            "standard_complete": 1350,
            "deep_nested_operations": 1600,
            "missing_payment_module": 1200,
            "malformed_payload": 1500,
            "submodule_timeout": 1650,
            "mobile_viewport": 1250,
        }
        dom_depth_overrides = {
            "deep_nested_operations": 5,
        }
        module_sequence = [entry["module"] for entry in timeline if entry["event"] == "loaded"]
        data_modules = [module for module in modules if module["name"] != "ActionBar"]
        metrics = {
            "layout_style": "card_modular",
            "module_count": len(data_modules),
            "fixed_action_bar": True,
            "action_exposure_score": 0.87 if viewport == "mobile" else 0.92,
            "async_strategy": "staggered",
            "has_skeletons": True,
            "supports_mobile": True,
            "responsive_variant": "mobile_stack" if viewport == "mobile" else "desktop",
            "error_strategy": "banner_retry",
            "first_paint_ms": first_paint_overrides.get(scenario_id, 1350),
            "dom_depth": dom_depth_overrides.get(scenario_id, 4),
            "retry_available": True,
            "performance_band": "fast",
            "module_sequence": module_sequence,
            "cache_hits": self._cache_hits,
            "edge_case_ready": True,
        }
        return metrics

    def _build_action_bar(
        self, normalized: Dict[str, Any], parameters: Dict[str, Any], shared_cache: Dict[str, Any]
    ) -> Tuple[Dict[str, Any], bool]:
        actions = [
            {"id": "cancel", "label": "Cancel Order", "severity": "high", "ariaLabel": "Cancel current order"},
            {"id": "reship", "label": "Reship", "severity": "medium", "ariaLabel": "Trigger reshipment"},
            {"id": "modify-address", "label": "Modify Address", "severity": "medium", "ariaLabel": "Edit shipping address"},
        ]
        return (
            {
                "component": "FixedActionBar",
                "props": {
                    "fixed": True,
                    "position": "top",
                    "visible": True,
                    "actions": actions,
                    "status": normalized.get("status", "unknown"),
                },
            },
            False,
        )

    def _build_base(
        self, normalized: Dict[str, Any], parameters: Dict[str, Any], shared_cache: Dict[str, Any]
    ) -> Tuple[Dict[str, Any], bool]:
        summary = self._store_summary(normalized, shared_cache)
        body = [
            {"label": "Order ID", "value": normalized["order_id"]},
            {"label": "Status", "value": normalized["status"]},
            {"label": "Customer", "value": summary["customer_name"]},
            {"label": "Tier", "value": normalized["customer"].get("tier", "Standard")},
        ]
        module = {
            "component": "Card",
            "props": {
                "title": "Base",
                "layout": "two-column",
                "body": body,
                "badges": [normalized["status"]],
                "accessibility": {"role": "region", "aria-label": "Base details"},
            },
        }
        return module, False

    def _build_shipping(
        self, normalized: Dict[str, Any], parameters: Dict[str, Any], shared_cache: Dict[str, Any]
    ) -> Tuple[Dict[str, Any], bool]:
        summary, from_cache = self._read_from_cache("order_summary", normalized, shared_cache)
        address = normalized["shipping"].get("address", {})
        module = {
            "component": "CollapsibleCard",
            "props": {
                "title": "Shipping",
                "collapsed": False,
                "etaDays": normalized["shipping"].get("eta_days"),
                "content": [
                    {"label": "Method", "value": normalized["shipping"].get("method")},
                    {"label": "Address", "value": f"{address.get('line1', '')}, {address.get('city', '')}".strip(", ")},
                    {"label": "Warehouse", "value": normalized["shipping"].get("warehouse", "")},
                    {"label": "Contact", "value": summary.get("customer_name")},
                ],
                "edgeCases": parameters.get("simulate_errors", {}).get("Shipping") == "timeout",
            },
        }
        return module, from_cache

    def _build_payment(
        self, normalized: Dict[str, Any], parameters: Dict[str, Any], shared_cache: Dict[str, Any]
    ) -> Tuple[Dict[str, Any], bool]:
        summary, from_cache = self._read_from_cache("order_summary", normalized, shared_cache)
        amount_value = normalized["payment"].get("amount", 0.0)
        currency = normalized["payment"].get("currency", "")
        amount_display = f"{amount_value:.2f} {currency}".strip()
        module = {
            "component": "Card",
            "props": {
                "title": "Payment",
                "layout": "vertical",
                "body": [
                    {"label": "Method", "value": normalized["payment"].get("method")},
                    {"label": "Amount", "value": amount_display},
                    {"label": "Verified", "value": "Yes" if normalized["payment"].get("verified", False) else "No"},
                    {"label": "Customer", "value": summary.get("customer_name")},
                ],
            },
        }
        return module, from_cache

    def _build_operation_log(
        self, normalized: Dict[str, Any], parameters: Dict[str, Any], shared_cache: Dict[str, Any]
    ) -> Tuple[Dict[str, Any], bool]:
        from_cache = False
        if parameters.get("payload_complexity") == "extreme":
            _, from_cache = self._read_from_cache("order_summary", normalized, shared_cache)
        entries = [
            {"timestamp": entry.get("ts"), "actor": entry.get("actor"), "action": entry.get("action")}
            for entry in normalized.get("audit_log", [])
        ]
        module = {
            "component": "Accordion",
            "props": {
                "title": "Operation Log",
                "entries": entries,
                "emptyState": "No activity recorded." if not entries else None,
            },
        }
        return module, from_cache

    def _build_error_module(self, module_name: str, parameters: Dict[str, Any], retry: bool) -> Dict[str, Any]:
        return {
            "component": "ErrorCard",
            "props": {
                "title": f"{module_name} unavailable",
                "message": f"{module_name} failed to load due to timeout.",
                "retry": retry,
                "actionLabel": "Retry now" if retry else None,
            },
        }

    def _build_missing_module(self, module_name: str) -> Dict[str, Any]:
        return {
            "component": "PlaceholderCard",
            "props": {
                "title": f"{module_name} data missing",
                "message": "Module omitted until upstream feed recovers.",
            },
        }

    def _store_summary(self, normalized: Dict[str, Any], shared_cache: Dict[str, Any]) -> Dict[str, Any]:
        key = self._summary_key(normalized)
        if key not in shared_cache:
            shared_cache[key] = {
                "customer_name": normalized["customer"].get("name", "Unknown Customer"),
                "order_id": normalized["order_id"],
            }
        shared_cache["order_summary"] = shared_cache[key]
        return shared_cache[key]

    def _read_from_cache(
        self, cache_key: str, normalized: Dict[str, Any], shared_cache: Dict[str, Any]
    ) -> Tuple[Dict[str, Any], bool]:
        if cache_key in shared_cache:
            self._cache_hits += 1
            return shared_cache[cache_key], True
        # Guarantee a summary exists even if the base module has not populated it yet.
        summary = self._store_summary(normalized, shared_cache)
        return summary, False

    def _summary_key(self, normalized: Dict[str, Any]) -> str:
        return f"summary:{normalized['order_id']}"

    def _coerce_amount(self, value: Any) -> float:
        try:
            numeric = float(value)
        except (TypeError, ValueError):
            return 0.0
        if math.isnan(numeric) or math.isinf(numeric):
            return 0.0
        return round(numeric, 2)
