import { defineConfig } from '@playwright/test';

const executablePath = process.env.CHROMIUM_EXECUTABLE_PATH;
const args = process.env.CHROMIUM_ARGS ? JSON.parse(process.env.CHROMIUM_ARGS) : ['--no-sandbox'];

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: process.env.CI ? 'github' : 'list',
  timeout: 30000,
  expect: { timeout: 8000 },
  outputDir: 'test-results',
  use: {
    baseURL: process.env.BASE_URL ?? 'http://127.0.0.1:4173',
    browserName: 'chromium',
    headless: true,
    viewport: { width: 1440, height: 1000 },
    deviceScaleFactor: 1,
    // Only the pinned SwiftShader build needs these flags. Playwright's own
    // Firefox and WebKit builds reject Chromium-style arguments, so the
    // cross-browser job launches them with none.
    launchOptions: executablePath ? { executablePath, args } : {},
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  /**
   * Chromium is the only project an ordinary run selects: the pinned
   * SwiftShader build is the one this environment can actually launch, and
   * `npm run test:browser` must never fail because Playwright's own Firefox and
   * WebKit builds are absent.
   *
   * The other two projects exist only when `scripts/run-cross-browser-tests.mjs`
   * sets PW_CROSS_BROWSER — that is the CI job that runs
   * `npx playwright install`, and it selects them with `--project=firefox` and
   * `--project=webkit`. They are restricted to the cross-browser spec so the
   * three-engine run stays the small, meaningful one described in that file.
   */
  projects: [
    { name: 'chromium' },
    ...(process.env.PW_CROSS_BROWSER
      ? [
          { name: 'firefox', testMatch: /cross-browser\.spec\.js/, use: { browserName: 'firefox', launchOptions: {} } },
          { name: 'webkit', testMatch: /cross-browser\.spec\.js/, use: { browserName: 'webkit', launchOptions: {} } },
        ]
      : []),
  ],
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort',
    url: process.env.BASE_URL ?? 'http://127.0.0.1:4173',
    reuseExistingServer: !process.env.CI,
    timeout: 30000,
  },
});
