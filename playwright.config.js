import { defineConfig } from './client/node_modules/@playwright/test/index.js';

export default defineConfig({
  testDir: './e2e',
  timeout: 30_000,
  workers: 4,
  fullyParallel: true,
  retries: 1,
  use: {
    baseURL: 'http://127.0.0.1:5173',
    browserName: 'chromium',
    screenshot: 'only-on-failure',
    trace: 'on-first-retry'
  }
});
