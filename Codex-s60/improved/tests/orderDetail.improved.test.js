const React = require('react');
const { render, screen, waitFor, fireEvent } = require('@testing-library/react');
const OrderDetailPage = require('../src').default || require('../src');
const { clearModuleCache } = require('../src/hooks/useAsyncModule');
const scenarios = require('../../shared/test_scenarios.json');
const { performance } = require('perf_hooks');
const logger = require('./utils/logger');

async function waitForModuleLoaded(testId) {
  await waitFor(() => {
    const module = screen.getByTestId(testId);
    expect(module).toBeInTheDocument();
    const skeleton = screen.queryByTestId(`${testId}-skeleton`);
    const error = screen.queryByTestId(`${testId}-error`);
    if (error) {
      // still error
      throw new Error('module-error');
    }
    if (skeleton) {
      throw new Error('module-loading');
    }
  }, { timeout: 2000 });
}

describe('Improved Order Detail Page', () => {
  beforeEach(() => clearModuleCache());
  scenarios.forEach((scenario) => {
    test(`scenario: ${scenario.id}`, async () => {
      const started = performance.now();
      const { rerender } = render(<OrderDetailPage data={scenario.data} params={scenario.params} />);
      const initialRenderMs = performance.now() - started;

      // Action bar always visible
      expect(screen.getByTestId('action-bar')).toBeInTheDocument();

      const moduleStatuses = {};
      const errors = [];

      // Base module should be present and loaded
      expect(screen.getByTestId('module-base')).toBeInTheDocument();

      // Handle modules
      const modules = ['shipping', 'payment', 'operationLog'];

      for (const mod of modules) {
        const expectedPresent = (scenario.expected.modulesPresent || []).includes(mod);
        const id = `module-${mod}`;
        const delay = scenario.params.asyncDelaysMs?.[mod] || 0;
        const simErr = scenario.params.simulateErrors?.[mod];

        if (!expectedPresent) continue;

        // skeleton check when async
        if (delay > 0 || simErr) {
          // wait a tick for initial render; allow cached modules to be already loaded
          await waitFor(() => {
            const maybeSkeleton = screen.queryByTestId(`${id}-skeleton`);
            const maybeError = screen.queryByTestId(`${id}-error`);
            const maybeLoaded = screen.queryByTestId(id);
            expect(maybeSkeleton || maybeError || maybeLoaded).toBeTruthy();
          }, { timeout: 500 });
        }

        if (simErr) {
          const errEl = await screen.findByTestId(`${id}-error`);
          expect(errEl).toBeInTheDocument();
          errors.push(mod);
          moduleStatuses[mod] = 'error';
        } else {
          // wait for loaded state
          await waitFor(() => {
            expect(screen.getByTestId(id)).toBeInTheDocument();
          });
          moduleStatuses[mod] = 'loaded';
        }
      }

      // Special handling for retry scenario
      if (scenario.id === 'submodule_failures_with_retry') {
        // re-render with simulateErrors cleared after clicking retry
        const retryButtons = screen.getAllByTestId(/module-.*-retry/);
        retryButtons.forEach((btn) => fireEvent.click(btn));
        const retryStart = performance.now();
        rerender(<OrderDetailPage data={scenario.data} params={{ ...scenario.params, simulateErrors: {} }} />);
        await waitForModuleLoaded('module-shipping');
        await waitForModuleLoaded('module-payment');
        moduleStatuses['shipping'] = 'loaded-after-retry';
        moduleStatuses['payment'] = 'loaded-after-retry';
        errors.splice(errors.indexOf('shipping'), 1);
        errors.splice(errors.indexOf('payment'), 1);
        moduleStatuses['retryDurationMs'] = Math.round(performance.now() - retryStart);
      }

      // Responsive mode
      const mode = scenario.expected.responsiveMode;
      const root = screen.getByTestId('order-detail-improved');
      expect(root.getAttribute('data-mode')).toBe(mode);
      if (mode === 'mobile') {
        // modules default collapsed
        expect(screen.getByTestId('module-shipping')).toHaveClass('collapsed');
        expect(screen.getByTestId('module-payment')).toHaveClass('collapsed');
        expect(screen.getByTestId('module-operationLog')).toHaveClass('collapsed');
      }

      // Calculate full load duration (approx)
      let fullLoadMs = initialRenderMs;
      if (!scenario.params.simulateErrors || Object.keys(scenario.params.simulateErrors).length === 0) {
        const waitStart = performance.now();
        await waitFor(() => {
          const pendingSkeletons = screen.queryAllByTestId(/module-.*-skeleton/);
          if (pendingSkeletons.length > 0) throw new Error('still-loading');
        }, { timeout: 3000 });
        fullLoadMs = performance.now() - started;
      }

      const result = {
        project: 'improved',
        scenarioId: scenario.id,
        pass: true,
        renderDurationMs: Math.round(initialRenderMs),
        fullLoadDurationMs: Math.round(fullLoadMs),
        moduleStatuses,
        actionBarVisible: true,
        responsiveMode: mode,
        errors,
        timestamp: new Date().toISOString(),
      };
      await logger.writeScenarioResult(result);
      await logger.appendLog(`scenario=${scenario.id} renderMs=${result.renderDurationMs} fullMs=${result.fullLoadDurationMs}`);
    });
  });
});
