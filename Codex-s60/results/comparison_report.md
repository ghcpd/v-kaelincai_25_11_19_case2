# Comparison Report

| Scenario | Baseline render (ms) | Improved render (ms) | Baseline full load (ms) | Improved full load (ms) | Action bar improved? | Errors improved |
|----------|----------------------|-----------------------|--------------------------|--------------------------|----------------------|------------------|
| large_deep_nested | 24 | 12 | - | 254 | ✅ |  |
| malformed_inputs | 15 | 3 | - | 137 | ✅ |  |
| missing_payment_module | 17 | 4 | - | 241 | ✅ |  |
| mobile_view | 15 | 2 | - | 136 | ✅ |  |
| standard_complete | 78 | 28 | - | 461 | ✅ |  |
| submodule_failures_with_retry | 16 | 3 | - | 3 | ✅ |  |

## Aggregated Metrics

```json
{
  "scenarios": 6,
  "baselineAvgRenderMs": 28,
  "improvedAvgRenderMs": 9,
  "baselineAvgFullMs": 0,
  "improvedAvgFullMs": 205
}
```