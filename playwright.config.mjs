import { defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4173';

export default defineConfig({
  testDir: './tests/browser',
  workers: 1,
  use: { baseURL, browserName: 'chromium', serviceWorkers: 'block' },
  webServer: {
    command: 'node Evolve-main/node_modules/vite/bin/vite.js preview Evolve-main --host 127.0.0.1 --port 4173 --strictPort',
    url: baseURL,
  },
});
