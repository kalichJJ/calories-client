import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { federation } from '@module-federation/vite';
export default defineConfig({
  plugins: [
    react(),
    federation({
      name: 'host',
      remotes: {
        diary: {
          type: 'module',
          name: 'diary',
          entry: `${process.env.VITE_DIARY_REMOTE_URL ?? 'http://localhost:3001'}/remoteEntry.js`,
        },
        catalog: {
          type: 'module',
          name: 'catalog',
          entry: `${process.env.VITE_CATALOG_REMOTE_URL ?? 'http://localhost:3002'}/remoteEntry.js`,
        },
        profile: {
          type: 'module',
          name: 'profile',
          entry: `${process.env.VITE_PROFILE_REMOTE_URL ?? 'http://localhost:3003'}/remoteEntry.js`,
        },
      },
      shared: ['react', 'react-dom', 'react-router-dom', '@mantine/core', '@tanstack/react-query'],
    }),
  ],
  server: {
    port: 3000,
    proxy: {
      '/api': { target: 'http://localhost:8000', changeOrigin: true },
      '/health': { target: 'http://localhost:8000', changeOrigin: true },
    },
  },
});
