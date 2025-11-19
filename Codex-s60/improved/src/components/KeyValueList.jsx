import React from 'react';

function renderValue(value) {
  if (value === null || value === undefined) return 'N/A';
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (Array.isArray(value)) return value.length === 0 ? '[]' : value.map((v, i) => <li key={i}>{renderValue(v)}</li>);
  if (typeof value === 'object') return null; // handled recursively
  try {
    return JSON.stringify(value);
  } catch (e) {
    return 'N/A';
  }
}

export default function KeyValueList({ data, depth = 0, prefix = '' }) {
  if (!data || typeof data !== 'object') {
    return (
      <div className="kv-row" data-depth={depth}>
        <span className="kv-key">{prefix || 'value'}</span>
        <span className="kv-value">{renderValue(data)}</span>
      </div>
    );
  }
  if (Array.isArray(data)) {
    return (
      <div className="kv-array" data-depth={depth}>
        {data.map((item, idx) => (
          <div key={idx} className="kv-row" data-depth={depth + 1}>
            <span className="kv-key">{`${prefix}[${idx}]`}</span>
            <span className="kv-value">
              <KeyValueList data={item} depth={depth + 2} prefix={`${prefix}[${idx}]`} />
            </span>
          </div>
        ))}
      </div>
    );
  }
  return (
    <div className="kv-object" data-depth={depth}>
      {Object.entries(data).map(([key, value]) => (
        <div key={key} className="kv-row" data-depth={depth + 1}>
          <span className="kv-key">{prefix ? `${prefix}.${key}` : key}</span>
          <span className="kv-value">
            <KeyValueList data={value} depth={depth + 2} prefix={prefix ? `${prefix}.${key}` : key} />
          </span>
        </div>
      ))}
    </div>
  );
}
