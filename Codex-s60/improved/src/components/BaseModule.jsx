import React from 'react';
import ModuleCard from './ModuleCard';
import KeyValueList from './KeyValueList';

export default function BaseModule({ data }) {
  return (
    <ModuleCard title="Base" status="loaded" testId="module-base" defaultCollapsed={false}>
      <KeyValueList data={data} prefix="base" />
    </ModuleCard>
  );
}
