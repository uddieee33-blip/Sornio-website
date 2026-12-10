import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

/**
 * Runs the cross-browser suite on a browser other than the SwiftShader Chromium
 * build that `run-browser-tests.mjs` pins.
 *
 * That pinned build exists because the CDN Playwright fetches browsers from is
 * blocked in the development sandbox, and because software WebGL needs a
 * specific ANGLE setup. On GitHub Actions neither constraint applies: the
 * browsers are a normal `playwright install` and the `cross-browser` job runs
 * this file for firefox and webkit.
 *
 *   node scripts/run-cross-browser-tests.mjs --project=firefox
 */
const args = process.argv.slice(2);
const result = spawnSync(
  process.execPath,
  [fileURLToPath(new URL('../node_modules/@playwright/test/cli.js', import.meta.url)), 'test', ...args],
  // Enables the firefox/webkit projects, which an ordinary `npm run test:browser`
  // must not select: that run has no Playwright-managed browsers to launch.
  { stdio: 'inherit', env: { ...process.env, PW_CROSS_BROWSER: '1' } },
);
process.exit(result.status ?? 1);
