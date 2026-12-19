import { readFileSync } from 'node:fs';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { preferenceKey, systemDark } from './src/theme/appearance';

export default defineConfig({
  base: '/creatl-s-blog/',
  plugins: [react(), {
    name: 'blog-appearance',
    // Set the palette before first paint on every entry, including the Pages redirect.
    transformIndexHtml: {
      order: 'pre',
      handler() {
        return [
          { tag: 'style', injectTo: 'head', children: readFileSync('src/styles/tokens.css', 'utf8') },
          { tag: 'script', injectTo: 'head', children: `
            (() => {
              let mode;
              try { mode = localStorage.getItem('${preferenceKey}'); } catch {}
              if (mode !== 'light' && mode !== 'dark') {
                mode = window.matchMedia?.('${systemDark}').matches ? 'dark' : 'light';
              }
              document.documentElement.dataset.mode = mode;
            })();
          ` },
        ];
      },
    },
  }],
  build: {
    rollupOptions: { input: ['index.html', 'wiki/index.html', '404.html'] },
  },
  server: {
    port: 5173,
    strictPort: true,
    // Retain Vite's default deny list and keep source artwork off the dev server.
    fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/.private-art/**', 'creatl-character.webp'] },
  },
  preview: { port: 4173, strictPort: true },
  test: {
    environment: 'jsdom',
    globals: true,
    maxWorkers: 2,
    setupFiles: ['./src/setupTests.js'],
    restoreMocks: true,
  },
});
