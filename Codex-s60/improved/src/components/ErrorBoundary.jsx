import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    if (this.props.onError) this.props.onError(error, errorInfo);
  }

  render() {
    const { hasError, error } = this.state;
    if (hasError) {
      return (
        <div className="error-banner" role="alert" data-testid={`${this.props.testId}-boundary`}>
          <span>{this.props.fallbackLabel || 'Error'}: {String(error)}</span>
          {this.props.onRetry && (
            <button onClick={this.props.onRetry}>Retry</button>
          )}
        </div>
      );
    }
    return this.props.children;
  }
}
