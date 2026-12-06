import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import chromium, { inflate } from '@sparticuz/chromium';

const executablePath = await chromium.executablePath();
const packageRoot = fileURLToPath(new URL('../node_modules/@sparticuz/chromium/bin/', import.meta.url));
await inflate(`${packageRoot}al2023.tar.br`);
const chromiumArgs = ['--no-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'];
const args = process.argv.slice(2);
const result = spawnSync(process.execPath, [fileURLToPath(new URL('../node_modules/@playwright/test/cli.js', import.meta.url)), 'test', ...args], {
  stdio: 'inherit',
  env: {
    ...process.env,
    CHROMIUM_EXECUTABLE_PATH: executablePath,
    CHROMIUM_ARGS: JSON.stringify(chromiumArgs),
    LD_LIBRARY_PATH: `/tmp/al2023/lib:${process.env.LD_LIBRARY_PATH ?? ''}`,
  },
});
process.exit(result.status ?? 1);
