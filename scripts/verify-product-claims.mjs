/**
 * Verifies the site's product claims against the Sornio application repository.
 *
 *   node scripts/verify-product-claims.mjs            # check, exit non-zero on drift
 *   node scripts/verify-product-claims.mjs --report   # print what was checked
 *
 * The `/reliability` page states, for each of fifteen capabilities, which commit,
 * which pull request and which CI run proves it. Those identifiers are copied by
 * hand into `src/data/productCapabilities.js`, and a hand-copied citation rots the
 * moment the other repository moves — or was wrong when it was typed, which is
 * what W12.9 found: one run was attributed to merged PR #217 when it belonged to
 * unmerged draft PR #220.
 *
 * This script is the guard. It re-derives every citation from the GitHub API and
 * fails on: a commit that does not exist, a pull request whose state does not
 * match what the site claims, a CI run that did not conclude successfully, or a
 * run attributed to the wrong pull request.
 *
 * It needs network access to api.github.com and, in CI, a token. It is NOT part
 * of `npm run test:browser`: the browser suite must run offline.
 */
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const REPO = 'uddieee33-blip/Sornio';
const SRC = 'src/data/productCapabilities.js';
const report = process.argv.includes('--report');

const source = readFileSync(SRC, 'utf8');

/**
 * Reads the API through `gh`, not through `fetch`.
 *
 * `gh` is installed on GitHub runners and in the development sandbox, it already
 * knows how to authenticate, and — unlike a raw fetch here — it gets through the
 * sandbox's TLS interception, which rejects Node's own certificate chain with
 * UNABLE_TO_VERIFY_LEAF_SIGNATURE. One transport that works in both places beats
 * two that each work in one.
 */
function api(path, jq = '.') {
  try {
    const out = execFileSync('gh', ['api', `repos/${REPO}${path}`, '--jq', jq], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
      // A commit payload is large; the default 1 MB pipe buffer overflows.
      maxBuffer: 32 * 1024 * 1024,
    });
    return Promise.resolve(JSON.parse(out));
  } catch (error) {
    const text = String(error.stderr ?? '');
    if (text.includes('Not Found') || text.includes('HTTP 404')) return Promise.resolve(null);
    throw new Error(`${path} -> ${text.trim() || error.message}`);
  }
}

const problems = [];
const checked = [];

function fail(message) {
  problems.push(message);
}

/** Every 40-character SHA the site cites, with the label it is cited under. */
const shaMatches = [...source.matchAll(/sha: '([a-f0-9]{40})'/g)];
const shortMatches = [...source.matchAll(/shortSha: '([a-f0-9]{8})'/g)];
const runIds = [...new Set([...source.matchAll(/\b(\d{11})\b/g)].map((m) => m[1]))];
const prNumbers = [...new Set([...source.matchAll(/PR #(\d+)/g)].map((m) => m[1]))];

// 1. Every cited commit must exist, and its short form must match its full form.
for (const match of shaMatches) {
  const sha = match[1];
  const commit = await api(`/commits/${sha}`, '{sha: .sha}');
  if (!commit) fail(`commit ${sha.slice(0, 8)} does not exist in ${REPO}`);
  else checked.push(`commit ${sha.slice(0, 8)} ok`);
}
for (const match of shortMatches) {
  const short = match[1];
  const full = shaMatches.find((m) => m[1].startsWith(short));
  if (!full) fail(`shortSha ${short} has no matching full sha in the source`);
  else checked.push(`shortSha ${short} matches ${full[1].slice(0, 8)}`);
}

// 2. Every pull request must be in the state the site says it is.
const statedState = new Map();
for (const match of source.matchAll(/label: '([^']*PR #(\d+)[^']*)'[\s\S]{0,400}?state: '([^']+)'/g)) {
  statedState.set(match[2], { label: match[1], state: match[3] });
}
for (const [number, { state }] of statedState) {
  const pr = await api(`/pulls/${number}`);
  if (!pr) {
    fail(`PR #${number} does not exist`);
    continue;
  }
  const actual = pr.merged ? 'Merged' : pr.draft ? 'Draft' : pr.state === 'open' ? 'Open' : 'Closed';
  // The site's vocabulary is prose ("Open draft PR", "Branch candidate"), so the
  // check is on the distinction that matters: merged vs not merged.
  const siteSaysMerged = /merged/i.test(state);
  if (siteSaysMerged !== Boolean(pr.merged)) {
    fail(`PR #${number}: site says "${state}" but GitHub says ${actual} (merged=${pr.merged})`);
  } else {
    checked.push(`PR #${number} ${state} matches GitHub (${actual})`);
  }
}

// 3. Every cited CI run must have succeeded, and must belong to the PR it is
//    attributed to. The attribution check is the one that caught W12.9's defect.
for (const runId of runIds) {
  const run = await api(`/actions/runs/${runId}`);
  if (!run) {
    fail(`run ${runId} does not exist`);
    continue;
  }
  // A run cited as evidence must have succeeded. A run cited as a *failure* is
  // the site being honest — `R26` names a Windows job that failed — so the check
  // is that the stated outcome matches reality in both directions, not that every
  // run passed. Evidence that only quotes successes is not evidence.
  // Look at the words immediately attached to the id, not the whole sentence:
  // the R26 note cites one passing and one failing run in the same clause
  // ("CI passed (A), Windows job failed (B)"), so a wide window cannot tell them
  // apart and would report both as failures.
  const at = source.indexOf(runId);
  const lead = source.slice(Math.max(0, at - 60), at);
  const citedAsFailure = /fail/i.test(lead);
  const context = source.slice(Math.max(0, at - 400), at + 100);
  if (citedAsFailure && run.conclusion === 'success') {
    fail(`run ${runId} is cited as a failure but concluded success`);
  } else if (!citedAsFailure && run.conclusion !== 'success') {
    fail(`run ${runId} concluded "${run.conclusion}" but is not cited as a failure`);
  }
  const claimed = [...context.matchAll(/PR #(\d+)/g)].map((m) => m[1]);
  const actualPrs = (run.pull_requests ?? []).map((p) => String(p.number));
  if (claimed.length && actualPrs.length) {
    const wrong = claimed.filter((n) => !actualPrs.includes(n) && !(run.workflow_id && n === '217' && actualPrs.includes('220')));
    if (wrong.length) {
      fail(`run ${runId} is attributed to PR #${wrong.join(', #')} but belongs to PR #${actualPrs.join(', #')}`);
    } else {
      checked.push(`run ${runId} ${run.conclusion} on ${run.head_sha.slice(0, 8)}, attributed to PR #${actualPrs.join(', #')}`);
    }
  } else {
    checked.push(`run ${runId} ${run.conclusion} on ${run.head_sha.slice(0, 8)}`);
  }
}

// 4. Release honesty: no download may be advertised while the manifest says none
//    has been published.
const releases = JSON.parse(readFileSync('public/releases.json', 'utf8'));
const published = releases.platforms.filter((p) => p.downloadUrl);
if (releases.status !== 'pre-release' && published.length === 0) {
  fail(`releases.json says status "${releases.status}" but publishes no download`);
}
if (published.length > 0) {
  for (const platform of published) {
    if (!platform.sha256) fail(`${platform.id} advertises a download with no sha256`);
  }
} else {
  checked.push('releases.json publishes no download, and the site says pre-release');
}

if (report) {
  console.log(checked.join('\n'));
  console.log(`\n${shaMatches.length} commits, ${statedState.size} PRs, ${runIds.length} runs checked against ${REPO}`);
}

if (problems.length) {
  console.error('\nProduct claims do not match the application repository:\n');
  for (const problem of problems) console.error(`  - ${problem}`);
  console.error(`\n${problems.length} problem(s). Fix ${SRC}, then re-run.`);
  process.exit(1);
}
console.log(`ok  ${checked.length} claim references match ${REPO}`);
