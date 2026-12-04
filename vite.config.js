import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

// Multi-page build: every static page + the React app.
// "/" opens the static index.html; the React app stays at /app.html.
// (seed.html and Preview.html are intentionally NOT built, so they never go live.)
const pages = [
  'index', 'about', 'ai-suggestions', 'calculator', 'category', 'community',
  'dashboard', 'destination-detail', 'guides', 'hotels', 'login', 'map',
  'planner', 'sites', 'app',
];

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: Object.fromEntries(pages.map((p) => [p, resolve(__dirname, `${p}.html`)])),
    },
  },
  server: {
    proxy: {
      '/api': { target: 'http://localhost:5000', changeOrigin: true },
    },
  },
});
