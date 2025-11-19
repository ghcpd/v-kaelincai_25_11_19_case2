# Project A – Baseline Order Detail Page UI/UX

## Overview
This project implements a **monolithic, unoptimized Order Detail Page** representing the baseline state of an enterprise Order Management System (OMS) web console.

### Characteristics
- **Monolithic layout**: 200+ flat fields rendered in a single unstructured view
- **Deeply nested operations**: Actions like "Cancel Order", "Reship", "Modify Address" hidden in dropdown menus
- **No async loading**: All data loaded synchronously causing 4+ second delays
- **No skeleton screens**: Blank page during loading
- **No error awareness**: Failed modules not indicated or recoverable
- **No mobile support**: Fixed desktop layout, breaks on small screens
- **Minimal tests**: Basic structure validation only

## Installation

### Prerequisites
- Python 3.8+
- pip

### Setup
```bash
# Install dependencies
pip install -r requirements.txt
```

## Running the Application

### Start the Web Server
```bash
python app.py
```
The application will run at `http://localhost:5000`

### View Order Detail Page
Navigate to: `http://localhost:5000/order/<order_id>`
Example: `http://localhost:5000/order/ORD-2025-001234`

## Running Tests

### Execute Automated Tests
```bash
python run_tests.py
```

### Test Output
- `results/test_results.json`: Per-scenario results
- `results/test_log.txt`: Detailed execution log
- `results/metrics.json`: Aggregated metrics

## Expected Behavior

### Known Limitations
1. **Excessive DOM depth**: All 200+ fields rendered immediately
2. **Hidden actions**: Critical operations buried 3+ clicks deep
3. **Overloaded initial fetch**: Single blocking API call for all data
4. **Missing error boundaries**: Module failures crash entire page
5. **Poor mobile experience**: No responsive breakpoints
6. **Slow first paint**: 4+ seconds to initial render

### Test Scenarios
The baseline handles basic scenarios but fails edge cases:
- ✓ Standard complete orders (slow render)
- ✗ Large nested data (crashes or extreme slowdown)
- ✗ Missing modules (error not handled)
- ✗ Malformed input (crashes)
- ✗ Module failures (no retry mechanism)
- ✗ Mobile responsive (layout broken)

## Architecture

### Technology Stack
- **Backend**: Flask (Python)
- **Frontend**: Vanilla JavaScript + Jinja2 templates
- **Testing**: Selenium + pytest

### File Structure
```
project_baseline/
├── app.py                  # Flask application
├── templates/
│   └── order_detail.html   # Monolithic template
├── static/
│   ├── css/
│   │   └── styles.css      # Basic styling
│   └── js/
│       └── main.js         # Minimal client logic
├── test_order_detail.py    # Automated tests
├── run_tests.py            # Test runner
├── requirements.txt        # Python dependencies
└── README.md               # This file
```

## Typical Pitfalls Demonstrated

1. **Synchronous Blocking**: All data fetched in one request
2. **Flat Information Architecture**: No hierarchy or grouping
3. **Hidden Affordances**: Actions require exploration
4. **No Progressive Enhancement**: All-or-nothing rendering
5. **Brittle Error Handling**: Single failure breaks everything
6. **Desktop-only Design**: No responsive considerations

## Metrics Baseline

Expected performance characteristics:
- **Initial Load Time**: 4000-5000ms
- **DOM Nodes**: 800+
- **Interactivity Delay**: 1500ms+
- **Mobile Usability**: 0/100
- **Error Recovery**: 0%
- **Accessibility Score**: 40/100
