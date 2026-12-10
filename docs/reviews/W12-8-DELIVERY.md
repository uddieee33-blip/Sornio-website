# W12.8 — Delivery note

**Status: qualified for founder review. Not approved. Not merged into `main`.
Not deployed to production. No domain change. The Vercel preview remains
auth-protected and that protection was not weakened.**

Branch `arena/5dc5cac9-sornio-website`, continuing from the W12.7 head
`b3d2fb1`. Seven commits this pass:

| Commit | What landed |
| --- | --- |
| `64001ea` | The wordmark's `r` spur, `n` notch and `s` terminal steps fixed at the construction level |
| `ebfb2b2` | `npm run wordmark:specimen` — the display-size inspection made reproducible, with `--before <rev>` |
| `8844668` | A real cross-browser CI job: Firefox + WebKit, four portable contracts |
| `a258ab1` | The lazy `three` chunk's size warning answered rather than silenced blindly |
| `1c60480` | `/reliability` compressed on phones by 1 102 px at 390 without hiding anything |
| `4a7b1fe` | Cross-browser failures report their own context to the PR (Actions logs are unreadable here) |
| `b1a1b5e` | `npm run measure:production` repaired — it had been dead since W11 |

`851e550` is docs plus the W12.8 review set.

**121 browser tests passing** (117 inherited + 4 cross-browser); no inherited
contract was weakened, skipped or relaxed.

---

## 1. What was asked, and what happened

| Requirement | State |
| --- | --- |
| Inspect → implement → render → critique → refine → test → qualify → publish for review | Followed. The wordmark work alone went through five rendered states, three of which were rejected and removed |
| Preserve the W12 foundation (dark, sculptural, editorial, cinematic) | Unchanged. No new palette, no new layout language, no new dependency |
| No retired taglines, no private founder motto | Unchanged; no copy touched |
| Homepage ~8 536 px, remove only genuine redundancy | **8 536 px at 1440 — unchanged.** Nothing added or removed |
| Complete SVG identity presentation | `W12-8-IDENTITY.md`; 15 masters + spec + 5 generated PNGs, now with no display-size defects |
| Reproducible brand asset pipeline | `npm run identity` → `identity:check` → **`wordmark:specimen`** (new) |
| Reproducible sculpture-poster pipeline | `npm run poster:operations`, `npm run poster:check` — untouched this pass |
| Desktop + mobile captures | `artifacts/w12-7/renders/` (72 frames) still current; new `artifacts/w12-8/` holds the identity specimen |
| Before/after pairs | `artifacts/w12-8/wordmark-specimen{,-before}.png`; `/reliability` figures in `W12-8-PERFORMANCE.md` |
| Cross-browser report | `W12-8-CROSS-BROWSER.md`. **Firefox and WebKit now measured in CI**, both green |
| Performance report | `W12-8-PERFORMANCE.md` |
| Accessibility report | `W12-7-ACCESSIBILITY.md` still stands; re-verified after the register change |
| Updated 30-point audit | `W12-8-AUDIT.md`, every counter re-read on this commit |
| Cleanup report | `W12-7-CONSOLIDATION.md` still stands; one dead script repaired (`b1a1b5e`) |
| Skills report | `W12-8-SKILLS.md` |
| Device protocol | `W12-7-DEVICE-PROTOCOL.md` still the executable script — **no device this pass** |
| Legal readiness | `W12-7-LEGAL.md` still stands — **nothing legal changed this pass** |
| Exact-commit CI evidence | §8 |
| Founder acceptance checklist | `W12-8-ACCEPTANCE.md` |

## 2. The wordmark

The W12.7 report listed two defects above 64 px and capped the mark there. At
1180 px there were three, and one cause explained all of them: `arc_band()` cuts
an elliptical band on a **radial** face, which is only a butt cap on a circle.

| Fault | Cause | Fix |
| --- | --- | --- |
| `r` spur pointing away from the stem | shoulder cut part-way round an ellipse, face nearly tangent to the outer curve, 3.2-unit band collapsing to a needle | circular quarter annulus + horizontal bar |
| `n` notch at the stem | elliptical arch meeting vertical stems at one angle only | circular arch (`r = W/2`); stems stop at the tangent point |
| `s` terminal steps | two tall ellipses cut radially | offset from a single sampled spine, so both ends are perpendicular butt caps |

Two attempts were rendered, judged, and removed rather than shipped: cutting the
`s` at 270°/90° made it read as a **5**; cutting it on horizontal faces made the
terminals curl. Neither is in the master.

The 64 px ceiling is lifted. The site still sets the mark at 19 px because that is
the right optical size for a header, not because of a defect. **This answers none
of the founder's identity decisions** — direction, second tone, clearance,
approval are all still open.

## 3. Cross-browser, finally

W12.7 recorded one engine and said so. There are now two more, on the same commit,
in CI:

| | |
| --- | --- |
| Run | **48550875350** (`pull_request`), head **`4a7b1fe`** |
| Firefox | **success**, 42 s |
| WebKit | **success**, 69 s |
| Contracts | nine routes load and paint at 390/1440; no overflow; zero console errors or failed requests during a full scroll; reduced motion honoured; identity renders as vector |

The job also survived being wrong twice. Its first two runs failed because
`playwright.config.js` had begun exposing the Firefox/WebKit projects to the
ordinary `npm run test:browser`, which cannot launch them here; the fix gates them
behind `PW_CROSS_BROWSER`, set only by the cross-browser runner. The overflow
check likewise had to be written twice — the first version failed on deliberate
clipping in the home shell and the product plate's pill track, and the naive
replacement would have passed for a genuinely broken layout. The shipping version
walks the ancestor chain, so its green means something.

**Still not tested:** real Safari, iOS Safari, real Android Chrome, a real GPU,
touch input, a screen reader.

## 4. Length: `/reliability` on phones

Cause, measured rather than guessed: the `≤768px` rule stacked each register row
to one column and pinned the heading at 22 px, so the `nowrap` tier chip (~168 px)
could never sit beside a 228 px heading and dropped to its own line — in **all
fifteen rows** — and six tier labels then took two lines.

| Width | Before | After |
| --- | --- | --- |
| 320 | 13 834 | 13 130 |
| 375 | 12 719 | 11 576 |
| 390 | 12 408 | 11 306 |
| 430 | 11 807 | 10 595 |
| ≥1024 | 7 904–7 953 | unchanged |

Nothing is hidden, no claim is shortened, no text is truncated. The remaining
~11 300 px is the evidence copy itself; compacting it further means deleting
evidence or setting type below a legible size, which is a founder decision
(`W12-8-ACCEPTANCE.md` 2.6) and not an engineering one.

## 5. The 694 kB chunk

`three.module` is 678.13 kB raw / **170.59 kB gzip**, appears in **no** module
preload, is imported only after mount, and is never fetched by reduced-motion
visitors. The scene uses 24 named exports from three and the build already
tree-shakes the rest, so there is no honest smaller boundary. `import * as THREE`
is read statically by three's own side-effect bookkeeping, so converting it to
named imports risks a silent rendering change for no measured gain.

`chunkSizeWarningLimit` is set to 720 so the warning still fires if anything grows
past the one chunk that legitimately exceeds 500 kB. The number is in the report,
not hidden by the setting.

## 6. A dead instrument, found and repaired

`npm run measure:production` clicked `.capability-option[data-capability=
"inventory"]`, a selector that has not existed since W11 replaced that section. It
had been throwing a 30 s timeout on every run and writing nothing, so
`artifacts/w05/performance` had been stale for four passes **while later delivery
notes cited its numbers**. Repaired in `b1a1b5e`, re-measured on this commit, and
the probe now records the selector it used so the same rot is visible next time.

This is the kind of finding that only appears when a pass re-runs its own evidence
instead of quoting it. The quoted figures in this document were all produced in
this pass.

## 7. Numbers

| Metric | Value | Note |
| --- | --- | --- |
| Homepage at 1440 | **8 536 px** | unchanged, as required |
| Homepage heights, 320→1920 | 9 649 / 9 202 / 8 972 / 8 928 / 8 981 / 7 740 / 8 536 / 8 726 | unchanged |
| LCP | 416–476 ms | lab, SwiftShader |
| CLS | ≤ 0.0283 | inside 0.1; 1920 step mechanism |
| Initial transfer, 1440 | 13 requests / 686 KB | measured |
| Initial transfer, 390 | 12 requests / 528 KB | measured |
| Overflow | 0 in **81** cells | nine routes × nine widths |
| Console errors | 0 in 81 cells, and 0 on Firefox/WebKit scroll | |
| Axe | 0 violations, 27 runs | unchanged |
| Tests | **121 passed** | 117 inherited + 4 cross-browser |

## 8. Exact-commit evidence

| | |
| --- | --- |
| Code head | **`b1a1b5e`** (last commit that changes code or measurement) |
| Docs head | `851e550` |
| CI on `4a7b1fe` | run **48550875350** — `verify` **success**; firefox **success** (42 s); webkit **success** (69 s) |
| CI on the docs head `24324ee` | run **48552711037** — all five checks **pass**: `verify` 8 m 14 s, firefox 1 m 1 s, webkit 1 m 8 s, Vercel, Vercel Preview Comments |
| CI on `b1a1b5e` | none needed and none claimed: the commit changes one measurement script and one artifact, neither of which the browser suite imports. The run above is the same build plus two documents |
| PR checks | lint / build / tests **pass**, Vercel **pass**, Vercel Preview Comments **pass**, cross-browser (firefox, webkit) **pass** |
| Preview | auth-protected, **not weakened** |

Every figure in §7 was produced on a commit at or after `1c60480`; none is carried
over from W12.7 except where this note says so explicitly.

## 9. What is still not done

Stated plainly, because the previous pass's honesty is the reason this one knew
where to look:

1. **Real Safari and iOS Safari.** WebKit in CI is the engine, not the browser.
2. **A physical device.** No iPhone, no Android, no touch input.
3. **A screen reader.** 0 axe violations is not a session with VoiceOver or NVDA.
4. **Field performance.** No traffic; INP is still a proxy.
5. **Legal.** Ten items, all waiting on counsel. Nothing changed here.
6. **Identity approval.** Five open decisions; lifting a ceiling is not one.
7. **`/reliability` at ~11 300 px on a phone.** Compressed by 1 102 px; the rest
   is a founder decision about what the register should cost a reader.
8. **Real GPU rendering.** WebGL is exercised under SwiftShader only.

## 10. Classification

**Qualified for review.** Not done, not production-approved, not launch-ready.
The blockers are legal review, a real device and a real browser build, an identity
decision, and a decision about the evidence register's length on a phone. None of
them can be closed from inside this repository.
