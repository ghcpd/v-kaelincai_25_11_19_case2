import React from 'react';
import ActionBar from './components/ActionBar';
import BaseModule from './components/BaseModule';
import ShippingModule from './components/ShippingModule';
import PaymentModule from './components/PaymentModule';
import OperationLogModule from './components/OperationLogModule';
import MissingModuleCard from './components/MissingModuleCard';
import ErrorBoundary from './components/ErrorBoundary';
import './styles.css';

export default function OrderDetailPage({ data = {}, params = {}, onAction = {} }) {
  const { viewport = { width: 1280, height: 720 }, asyncDelaysMs = {}, simulateErrors = {} } = params;
  const responsiveMode = viewport.width <= 600 ? 'mobile' : 'desktop';
  const defaultCollapsed = responsiveMode === 'mobile';

  const safeBase = data && typeof data.base === 'object' ? data.base : {};
  const hasShipping = data && Object.prototype.hasOwnProperty.call(data, 'shipping');
  const hasPayment = data && Object.prototype.hasOwnProperty.call(data, 'payment');
  const hasOperationLog = data && Object.prototype.hasOwnProperty.call(data, 'operationLog');

  return (
    <div className={`order-detail-improved ${responsiveMode}`} data-testid="order-detail-improved" data-mode={responsiveMode}>
      <ActionBar
        onCancel={onAction.onCancel}
        onReship={onAction.onReship}
        onModifyAddress={onAction.onModifyAddress}
      />
      <div className="cards-grid">
        <ErrorBoundary testId="module-base" fallbackLabel="Base error">
          <BaseModule data={safeBase} />
        </ErrorBoundary>

        {hasShipping ? (
          <ErrorBoundary testId="module-shipping" fallbackLabel="Shipping error">
            <ShippingModule
              data={data.shipping}
              delayMs={asyncDelaysMs.shipping || 0}
              simulateError={simulateErrors.shipping || null}
              defaultCollapsed={defaultCollapsed}
            />
          </ErrorBoundary>
        ) : (
          <MissingModuleCard name="Shipping" defaultCollapsed={defaultCollapsed} />
        )}

        {hasPayment ? (
          <ErrorBoundary testId="module-payment" fallbackLabel="Payment error">
            <PaymentModule
              data={data.payment}
              delayMs={asyncDelaysMs.payment || 0}
              simulateError={simulateErrors.payment || null}
              defaultCollapsed={defaultCollapsed}
            />
          </ErrorBoundary>
        ) : (
          <MissingModuleCard name="Payment" defaultCollapsed={defaultCollapsed} />
        )}

        {hasOperationLog ? (
          <ErrorBoundary testId="module-operationLog" fallbackLabel="Operation Log error">
            <OperationLogModule
              data={data.operationLog}
              delayMs={asyncDelaysMs.operationLog || 0}
              simulateError={simulateErrors.operationLog || null}
              defaultCollapsed={defaultCollapsed}
            />
          </ErrorBoundary>
        ) : (
          <MissingModuleCard name="OperationLog" defaultCollapsed={defaultCollapsed} />
        )}
      </div>
    </div>
  );
}
