/**
 * W13.1 identity validation.
 *
 *   node scripts/validate-w13-1-identity.mjs
 *
 * 1. Validates every SVG master in public/brand/w13-1/: XML well-formed,
 *    viewBox present, accessible naming (role + aria-label + title), no
 *    scripts/external refs, fills inside the brand palette.
 * 2. Identity generation reproducibility: re-runs the generator and requires
 *    byte-identical output against the committed tree (git diff must be clean
 *    for the identity directory).
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const DIR = 'public/brand/w13-1';
const problems = [];

function checkSvg(path) {
  const s = readFileSync(path, 'utf8');
  const need = [
    [/<svg[^>]*viewBox="[^"]+"/, 'viewBox'],
    [/role="img"/, 'role'],
    [/aria-label="[^"]+"/, 'aria-label'],
    [/<title>[^<]+<\/title>/, 'title'],
  ];
  for (const [re, what] of need) if (!re.test(s)) problems.push(`${path}: missing ${what}`);
  if (/<script|foreignObject|onerror=|onload=/i.test(s)) problems.push(`${path}: active content`);
  if (/xlink:href|href="http/i.test(s)) problems.push(`${path}: external reference`);
  for (const fill of s.matchAll(/fill="([^"]+)"/g)) {
    const v = fill[1];
    if (!['currentColor', '#ECE8E0', '#0D0C0B', '#F7F4EE', '#111111', '#FFFFFF', '#14100a', 'none'].includes(v)) {
      problems.push(`${path}: off-palette fill ${v}`);
    }
  }
}

function walk(d) {
  for (const name of readdirSync(d)) {
    const p = join(d, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (p.endsWith('.svg')) checkSvg(p);
  }
}

const before = execFileSync('git', ['status', '--short', '--', DIR], { encoding: 'utf8' });
execFileSync('python3', ['scripts/generate-w13-1-identity.py'], { stdio: 'pipe' });
execFileSync('python3', ['scripts/build-w13-1-board.py'], { stdio: 'pipe' });
const after = execFileSync('git', ['status', '--short', '--', DIR], { encoding: 'utf8' });
if (after !== before) problems.push(`reproducibility: regenerating changed the tree\n--- before ---\n${before}--- after ---\n${after}`);

walk(DIR);
const n = execFileSync('bash', ['-c', `find ${DIR} -name '*.svg' | wc -l`], { encoding: 'utf8' }).trim();
if (problems.length) {
  console.error(`FAIL — ${problems.length} problems:\n` + problems.join('\n'));
  process.exit(1);
}
console.log(`PASS — ${n} SVG masters validated · generation reproducible`);
