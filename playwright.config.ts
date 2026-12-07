import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 30000,
  workers: 1,
  use: {
    baseURL: 'http://127.0.0.1:4180',
    channel: process.env.CI ? undefined : 'chrome',
    headless: true,
    reducedMotion: 'reduce',
  },
  webServer: {
    command: 'npm run build && npm run preview -- --port 4180 --strictPort --bypass-lock',
    env: { VITE_LEADS_ENABLED: 'true', VITE_PREVIEW: 'false' },
    url: 'http://127.0.0.1:4180',
    reuseExistingServer: false,
    timeout: 90000,
  },
});
