import { Component } from 'react';
import * as Sentry from '@sentry/react';
import { ErrorState } from '@calories/ui';

export class ErrorBoundary extends Component<{ children: React.ReactNode }, { hasError: boolean }> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error: Error) {
    Sentry.captureException(error);
  }
  render() {
    return this.state.hasError ? (
      <ErrorState message="Раздел временно недоступен. Проверьте, запущен ли remote." />
    ) : (
      this.props.children
    );
  }
}
