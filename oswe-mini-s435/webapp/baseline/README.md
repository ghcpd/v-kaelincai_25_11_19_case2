# OMS Order Detail — Baseline

This is the baseline implementation of the Order Detail page.

Features:
- Monolithic layout with 220+ flat fields
- No async submodule loading or skeletons
- Artificial 4s+ delay on initial load to simulate slow legacy UI
- No mobile-specific optimizations

Run locally:
1. npm install
2. npm run build
3. npm start

API:
- GET /api/order?delay=<ms>&missingPayment=true&malformed=true&failShipping=true&fail=true&large=true

Tests:
- npm test runs baseline test suite via shared harness
