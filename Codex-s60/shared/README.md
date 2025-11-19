# Shared Test Scenarios

This folder contains `test_scenarios.json`, the unified set of scenarios used by both **baseline** and **improved** projects.

## Scenario Schema
- `id` (string): unique scenario identifier
- `description` (string): human-readable description
- `category` (string): one of `normal`, `edge-case`, `error-handling`, `responsiveness`
- `data` (object): order detail payload (may be malformed for edge cases)
- `params` (object):
  - `viewport` (`{width: number, height: number}`)
  - `asyncDelaysMs` (per-module simulated async delays)
  - `simulateErrors` (per-module error kind, e.g., `timeout`)
- `expected` (object):
  - `modulesPresent` (string[])
  - `missingModules` (string[], optional)
  - `actionBarVisible` (boolean)
  - `initialSkeleton` (boolean)
  - `responsiveMode` (`desktop` | `mobile`)
  - `errors` (string[])
  - `retryAvailable` (boolean, optional)

## Usage
Both projects import these scenarios to drive Jest/RTL tests. Tests generate per-scenario result files and aggregated metrics.
