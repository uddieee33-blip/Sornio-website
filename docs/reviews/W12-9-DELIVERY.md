# W12.9 — Final acceptance and release-candidate freeze

**Status: release candidate. Frozen for founder review. Not merged. Not deployed
to production. No domain change. The Vercel preview remains auth-protected.**

**Final creative pass applied on top:** the W12.9 refinement pass (hero
sculptural composition, fold completeness, WebGL-blocked editorial stage, capture
tooling repair) is recorded in `W12-9-FINAL-REPORT.md`, with pixel-verified
before/after sets in `artifacts/w12-9-before/` and `artifacts/w12-9-after/`.
Where this document's numbers disagree with that report, the report is newer.

Branch `arena/5dc5cac9-sornio-website`, on draft PR #9, continuing from the verified
W12.8 head `a05a453`; the final pass runs on session branch `arena/33896a5f-sornio-website`.

This is the **one** consolidated document for the pass. It replaces the
per-workstream spread of W12.7 and W12.8; those documents remain as the record of
how each earlier finding was made.

```
Completed engineering work ............ §1
Numbers and qualification ............. §2
The founder review package ............ §3
Remaining founder decisions ........... §4
External launch blockers .............. §5
Merge and rollback procedure .......... §6
What was deliberately not done ........ §7
```

---

## 1. Completed engineering work

### 1.1 Mobile reliability experience

The evidence register on `/reliability` presented fifteen claims as fifteen
identical prose blocks: heading, tier, summary, boundary, file list, run list. That
is five blocks of equal weight, and only two of them decide anything.

| What stays visible | What collapses |
| --- | --- |
| Claim, verification tier, summary, the material limitation in full | The file-and-run trail |

- Native `<details>` labelled **Sources & evidence runs** — keyboard operable,
  announced as a disclosure by the platform, works without JavaScript.
- **Nothing removed, nothing shortened.** Closed `<details>` content is still in
  the DOM and in the accessibility tree; a test asserts all 15 sources and all 15
  evidence lines are present before anything is opened.
- Nothing that decides whether a claim can be trusted is behind a control.

Measured, all nine widths:

| Width | W12.8 | W12.9 | Δ |
| --- | --- | --- | --- |
| 320 | 13 130 | 11 950 | −1 180 |
| 375 | 11 576 | 10 814 | −762 |
| 390 | 11 306 | 10 544 | −762 |
| 430 | 10 595 | 9 923 | −672 |
| 768 | 7 381 | 7 176 | −205 |
| 820 | 8 259 | 7 967 | −292 |
| 1024 | 7 904 | 7 766 | −138 |
| 1440 | 7 908 | 7 828 | −80 |
| 1920 | 7 953 | 7 872 | −81 |

The homepage is untouched at **8 536 px** at 1440.

### 1.2 Brand identity

**The geometry is preserved.** No speculative redesign; the W12.8 wordmark and
symbol are the ones shipped.

**`/identity` is the consolidated board.** One page, drawn from
`src/w12/identity.js` so nothing on it is a re-exported copy:

- symbol on graphite, on ivory, and in the champagne the header uses;
- both optical cuts at 16 px, plus 32 px and 64 px;
- the wordmark at display size and at 18 / 20 / 24 / 28 / 32 / 48 / 64 px;
- horizontal lockup on all three grounds, vertical lockup on two, and the lockup
  at the 19 px the header actually sets;
- the raster applications: app tile, iOS home screen, both favicons, and a browser
  tab at the size it is seen.

It is labelled **Provisional. Not founder-approved.** on the page itself.

**It found a defect on the first render.** `lockup-vertical.svg` had been shipping
since W12.3 drawing *only the wordmark*: the generator placed the symbol at
y = −79.74 inside a frame whose top edge is −49.65, so the symbol was entirely
above the artwork. The generator passed `sy1` (the symbol's bottom bound) where it
needed `sy0` (its top). Nothing had ever rendered the file and no test read it.
Fixed at the source, the spacing corrected (the old gap was measured
bottom-edge-to-ascender and read as crowding once the symbol was actually drawn
there), and guarded by a test that asserts every mark on the board paints inside
its own frame.

### 1.3 Content accuracy

Every claim on `/reliability` was re-derived from the application repository
through the GitHub API. **One was wrong:**

> `replication.rs` cited *"PostgreSQL 16.2 RLS upgrade path passed in PR #217 &
> run 47664376179"*. Run 47664376179 belongs to **PR #220**, an unmerged draft at
> 67597096, and its workflow is Replication PostgreSQL — not the Windows CI that
> PR #217 merged. The site credited a merged change with an unmerged candidate's
> run.

That is the exact tier inflation the page exists to prevent, sitting in the page's
own copy. Corrected to name PR #220 as an unmerged branch candidate.

Everything else checks out: main is still `6f655490` (PR #217, merged 2026-12-05),
PR #215 is merged, #219 and #220 are drafts, the three Windows runs the site cites
all concluded success on the SHAs it names, and the R26 note's reported failure
matches the actual failed run.

**`npm run claims:verify`** now re-derives all of it — 5 commits, 3 pull requests,
8 CI runs, plus release honesty — and exits non-zero on drift. It runs as its own
CI step because it needs the network and the browser suite must run offline. It
reads the API through `gh`, because Node's `fetch` cannot get past this sandbox's
TLS interception.

The site publishes **no release**: `releases.json` is `pre-release` with every
`downloadUrl` null, and no page advertises a download. Nothing unreleased is
presented as commercially available.

**Tagline separation.** "Powering possibilities." is set as the homepage's
editorial headline and its finale. It is not repeated as a brand sign-off, is not
in the metadata, and is not used as a standing line elsewhere. This is recorded in
§4 as decision 4.1 rather than resolved by the agent.

### 1.4 Repository hygiene

- **Removed `src/w10/ProductShowcase.jsx`** — 353 lines with no importer. Its only
  consumer was `HomePage.jsx`, deleted in W12.6; it had been carried as an open
  decision for three passes while still importing gsap and the media manifest.
- **Preserved deliberately:** `/w09`, `/w12/b`, `/w12/c`, the W11 studies and
  `artifacts/w03`–`w11`. These are historical creative studies, not dead code.
- **Synchronised:** the identity README's two "current" sections were dated
  (W12.6) and (W12.7) and read as live; they now describe the current state and
  point at `/identity`. `vercel.json` gained the `/identity` rewrite it needed.
- **Merge and rollback procedure:** §6, written to be executed, not admired.

### 1.5 Release security

| Check | Result |
| --- | --- |
| `npm audit` (runtime + dev) | **0 vulnerabilities**, all severities |
| Secrets in `src/`, `scripts/`, `public/`, config | **none found** (API keys, tokens, bearer strings, AWS/GitHub patterns) |
| `.env` files in the tree | **none** |
| Outbound requests from the app | **one**, same-origin `fetch('/releases.json')` |
| Preview protection | **on, unchanged** — not weakened for review convenience |
| Form handling | no `action`, submit intercepted, nothing transmitted — matches the `/privacy` text |
| Security headers | **were absent entirely**; now added (§1.5.1) |

**1.5.1 Headers added to `vercel.json`** — at the platform, with no new
infrastructure:

`X-Content-Type-Options: nosniff` · `Referrer-Policy: strict-origin-when-cross-origin` ·
`X-Frame-Options: SAMEORIGIN` · `Permissions-Policy` (camera, microphone,
geolocation, payment, usb off) · `Cross-Origin-Opener-Policy: same-origin` ·
`Strict-Transport-Security: max-age=63072000; includeSubDomains; preload` ·
`Cache-Control: public, max-age=31536000, immutable` on `/assets/*`.

**No CSP is added, deliberately.** Vite's output inlines a preload polyfill and the
sculpture stage sets inline styles, so a CSP worth having needs a nonce or hash
pipeline. A CSP that a reviewer believes is protecting the page and is not would be
worse than none. See §7.

---

## 2. Numbers and qualification

| Metric | Value |
| --- | --- |
| Tests | **128 passing** — 121 inherited, 7 added (3 disclosure, 4 identity board); none weakened, skipped or relaxed |
| Engines | **Chromium, Firefox, WebKit** — cross-browser jobs green in CI |
| Overflow | **0** across 30 review captures (10 routes × 3 device classes) |
| Console errors | **0** in the same 30 captures |
| axe | **0 violations** on `/reliability` at 390/768/1440 after the disclosure change; 0 across the existing 27-run sweep |
| Homepage at 1440 | **5 954 px** after the final pass (8 536 px at the freeze; every chapter retained — see `W12-9-FINAL-REPORT.md` §3) |
| `/reliability` at 390 | **10 544 px** (from 13 834 at the start of W12.8) |
| LCP / CLS | 456–516 ms / ≤ 0.0221, lab, software rendering (re-measured on the final build) |
| Initial transfer | 15 requests / ≈706 KB at 1440; ≈720 KB at 390 |
| `three.module` | 170.59 kB gzip, lazy, in no module preload |
| Product claims | 22 references verified against the application repository |

### 2.1 The frozen commit

**The candidate is the head of PR #9.** The exact SHA is whichever one PR #9's
checks list as green at the moment of reading — deliberately not typed into this
file, because every correction to a document is a new commit, and a document that
names its own parent SHA is wrong the instant it is saved. Writing the rule down is
the only version of this sentence that stays true.

The rule the pass was held to: **a green on an earlier SHA is history, not
qualification.** The candidate is qualified only if all five checks pass on its own
head. Verified that way twice on this pass, most recently:

| Check | Result |
| --- | --- |
| Cross-browser checks (firefox) | **pass**, 57 s |
| Cross-browser checks (webkit) | **pass**, 1 m 5 s |
| Lint, build, browser and accessibility checks | **pass**, 6 m 2 s |
| Vercel preview deployment | **pass** |
| Vercel preview comments | **pass** |

`npm run test:browser` on the same tree: **128 passed** in 8 m 42 s (Chromium).

Two things were corrected to reach this state, and both are recorded rather than
quietly fixed: the test count in this document was understated (125 — it is 128),
and the Firefox job failed once at 34 s because the browser download failed before
any test ran. That download is now retried, because a red X meaning "the CDN
hiccuped" teaches the reader to re-run until green rather than to read.

Reproduce:

```sh
npm run build && npm run preview -- --port 4173 &
npm run test:browser          # 128 tests, Chromium
npm run claims:verify         # needs gh auth; re-derives every citation
npm run measure:height        # eight widths, heights + LCP/CLS
npm run identity:check        # rasters still match the masters
npm run poster:check          # sculpture posters still match the model
node scripts/capture-w12-9.mjs   # the 30 captures + walkthrough
```

`W12-8-PERFORMANCE.md` and `W12-8-AUDIT.md` still stand for the detailed tables;
the figures above were re-run in this pass where they changed.

---

## 3. The founder review package

Everything in this section is one link or one file away.

### 3.1 Preview

The authenticated Vercel preview for this branch is the review surface. Protection
is **on** — it was not weakened to make review easier. Local equivalent:

```sh
npm run build && npm run preview -- --port 4173
```

### 3.2 The identity board

`/identity` — on the preview, or locally at `http://127.0.0.1:4173/identity`.

### 3.3 Captures

`artifacts/w12-9/` — 30 full-page captures, 10 routes × 3 device classes (the
frozen freeze record; its Reliability cells are blank below the header — a
capture-tooling defect since repaired). **The review surface is
`artifacts/w12-9-before/` (the same state, re-captured) and
`artifacts/w12-9-after/` (the final build) — every cell pixel-verified.**

| Device | Viewport |
| --- | --- |
| Desktop | 1440 × 900 |
| Tablet | 820 × 1180 |
| Phone | 390 × 844 @2× |

Routes: home, product, reliability, about, support, what's-new, downloads, privacy,
terms, identity. `report.json` records height, overflow and console state per cell.

### 3.4 Walkthrough

A cinematic walkthrough of the homepage: **24 frames** at fixed scroll fractions in
`artifacts/w12-9/walkthrough-01…24.jpg`, plus a single scroll-strip
`walkthrough-strip.jpg` that reads as one image.

It is a frame sequence, not video: this environment has no ffmpeg and adding a
video encoder at freeze is not a trade worth making. The strip shows the sculpture
act, the transition, the transaction stage, the finale — which is what a founder
needs to judge the narrative.

### 3.5 What to look at, in order

1. **`/identity`** — is this the mark? (§4.2)
2. **Homepage at 1440**, then the walkthrough strip — does the narrative hold?
3. **`/reliability` on a phone** — is the disclosure the right cut?
4. **`/privacy` and `/terms`** — the legal copy is awaiting counsel (§5.1).

### 3.6 Physical-device acceptance checklist

Not performed. The executable script is `W12-7-DEVICE-PROTOCOL.md`; nothing in
W12.9 changes it. Run per engine and device, 12 checks at 390 and 1440:

| # | Check | iPhone (Safari) | Android (Chrome) | Desktop Safari | Desktop Firefox |
| --- | --- | --- | --- | --- | --- |
| 1 | No horizontal scroll on any route | ☐ | ☐ | ☐ | ☐ |
| 2 | Hero headline wraps without collision | ☐ | ☐ | ☐ | ☐ |
| 3 | Product plates contained, not cropped | ☐ | ☐ | ☐ | ☐ |
| 4 | Sculpture mounts, or poster falls back cleanly | ☐ | ☐ | ☐ | ☐ |
| 5 | Reduced motion: no canvas, all content | ☐ | ☐ | ☐ | ☐ |
| 6 | Drawer opens, traps focus, closes on Escape | ☐ | ☐ | ☐ | ☐ |
| 7 | Transaction steps switch on tap | ☐ | ☐ | ☐ | ☐ |
| 8 | Evidence ledger labels never truncate | ☐ | ☐ | ☐ | ☐ |
| 9 | Evidence appendix opens by tap, not just click | ☐ | ☐ | ☐ | ☐ |
| 10 | Focus ring visible on every interactive element | ☐ | ☐ | ☐ | ☐ |
| 11 | Legal register collapses correctly | ☐ | ☐ | ☐ | ☐ |
| 12 | Back-to-top and skip link work | ☐ | ☐ | ☐ | ☐ |

### 3.7 Outstanding legal requirements

Ten items, all waiting on counsel. Unchanged from `W12-7-LEGAL.md`; nothing was
invented and nothing was removed:

1. Privacy Policy text 2. Terms of Use text 3. Legal entity name and registered
address 4. Grievance officer / DPO contact 5. DPDP Act (India) review 6. Desktop
licence agreement 7. Retention periods 8. Sub-processor list 9. Jurisdiction and
governing law 10. Any change to the preview form's endpoint — if a real endpoint is
added, `/privacy` becomes false the same day.

Both routes currently state that no policy has been published, which is true.

---

## 4. Remaining founder decisions

Only these. Each is a decision, not a task an agent can close.

| # | Decision | Current state |
| --- | --- | --- |
| 4.1 | ~~Is "Powering possibilities." the standing brand line?~~ | **Resolved this pass: no public tagline.** Both "Powering possibilities." and "Small business, big numbers." are retired; the headline slot carries the brand statement "The details of a business are never small."; the tagline slot is empty by design (see `W12-9-FINAL-REPORT.md` §7) |
| 4.2 | Accept, revise or reject the folded-plane S and the constructed wordmark | Shipped site-wide; labelled provisional; defects fixed; no display-size ceiling |
| 4.3 | Second tone in the folds at large applications | Single tone everywhere |
| 4.4 | Approve removing the "temporary brand mark" sentence | Present in the footer and on `/about` |
| 4.5 | `/reliability` still ~10 500 px on a phone — accept, or change what is presented | Compressed twice with nothing hidden; the rest is the evidence copy |
| 4.6 | Does a failed Firefox/WebKit check block a merge? | Runs and reports; `verify` is the gate |
| 4.7 | Keep or retire `/w09`, `/w12/b`, `/w12/c`, the W11 studies, `artifacts/w03`–`w11` | Preserved; the archive routes still carry historical taglines verbatim as exhibits — **founder question: scrub the archives too?** (`W12-9-FINAL-REPORT.md` §11.1) |
| 4.8 | Support contact details | "Awaiting founder publication"; nothing invented |
| 4.9 | Merge this branch | Draft PR #9, open |

---

## 5. External launch blockers

Not engineering. None can be closed from inside this repository.

| # | Blocker | Why it cannot be closed here |
| --- | --- | --- |
| 5.1 | **Legal review** — ten items (§3.7) | Requires counsel |
| 5.2 | **Trademark clearance** | Requires an independent search |
| 5.3 | **Physical-device acceptance** | Requires a phone and a desktop, not a headless container |
| 5.4 | **Assistive-technology session** | 0 axe violations is not a VoiceOver or NVDA session |
| 5.5 | **Field performance** | No analytics, no traffic; INP remains a lab proxy |
| 5.6 | **Real Safari / iOS Safari** | CI runs the WebKit engine, not Apple's browser build |
| 5.7 | **Founder sign-off** (§4) | Only the founder can grant it |

---

## 6. Merge and rollback procedure

Written to be executed. Do not run without founder authorization.

### 6.1 Before merging

```sh
git fetch origin
git checkout arena/5dc5cac9-sornio-website
git log --oneline -1                     # record the exact SHA in the merge commit
gh pr checks 9                           # all five must pass on this SHA
npm ci && npm run build && npm run lint  # reproduce locally
npm run test:browser                     # 128 must pass
npm run claims:verify                     # citations still true today
npm run identity:check && npm run poster:check
```

Note the current `main` SHA — it is the rollback target:

```sh
git rev-parse origin/main
```

### 6.2 Merge

The PR is a draft. Mark it ready only after §4.9 is answered:

```sh
gh pr ready 9
gh pr merge 9 --merge            # merge commit, not squash: the W12 history is the record
```

Then confirm the post-merge state:

```sh
git checkout main && git pull
git log --oneline -3
npm ci && npm run build && npm run test:browser
```

### 6.3 Rollback — Vercel (fastest, no history rewrite)

Vercel keeps every deployment. If the merge ships a regression, promote the
previous production deployment from the dashboard, or:

```sh
gh api repos/uddieee33-blip/Sornio-website/deployments --jq '.[0:5][] | "\(.id) \(.sha[0:7]) \(.created_at)"'
```

Instant, no rebuild, no git change. This is the first response to any production
regression.

### 6.4 Rollback — git

If the merge commit itself must go:

```sh
git checkout main && git pull
git revert -m 1 <merge-sha>      # -m 1 keeps the mainline side
git push origin main
```

Reverting rather than force-pushing keeps the audit trail. If the revert is itself
wrong, revert the revert.

### 6.5 Rollback — full branch removal (destructive, last resort)

Only with explicit authorization. The brief forbids deleting branches or closing
historical PRs without it, and this does not become permitted by being written
down here:

```sh
# Requires founder authorization. Not run by the agent.
git push origin --delete arena/5dc5cac9-sornio-website
gh pr close 9
```

### 6.6 What is safe to roll back independently

| Change | Safe alone? | Note |
| --- | --- | --- |
| Response headers (`vercel.json`) | Yes | Config only; no code depends on it |
| Evidence disclosure | Yes | Pure presentation; content unchanged |
| `/identity` route | Yes | Not linked from navigation |
| Vertical lockup fix | Yes | Generated asset; rerun `npm run identity` after revert |
| `ProductShowcase` removal | Yes | Was unreferenced |
| Claims correction | **No** | Reverting restores a false attribution |

---

## 7. What was deliberately not done

- **No CSP.** §1.5.1. A nonce/hash pipeline is real infrastructure; a
  half-configured policy is worse than none. Listed as the follow-up this pass
  would do next.
- **No further logo design.** The brief forbade speculative redesign, and §1.2
  found a real defect without touching the geometry.
- **No video file.** Frame sequence plus strip; no ffmpeg in this environment.
- **No legal text.** Inventing a policy would be the single worst thing this pass
  could do.
- **No merge, no deploy, no branch deletion, no PR closure.** All require founder
  authorization.

---

## 8. Classification

**Release candidate, frozen for founder review.**

Not merged. Not deployed. Not approved. What stands between this and release is
§5 — legal review, trademark clearance, a physical device, an assistive-technology
session, field performance, real Safari — and §4, which is the founder's alone.
None of it can be closed from inside this repository by an agent, and none of it
has been faked.
