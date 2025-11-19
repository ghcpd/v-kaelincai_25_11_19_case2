# Baseline Order Detail Page UI/UX

Monolithic layout with 200+ flat fields, no async loading, no skeletons, no error awareness, and no mobile layout.

## Structure
- `src/OrderDetailPage.jsx`: Monolithic renderer flattens all fields; adds filler fields to reach 200+.
- `tests/orderDetail.baseline.test.js`: Minimal tests that render scenarios and record metrics/logs.
- `shared/test_scenarios.json`: Shared input data (at workspace root `../shared`).

## Run
```powershell
# Windows PowerShell
./run.ps1
```
```bash
# bash
./run.sh
```

### View the UI (Dev Server)
```powershell
cd baseline
npm install
npm run dev -- --host 0.0.0.0 --port 4172
```
Open http://localhost:4172 to interact with the scenario picker.

## One-command script
  1. Install dependencies (`npm install`)
  2. Run Jest tests
  3. Store per-scenario results in `baseline/results/` and logs in `baseline/logs/`

## Environment
- Node.js 20+ recommended
- Dependencies pinned in `package.json`
- `Dockerfile` provided for reproducible execution

## Notes / Limitations
- No fixed action bar
- Operations are hidden in nested menus
- No async module loading or skeleton screens
- No responsive/mobile-specific rendering
- No error boundaries; malformed inputs may throw
