import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { legalDocuments } from './src/legal.ts';
import { renderLegalPage } from './src/legal-page.ts';

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), {
    name: 'legal-pages-in-development',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const path = new URL(req.url ?? '/', 'http://localhost').pathname;
        const doc = legalDocuments.find(item => path === `/legal/${item.id}.html`);
        if (!doc) return next();
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.end(renderLegalPage(doc));
      });
    },
  }],
  server: { proxy: { '/api/leads': 'http://127.0.0.1:8765' } },
});
