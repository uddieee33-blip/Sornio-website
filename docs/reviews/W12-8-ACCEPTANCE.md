# Founder acceptance checklist — W12.8

Supersedes `W12-7-ACCEPTANCE.md`. This is the list of decisions only the founder
can make. Nothing below has been decided by the agent, and nothing on the site
claims it has.

Two columns are used deliberately:

- **Site state** — what the website currently says or does.
- **Needs** — what must happen for that line to be resolved.

**What W12.8 changed on this list: two lines closed, one narrowed, one new, and
one added by the work itself.** They are marked. Everything else is carried
unchanged, because a pass that only fixes things should not quietly re-scope the
decisions.

---

## 1. Identity (provisional)

| # | Decision | Site state | Needs |
| --- | --- | --- | --- |
| 1.1 | Accept, revise or reject the folded-plane S symbol | Used site-wide, labelled provisional in the footer and on `/about` | A yes/no. If revise, a direction |
| 1.2 | ~~Accept the wordmark as a small-size-only master~~ → **Decide the wordmark's direction now that it has no display-size ceiling** | Used at 19 px in header and footer. The `r` spur, `n` notch and `s` terminal steps are **fixed**; the mark reads at 1180 px. Still single-tone. | The same yes/no as 1.1 — the "display cut" question it used to ask is answered by `W12-8-IDENTITY.md` §3 |
| 1.3 | Second tone in the folds at large applications | Single tone everywhere | An open question since W12.3; still open |
| 1.4 | Trademark clearance | Not performed | Independent search; not performed here and not performable here |
| 1.5 | Approval to remove the "temporary brand mark" sentence | Present in the footer and on `/about` | Approval + the commit that removes both |

## 2. Copy and claims

| # | Decision | Site state | Needs |
| --- | --- | --- | --- |
| 2.1 | "Powering possibilities." as the standing line | Hero headline and finale on `/`; carried through W11 and W12 unchanged | Confirmation that this is the standing brand line |
| 2.2 | The pre-release line | "In development · Windows first · No public installer yet" | Keep until an installer exists |
| 2.3 | Release status vocabulary (`R27`, "0 public downloads") | Sourced from `public/releases.json` | Confirmation the naming matches the product's own |
| 2.4 | Engineering timeline entries on `/whats-new` | 3 merged, 3 in review, with commit hashes | Confirmation the hashes and split are current |
| 2.5 | Support contact details | "Awaiting founder publication"; nothing invented | An address and hours, or an explicit "not yet" |
| 2.6 | **NEW — the `/reliability` register on phones** | Compressed from 12 408 to 11 306 px at 390 px with nothing hidden. The remaining length is the evidence copy itself. | A decision: accept ~11 300 px as the cost of presenting fifteen claims in full, or brief a change to what is presented (fewer claims, shorter summaries, or disclosure). `W12-8-PERFORMANCE.md` sets out why there is no fourth option that keeps the evidence |

## 3. Legal

| # | Decision | Site state | Needs |
| --- | --- | --- | --- |
| 3.1 | Privacy Policy | **None published.** `/privacy` says so explicitly | Counsel-reviewed policy |
| 3.2 | Terms of Use | **None published.** `/terms` says so explicitly | Counsel-reviewed terms |
| 3.3 | Legal entity name + registered address | Absent, listed as required | Founder + counsel |
| 3.4 | Grievance officer / DPO contact | Absent, listed as required | Founder + counsel |
| 3.5 | DPDP Act (India) review | Named as required, not claimed as done | Counsel |
| 3.6 | Desktop licence agreement | Absent, listed as required | Counsel |
| 3.7 | Any change to the preview form's endpoint | Form sends nothing | **If an endpoint is added, `/privacy` becomes false the same day.** See `W12-7-LEGAL.md` §5 |

## 4. Qualification

| # | Decision | Site state | Needs |
| --- | --- | --- | --- |
| 4.1 | ~~Cross-browser sign-off~~ → **Cross-browser sign-off, beyond the CI job** | **Firefox and WebKit now run in CI**: all nine routes load and paint, no overflow at 390/1440, no console errors during a full scroll, reduced motion honoured, identity renders. Run `48550875350`, head `4a7b1fe`, both green. | A human pass in **real Safari** and **iOS Safari**, which are different builds from Playwright's WebKit, and on a phone. `W12-7-DEVICE-PROTOCOL.md` is still the script |
| 4.2 | Real-device sign-off | No device tested | The same protocol on an iPhone and a mid-range Android |
| 4.3 | Field performance | Lab only; INP is a proxy | Real traffic, or an accepted "lab only" statement |
| 4.4 | Accessibility sign-off | 27 axe runs, 0 violations; no AT session | A screen-reader pass (NVDA or VoiceOver) |
| 4.5 | Accept the 8 536 px homepage | Unchanged at 1440 in this pass | Agreement that the length is intended |
| 4.6 | ~~Accept the 13 834 px `/reliability` on phones~~ → folded into **2.6** | — | — |

## 5. Repository

| # | Decision | Site state | Needs |
| --- | --- | --- | --- |
| 5.1 | `artifacts/w03`–`w11` (~104 MB) | In the tree, cited by review docs | Move to release assets, or keep |
| 5.2 | Concept routes `/w12/a\|b\|c`, W09 set | Routable, each with its own CSS chunk | Keep as archive, or retire |
| 5.3 | `src/w10/ProductShowcase.jsx` | On disk, off every route | Delete, or keep |
| 5.4 | ~~Build chunk-size warning~~ → **Chunk-size warning silenced, honestly** | `three.module` was already lazy (170.59 kB gzip, in no module preload) and uses 24 of three's exports, so there is no honest split. `chunkSizeWarningLimit` is 720 so the warning still fires if anything grows past it. | Nothing, unless you would rather ship the warning and the explanation. No founder action needed |
| 5.5 | Merge this branch | **Not merged. Draft PR #9, open.** Head `851e550`, all three CI jobs green on `4a7b1fe` | Review, then merge |
| 5.6 | **NEW — should the cross-browser job be required?** | It runs and blocks nothing; `verify` is the gate | Decide whether a Firefox/WebKit regression may hold a merge |

## 6. What is already verified, so it does not need a decision

- **121 browser tests pass**: the 117 inherited contracts plus 4 cross-browser
  ones.
- **Firefox and WebKit pass** the cross-browser contracts at the same commit.
- 0 horizontal overflow in **81 render cells** (nine routes × nine widths).
- 0 console errors in the same 81 cells, and 0 during a full scripted scroll on
  all three engines.
- 0 axe violations of any impact across 27 runs.
- LCP 408–476 ms, CLS ≤ 0.0283, inside the brief's budget, on a software
  rasteriser.
- Reduced motion yields 0 canvases and full content.
- Identity and poster rasters are hash-guarded and cannot go stale silently.
- The wordmark has no display-size defects and is reproducible by a script.
- Legal clause text is pinned by test, including a negative assertion that no
  invented data practice appears.

## 7. Classification

**Qualified for review.**

Not "done", not "production-approved", not "launch-ready". What stands between
this and release is §3 (legal — ten items, all counsel), §4.1–4.2 (real Safari,
iOS Safari and a physical device), §1.1–1.2 (an identity decision) and §2.6 (what
the evidence register should cost a phone reader). None of them can be closed
from inside this repository by an agent.
