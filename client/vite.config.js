import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// In local dev, Vite serves the frontend on :5173 and proxies /api requests
// to the backend on :5000. In production, Express serves the built app and the
// /api routes from the same origin — so this proxy is dev-only.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true,
    proxy: {
      '/api': {
        target: 'http://localhost:5001',
        changeOrigin: true,
      },
    },
  },
  preview: { port: 4173, host: true },
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});
