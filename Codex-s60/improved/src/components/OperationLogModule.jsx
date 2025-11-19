import React from 'react';
import { useAsyncModule } from '../hooks/useAsyncModule';
import ModuleCard from './ModuleCard';

export default function OperationLogModule({ data = [], delayMs = 0, simulateError = null, defaultCollapsed }) {
  const { status, data: modData, error, retry } = useAsyncModule('operationLog', data, delayMs, simulateError);
  return (
    <ModuleCard title="Operation Log" status={status} error={error} onRetry={retry} testId="module-operationLog" defaultCollapsed={defaultCollapsed}>
      {status === 'loaded' && (
        <ul className="oplog" data-testid="oplog-list">
          {(Array.isArray(modData) ? modData : []).map((entry, idx) => (
            <li key={idx}>
              <div><strong>{entry?.timestamp || 'N/A'}</strong> — {entry?.actor || 'unknown'}</div>
              <div>{entry?.action || 'N/A'}</div>
            </li>
          ))}
        </ul>
      )}
    </ModuleCard>
  );
}
