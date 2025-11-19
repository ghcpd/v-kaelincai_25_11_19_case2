import React from 'react';
import ModuleCard from './ModuleCard';

export default function MissingModuleCard({ name, defaultCollapsed }) {
  return (
    <ModuleCard title={name} status="error" error={`${name} data missing`} testId={`module-${name.toLowerCase()}-missing`} defaultCollapsed={defaultCollapsed} />
  );
}
