import React from 'react';

export default function ActionBar({ onCancel, onReship, onModifyAddress }) {
  return (
    <div className="action-bar" data-testid="action-bar" role="toolbar" aria-label="Order actions">
      <button onClick={onCancel} aria-label="Cancel Order">Cancel Order</button>
      <button onClick={onReship} aria-label="Reship">Reship</button>
      <button onClick={onModifyAddress} aria-label="Modify Address">Modify Address</button>
    </div>
  );
}
