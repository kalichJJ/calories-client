import { api } from '@calories/api-client';
import { LoadingState } from '@calories/ui';
import { useQuery } from '@tanstack/react-query';
import { Navigate } from 'react-router-dom';

export const Protected = ({ children }: { children: React.ReactNode }) => {
  const me = useQuery({ queryKey: ['auth.me'], queryFn: api.me, retry: false });

  if (me.isLoading) return <LoadingState />;

  if (me.isError) return <Navigate to="/login" replace />;

  return <>{children}</>;
};
