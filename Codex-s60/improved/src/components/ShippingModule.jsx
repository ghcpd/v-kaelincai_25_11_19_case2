import React from 'react';
import { useAsyncModule } from '../hooks/useAsyncModule';
import ModuleCard from './ModuleCard';
import KeyValueList from './KeyValueList';

export default function ShippingModule({ data, delayMs = 0, simulateError = null, defaultCollapsed }) {
  const { status, data: modData, error, retry } = useAsyncModule('shipping', data, delayMs, simulateError);
  return (
    <ModuleCard title="Shipping" status={status} error={error} onRetry={retry} testId="module-shipping" defaultCollapsed={defaultCollapsed}>
      {status === 'loaded' && <KeyValueList data={modData} prefix="shipping" />}
    </ModuleCard>
  );
}
