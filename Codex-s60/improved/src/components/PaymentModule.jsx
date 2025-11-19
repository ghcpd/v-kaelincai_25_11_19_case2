import React from 'react';
import { useAsyncModule } from '../hooks/useAsyncModule';
import ModuleCard from './ModuleCard';
import KeyValueList from './KeyValueList';

export default function PaymentModule({ data, delayMs = 0, simulateError = null, defaultCollapsed }) {
  const { status, data: modData, error, retry } = useAsyncModule('payment', data, delayMs, simulateError);
  return (
    <ModuleCard title="Payment" status={status} error={error} onRetry={retry} testId="module-payment" defaultCollapsed={defaultCollapsed}>
      {status === 'loaded' && <KeyValueList data={modData} prefix="payment" />}
    </ModuleCard>
  );
}
