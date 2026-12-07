import { Suspense } from 'react';
import { ErrorBoundary } from '../ErrorBoundary';
import { LoadingState } from '@calories/ui';

export const RemoteBoundary = ({ children }: { children: React.ReactNode }) => {
  return (
    <Suspense fallback={<LoadingState />}>
      <ErrorBoundary>{children}</ErrorBoundary>
    </Suspense>
  );
};
