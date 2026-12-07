import { MantineProvider } from '@mantine/core';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Navigate, Route, Routes } from 'react-router-dom';
import { LoginPage } from '../pages/auth';
import { Protected } from './Protected';
import { Shell } from './Shell';

export const queryClient = new QueryClient();

export const App = () => {
  return (
    <MantineProvider defaultColorScheme="light">
      <QueryClientProvider client={queryClient}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<LoginPage register />} />
          <Route
            path="/app/*"
            element={
              <Protected>
                <Shell />
              </Protected>
            }
          />
          <Route path="*" element={<Navigate to="/app/diary" replace />} />
        </Routes>
      </QueryClientProvider>
    </MantineProvider>
  );
};
