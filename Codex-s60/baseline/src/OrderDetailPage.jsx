import React from 'react';
import './styles.css';

function flattenObject(obj, prefix = '') {
  const entries = [];
  if (obj && typeof obj === 'object') {
    Object.entries(obj).forEach(([key, value]) => {
      const newKey = prefix ? `${prefix}.${key}` : key;
      if (value && typeof value === 'object' && !Array.isArray(value)) {
        entries.push(...flattenObject(value, newKey));
      } else if (Array.isArray(value)) {
        value.forEach((v, i) => {
          if (v && typeof v === 'object') {
            entries.push(...flattenObject(v, `${newKey}[${i}]`));
          } else {
            entries.push({ key: `${newKey}[${i}]`, value: String(v) });
          }
        });
      } else {
        entries.push({ key: newKey, value: value === null || value === undefined ? '' : String(value) });
      }
    });
  }
  return entries;
}

export default function OrderDetailPage({ data }) {
  const entries = flattenObject(data || {});
  const fillerCount = Math.max(0, 200 - entries.length);
  for (let i = 0; i < fillerCount; i++) {
    entries.push({ key: `extraField${String(i + 1).padStart(3, '0')}`, value: '' });
  }

  return (
    <div className="order-detail-baseline" data-testid="order-detail-baseline">
      <h1>Order Detail (Baseline)</h1>
      <div className="fields-table" data-testid="fields-table">
        {entries.map((entry, idx) => (
          <div className="field-row" data-testid="field-row" key={`${entry.key}-${idx}`}>
            <div className="field-key">{entry.key}</div>
            <div className="field-value">{entry.value}</div>
          </div>
        ))}
      </div>
      <div className="operations-hidden" data-testid="operations-hidden">
        <div className="menu-level-1">
          Operations
          <div className="menu-level-2">
            Advanced
            <div className="menu-level-3">
              <button>Cancel Order</button>
              <button>Reship</button>
              <button>Modify Address</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
