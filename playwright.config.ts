import { existsSync } from 'node:fs';
import { defineConfig, devices } from '@playwright/test';

// Local runs can keep settings in .env. Variables that are already set win.
if (existsSync('.env')) process.loadEnvFile('.env');

const isCI = !!process.env.CI;

// The address where webServer starts the shop. It is fixed on purpose:
// BASE_URL only tells the tests where to look.
const APP_URL = 'http://localhost:3000';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  workers: isCI ? 2 : 4,
  reporter: isCI ? [['html', { open: 'never' }], ['list']] : [['list'], ['html', { open: 'on-failure' }]],
  use: {
    baseURL: process.env.BASE_URL || APP_URL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'ui', testDir: './tests/ui', use: { ...devices['Desktop Chrome'] } },
    { name: 'api', testDir: './tests/api' },
  ],
  webServer: {
    command: 'npm start',
    url: `${APP_URL}/health`,
    reuseExistingServer: !isCI,
    timeout: 30_000,
  },
});
