import { StrictMode, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import '@mantine/core/styles.css';
import './styles.css';
import * as Sentry from '@sentry/react';
import { App } from './app';

Sentry.init({
  dsn: import.meta.env.VITE_SENTRY_DSN,
  environment: import.meta.env.VITE_APP_ENV ?? 'development',
  integrations: [Sentry.browserTracingIntegration()],
});

export const Diary = lazy(() => import('diary/DiaryApp'));
export const Catalog = lazy(() => import('catalog/CatalogApp'));
export const Profile = lazy(() => import('profile/ProfileApp'));

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
