# Improved Order Detail Page UI/UX

Modular, card-based layout with async submodule loading, skeletons, fixed action bar, responsive mobile view, and error handling.

## Structure
- `src/OrderDetailPage.jsx`: Main composition of modules
- `src/components/*`: Action bar, modules, error boundary, generic key-value renderer
- `src/hooks/useAsyncModule.js`: Simulated async loaders with caching
- `tests/orderDetail.improved.test.js`: Comprehensive scenario coverage
- Shared scenarios in `../shared/test_scenarios.json`

## Run
```powershell
./run.ps1
```
```bash
./run.sh
```

### View the UI (Dev Server)
```powershell
cd improved
npm install
npm run dev -- --host 0.0.0.0 --port 4173
```
Open http://localhost:4173 to interact with the scenario picker.

## One-command script
- Installs dependencies
- Executes Jest tests
- Writes per-scenario results to `improved/results/` and logs to `improved/logs/`

## Features
- **Information architecture**: Separate Base, Shipping, Payment, Operation Log
- **Action bar**: Sticky, highly visible operations
- **Async loading**: Module-level delays with skeleton placeholders
- **Caching**: Module-level cache to avoid repeated loads
- **Error handling**: Error banners with retry
- **Responsiveness**: Mobile mode collapses cards, single-column grid
- **Accessibility**: Semantic sections, role attributes, aria-live for feedback

## Notes
- Async delays and simulated errors are driven by scenario params
- Mobile detection is based on provided viewport width in params
