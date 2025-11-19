import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import OrderDetailPage from './OrderDetailPage';
import scenarios from '@shared/test_scenarios.json';
import './styles.css';

function App() {
  const [selectedId, setSelectedId] = useState(scenarios[0]?.id || '');
  const scenario = scenarios.find((s) => s.id === selectedId) || scenarios[0];

  return (
    <div style={{ padding: 16 }}>
      <h1>Improved Order Detail Demo</h1>
      <label>
        Scenario:&nbsp;
        <select value={selectedId} onChange={(e) => setSelectedId(e.target.value)}>
          {scenarios.map((s) => (
            <option key={s.id} value={s.id}>{`${s.id} (${s.category})`}</option>
          ))}
        </select>
      </label>
      <div style={{ marginTop: 16 }}>
        <OrderDetailPage data={scenario?.data} params={scenario?.params} />
      </div>
    </div>
  );
}

const container = document.getElementById('root');
createRoot(container).render(<App />);
