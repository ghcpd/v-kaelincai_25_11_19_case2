# Baseline Order Detail Page (Legacy UI)

This project reproduces the legacy OMS Order Detail Page experience so it can be evaluated alongside the redesigned implementation. The renderer keeps the monolithic 200+ field layout, nested action menus, synchronous loading, silent failure handling, and lack of responsive behavior.

## Project Contents

- `app/order_detail.py` – monolithic renderer that flattens the order payload into a single section and emits UI metadata plus legacy metrics.
- `tests/` – pytest harness that consumes `../shared/test_scenarios.json`, validates that the renderer matches the baseline expectations, and writes per-scenario artifacts (`results/*.json`) and logs (`logs/execution.log`).
- `requirements.txt`, `setup.sh`, `run.sh` – deterministic environment definition and one-command execution.

## Running Locally

```bash
./run.sh
```

The script creates `.venv` if necessary, installs `pytest==8.1.1`, and launches the suite. Artifacts are generated under `results/` and `logs/`.

## Scenario Coverage

The shared scenarios capture:

1. **Standard complete order** – ensures the baseline still renders every field and records the slow first-paint profile.
2. **Deep nested operations** – demonstrates how 200+ flat fields and nested action trees expand DOM depth and prolong initial paint.
3. **Missing payment module** – baseline ignores the absence of payment data because the monolith cannot show module-level fallbacks.
4. **Malformed payload** – sanitization keeps the page alive but still yields silent handling and high latency.
5. **Shipping timeout** – no error banner or retry is displayed, revealing the lack of error boundaries.
6. **Mobile viewport** – layout remains desktop-only, so the tests confirm the absence of responsive behavior.

Each scenario contains explicit expectations for the baseline metrics (`layout_style`, `module_count`, `first_paint_ms`, etc.). The harness compares the renderer output to those vectors and records the pass/fail decision per scenario.

## Limitations & Typical Pitfalls

- **Excessive DOM depth** – everything renders in one section, which impacts readability and accessibility.
- **Hidden actions** – operations such as Cancel/Reship live under deep menu paths; no fixed action bar exists.
- **Slow initial load** – the entire data blob must resolve before any UI is visible; there are no skeletons or async modules.
- **Missing error boundaries** – timeouts and malformed payloads are silently ignored, providing zero user feedback.
- **No mobile support** – viewport changes do not adjust the layout or typography.

These limitations are intentional and documented in the logs/results so that the improved project can demonstrate measurable progress across the same scenarios.
