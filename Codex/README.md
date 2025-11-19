# Order Detail Page UI/UX Optimization

This repository contains two independent Python projects that simulate and test the OMS Order Detail Page before and after a UI/UX redesign. Both projects render structured UI metadata, execute the shared test scenarios, and emit reproducible artifacts (results, logs, and metrics). A root script orchestrates both runs and builds a comparison report.

## Repository Layout

- `shared/test_scenarios.json` – canonical definitions for normal, edge, malformed, and responsive scenarios plus per-profile expectations.
- `baseline/` – monolithic legacy renderer, minimal behavior, and pytest harness.
- `improved/` – modular renderer with async loading, skeleton states, caching, retry UX, and responsive layouts.
- `comparison/` – tooling that aggregates the two project outputs (`comparison/output/report.{json,md}`).
- `run_all.sh` – one-command execution for setup, implementation run, tests, and report generation.

## Prerequisites

- Python 3.10+
- Bash (or Git Bash on Windows) to run the provided scripts.

## Running Everything

```bash
./run_all.sh
```

The script installs virtual environments (if missing), launches the baseline and improved pytest suites, and finally renders the comparison report. Primary artifacts:

- `baseline/results` and `baseline/logs`
- `improved/results` and `improved/logs`
- `comparison/output/report.json` and `comparison/output/report.md`

## What to Expect

- Baseline: Monolithic layout, no async behavior, silent failures, and no mobile view. Tests confirm the legacy structure and capture the limitations in the result files.
- Improved: Card-based modules (Base, Shipping, Payment, Operation Log), fixed top action bar, asynchronous submodule loading with skeletons, caching, explicit error banners/retry, and a mobile stack variant. Tests validate module ordering, skeleton traces, error handling, and responsiveness.
- Comparison report: Summaries for correctness, responsiveness, error coverage, DOM depth, action bar availability, and first-paint improvements with narrative highlights.

## Extending

- Add new shared scenarios to `shared/test_scenarios.json`. Both projects will ingest the new scenario automatically on the next run.
- Customize implementation logic inside `baseline/app/order_detail.py` or `improved/app/order_detail.py`.
- Update documentation/readme files per project for detailed architecture notes, limitations, and testing guidance.
