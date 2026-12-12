/**
 * W13.2 reproducibility validator (separate from W13.1's, which must stay green).
 * Regenerates the W13.2 masters and the generated module from the generator and
 * diffs them byte-for-byte against the committed tree, then checks the raster
 * asset manifest.
 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const ROOT = process.cwd();
const CANON = ['symbol', 'symbol-on-light', 'symbol-mono-black', 'symbol-mono-white',
  'favicon', 'app-icon-180', 'app-icon-512', 'wordmark', 'wordmark-on-light',
  'wordmark-mono-black', 'wordmark-mono-white', 'lockup-horizontal', 'lockup-stacked',
  'lockup-horizontal-on-light', 'lockup-stacked-on-light'];
const sha = (p) => createHash('sha256').update(fs.readFileSync(p)).digest('hex').slice(0, 16);

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sornio-w132-'));
const issues = [];
try {
  // The generator writes the module into src/brand/ — regeneration must be a
  // no-op there (hash before vs after).
  const jsRef = path.join(ROOT, 'src', 'brand', 'identityF2.generated.js');
  const jsShaBefore = sha(jsRef);
  execFileSync('python3', [path.join(ROOT, 'scripts', 'generate-w13-2-identity.py')], {
    cwd: ROOT, env: { ...process.env, SORNIO_OUT_DIR: tmp }, stdio: 'pipe',
  });
  if (sha(jsRef) !== jsShaBefore) issues.push('identityF2.generated.js changed on regeneration');
  for (const dir of ['F2-original', 'F2-refined']) {
    for (const stem of CANON) {
      const name = `${stem}.svg`;
      const a = path.join(tmp, dir, name);
      const b = path.join(ROOT, 'public', 'brand', 'w13-2', dir, name);
      if (!fs.existsSync(b)) { issues.push(`missing ${dir}/${name}`); continue; }
      if (sha(a) !== sha(b)) issues.push(`${dir}/${name} differs from regenerated`);
    }
  }
  // F2-refined must differ from the control (it is a different identity)
  const f2 = fs.readFileSync(path.join(ROOT, 'public/brand/w13-2/F2-refined/symbol.svg'), 'utf8');
  const ctrl = fs.readFileSync(path.join(ROOT, 'public/brand/w12-3/favicon.svg'), 'utf8');
  if (f2 === ctrl) issues.push('F2-refined symbol identical to control');
  // raster manifest integrity (PNGs bound to SVG geometry + sizes; browser
  // renders are not bit-reproducible — see generate-w13-2-assets.mjs)
  execFileSync('node', [path.join(ROOT, 'scripts', 'generate-w13-2-assets.mjs'), '--check'], {
    cwd: ROOT, stdio: 'pipe',
  });
  // review surface exists and is isolated
  const review = fs.readFileSync(path.join(ROOT, 'public/brand/w13-2/review.html'), 'utf8');
  if (!review.includes('noindex')) issues.push('review.html missing noindex');
  if (!review.includes('not a permanent approval')) issues.push('review.html missing provisional notice');
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}

if (issues.length) {
  console.error('W13.2 VALIDATION FAILED');
  for (const i of issues) console.error(`  ${i}`);
  process.exit(1);
}
console.log('W13.2 VALIDATION PASS — masters, generated module, raster assets and review surface reproducible and intact');
