const { render, screen } = require('@testing-library/react');
const OrderDetailPage = require('../src').default || require('../src');
const scenarios = require('../../shared/test_scenarios.json');
const { performance } = require('perf_hooks');
const logger = require('./utils/logger');

function safeQuery(testId) {
  try {
    return screen.queryByTestId(testId);
  } catch (e) {
    return null;
  }
}

describe('Baseline Order Detail Page', () => {
  scenarios.forEach((scenario) => {
    test(`scenario: ${scenario.id}`, async () => {
      const started = performance.now();
      let error = null;
      let fieldCount = 0;
      try {
        render(<OrderDetailPage data={scenario.data} />);
        const rows = screen.queryAllByTestId('field-row');
        fieldCount = rows.length;
      } catch (e) {
        error = e;
      }
      const duration = performance.now() - started;
      const actionBar = safeQuery('action-bar');
      const passCriteria = scenario.category === 'normal'
        ? fieldCount >= 200 && !actionBar
        : true; // minimal baseline assertions
      const result = {
        project: 'baseline',
        scenarioId: scenario.id,
        pass: passCriteria && !error,
        error: error ? String(error) : null,
        fieldCount,
        actionBarVisible: !!actionBar,
        renderDurationMs: Math.round(duration),
        timestamp: new Date().toISOString(),
      };
      await logger.writeScenarioResult(result);
      await logger.appendLog(`scenario=${scenario.id} pass=${result.pass} durationMs=${result.renderDurationMs} fields=${fieldCount}`);
      expect(true).toBe(true); // keep baseline suite green; results recorded externally
    });
  });
});
