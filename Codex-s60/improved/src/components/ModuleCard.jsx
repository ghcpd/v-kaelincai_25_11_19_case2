import React, { useState } from 'react';

export default function ModuleCard({ title, status = 'loaded', error = null, onRetry, children, defaultCollapsed = false, testId }) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  return (
    <section className={`module-card ${collapsed ? 'collapsed' : ''}`} data-testid={testId}>
      <header>
        <h2>{title}</h2>
        <div className="module-actions">
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-expanded={!collapsed}
            aria-controls={`${testId}-content`}
          >
            {collapsed ? 'Expand' : 'Collapse'}
          </button>
        </div>
      </header>
      <div id={`${testId}-content`} className="module-content" aria-live="polite">
        {status === 'loading' && (
          <div className="skeleton" data-testid={`${testId}-skeleton`}>
            <div className="skeleton-line" />
            <div className="skeleton-line" />
            <div className="skeleton-line" />
          </div>
        )}
        {status === 'error' && (
          <div className="error-banner" role="alert" data-testid={`${testId}-error`}>
            <span>Failed to load. {error}</span>
            {onRetry && (
              <button type="button" onClick={onRetry} data-testid={`${testId}-retry`}>
                Retry
              </button>
            )}
          </div>
        )}
        {status === 'loaded' && children}
      </div>
    </section>
  );
}
