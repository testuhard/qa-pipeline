import { defineConfig, devices } from '@playwright/test';
import council from './.claude/council.config.json';

/**
 * Playwright config for the qa-pipeline demo.
 *
 * The base URL and the project name come from `.claude/council.config.json`
 * so a single source of truth governs both the agents and the test runner.
 */
export default defineConfig({
  testDir: './tests',
  fullyParallel: false, // demo app uses a shared in-memory store; serial avoids cross-test interference
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'playwright-report' }],
  ],
  use: {
    baseURL: council.project.appBaseUrl,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    {
      name: council.playwright.project, // 'chromium'
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: {
    command: 'pnpm --filter demo-app start',
    url: council.project.appBaseUrl,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
    cwd: '..',
  },
});
