import { defineConfig } from 'vitest/config';
import { loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  // Keep the legacy theme setting available for local and Pages builds.
  const env = loadEnv(mode, process.cwd(), ['VITE_', 'REACT_APP_']);
  return {
    base: '/creatl-s-blog/',
    plugins: [react()],
    build: {
      rollupOptions: { input: ['index.html', 'wiki/index.html'] },
    },
    define: {
      'import.meta.env.VITE_UI_THEME': JSON.stringify(env.VITE_UI_THEME ?? env.REACT_APP_UI_THEME ?? 'creatl-brand'),
    },
    server: { port: 5173, strictPort: true },
    preview: { port: 4173, strictPort: true },
    test: {
      environment: 'jsdom',
      globals: true,
      maxWorkers: 2,
      setupFiles: ['./src/setupTests.js'],
      restoreMocks: true,
    },
  };
});
