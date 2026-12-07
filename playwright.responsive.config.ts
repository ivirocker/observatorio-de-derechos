import { defineConfig } from '@playwright/test';

// Keep the extended matrix separate from the daily acquisition/deployment suite.
export default defineConfig({
  testDir: './tests',
  testMatch: ['**/responsive/*.spec.ts', '**/e2e/unread-news.spec.ts'],
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  workers: 2,
  timeout: 180_000,
  use: { trace: 'retain-on-failure', screenshot: 'only-on-failure', actionTimeout: 10_000, navigationTimeout: 30_000 },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium' } },
    { name: 'firefox', use: { browserName: 'firefox' } },
    { name: 'webkit', use: { browserName: 'webkit' } },
  ],
});
