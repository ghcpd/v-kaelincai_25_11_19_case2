# Order Detail Page UI/UX Evaluation

This repository contains two projects:
- `baseline/`: Monolithic, unoptimized Order Detail page
- `improved/`: Modular, responsive, error-aware Order Detail page

Shared test scenarios reside in `shared/test_scenarios.json`.

## Quick Start
```powershell
# Windows PowerShell
./run_all.ps1
```
```bash
# Bash
./run_all.sh
```

## View the UI (Dev Server)
- **Baseline demo:**
  - `cd baseline`
  - `npm install`
  - `npm run dev -- --host 0.0.0.0 --port 4172`
  - Open http://localhost:4172
- **Improved demo:**
  - `cd improved`
  - `npm install`
  - `npm run dev -- --host 0.0.0.0 --port 4173`
  - Open http://localhost:4173


## Outputs
- Per-scenario results:
  - `baseline/results/*.json`
  - `improved/results/*.json`
- Logs:
  - `baseline/logs/`
  - `improved/logs/`
- Aggregated report:
  - `results/comparison_report.md`
  - `results/aggregate_metrics.json`

## Projects
- Each project includes `run.ps1` / `run.sh`, `Dockerfile`, `requirements.txt`, and automated tests.

## Scenarios Covered
- Normal rendering of Base/Shipping/Payment/Operation Log
- Loading states with skeletons
- Fixed action bar visibility
- Submodule error simulation with retry
- Large and nested datasets
- Missing module handling
- Malformed inputs
- Mobile responsiveness
- Performance (render vs full load times)
