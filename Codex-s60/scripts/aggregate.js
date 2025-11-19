const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const BASELINE_RESULTS = path.join(ROOT, 'baseline', 'results');
const IMPROVED_RESULTS = path.join(ROOT, 'improved', 'results');
const OUT_DIR = path.join(ROOT, 'results');

function readResults(dir) {
  if (!fs.existsSync(dir)) return {};
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json'));
  const map = {};
  for (const file of files) {
    const content = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf-8'));
    map[content.scenarioId] = content;
  }
  return map;
}

function generateReport(baseline, improved) {
  const scenarioIds = Array.from(new Set([...Object.keys(baseline), ...Object.keys(improved)])).sort();
  const lines = [];
  lines.push('# Comparison Report');
  lines.push('');
  lines.push('| Scenario | Baseline render (ms) | Improved render (ms) | Baseline full load (ms) | Improved full load (ms) | Action bar improved? | Errors improved |');
  lines.push('|----------|----------------------|-----------------------|--------------------------|--------------------------|----------------------|------------------|');

  const aggregate = {
    scenarios: scenarioIds.length,
    baselineAvgRenderMs: 0,
    improvedAvgRenderMs: 0,
    baselineAvgFullMs: 0,
    improvedAvgFullMs: 0,
  };
  let countRender = 0;

  for (const id of scenarioIds) {
    const b = baseline[id] || {};
    const i = improved[id] || {};
    const bRender = b.renderDurationMs ?? '-';
    const iRender = i.renderDurationMs ?? '-';
    const bFull = b.fullLoadDurationMs ?? '-';
    const iFull = i.fullLoadDurationMs ?? '-';
    if (typeof b.renderDurationMs === 'number') { aggregate.baselineAvgRenderMs += b.renderDurationMs; countRender++; }
    if (typeof i.renderDurationMs === 'number') { aggregate.improvedAvgRenderMs += i.renderDurationMs; }
    if (typeof b.fullLoadDurationMs === 'number') { aggregate.baselineAvgFullMs += b.fullLoadDurationMs; }
    if (typeof i.fullLoadDurationMs === 'number') { aggregate.improvedAvgFullMs += i.fullLoadDurationMs; }
    const actionBarImproved = i.actionBarVisible && !b.actionBarVisible ? '✅' : (i.actionBarVisible ? 'Yes' : 'No');
    const errorsImproved = Array.isArray(i.errors) ? i.errors.join(',') : '';
    lines.push(`| ${id} | ${bRender} | ${iRender} | ${bFull} | ${iFull} | ${actionBarImproved} | ${errorsImproved} |`);
  }

  if (countRender > 0) {
    aggregate.baselineAvgRenderMs = Math.round(aggregate.baselineAvgRenderMs / countRender);
    aggregate.improvedAvgRenderMs = Math.round(aggregate.improvedAvgRenderMs / countRender);
    aggregate.baselineAvgFullMs = Math.round(aggregate.baselineAvgFullMs / countRender);
    aggregate.improvedAvgFullMs = Math.round(aggregate.improvedAvgFullMs / countRender);
  }

  lines.push('');
  lines.push('## Aggregated Metrics');
  lines.push('');
  lines.push('```json');
  lines.push(JSON.stringify(aggregate, null, 2));
  lines.push('```');

  return { markdown: lines.join('\n'), aggregate };
}

function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const baseline = readResults(BASELINE_RESULTS);
  const improved = readResults(IMPROVED_RESULTS);
  const { markdown, aggregate } = generateReport(baseline, improved);
  fs.writeFileSync(path.join(OUT_DIR, 'comparison_report.md'), markdown, 'utf-8');
  fs.writeFileSync(path.join(OUT_DIR, 'aggregate_metrics.json'), JSON.stringify(aggregate, null, 2), 'utf-8');
  console.log('Comparison report written to results/comparison_report.md');
}

if (require.main === module) {
  main();
}
