// ============================================================
// playwright.config.js — Playwright configuration
// ============================================================
// This tells Playwright where your tests are, which browser to
// use, and what your app URL is.
// ============================================================

const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  // Where Playwright looks for test files
  testDir: './tests',

  // Don't run tests in parallel (parity tests need a stable sequence)
  fullyParallel: false,
  workers: 1,

  // Retry on CI only (don't retry locally to see failures faster)
  retries: process.env.CI ? 2 : 0,

  // Fail the build if test.only is accidentally left in
  forbidOnly: !!process.env.CI,

  // Run these scripts before and after all tests
  globalSetup:    './helpers/globalSetup.js',
  globalTeardown: './helpers/globalTeardown.js',

  // Reports: HTML is generated at playwright-report/index.html and
  // Allure raw results are written to allure-results for later generation.
  reporter: [
    ['html'],
    ['list'],
    ['allure-playwright', { outputFolder: 'allure-results' }],
  ],

  use: {
    // Base URL — all page.goto('/login') calls use this prefix
    baseURL: process.env.APP_URL || 'http://localhost:5173',

    // Capture trace on first retry (helps debug failures)
    trace: 'on-first-retry',
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },

    // Uncomment to also test on Firefox or Safari:
    // { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    // { name: 'webkit',  use: { ...devices['Desktop Safari']  } },
  ],
});
