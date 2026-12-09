# Founder acceptance checklist — W12.7

This is the list of decisions only the founder can make. Nothing below has been
decided by the agent, and nothing on the site claims it has.

Two columns of status are used deliberately:

- **Site state** — what the website currently says or does.
- **Needs** — what must happen for that line to be resolved.

---

## 1. Identity (provisional)

| # | Decision | Site state | Needs |
| --- | --- | --- | --- |
| 1.1 | Accept, revise or reject the folded-plane S symbol | Used site-wide, labelled provisional in the footer and on `/about` | A yes/no. If revise, a direction |
| 1.2 | Accept the constructed wordmark as a small-size-only master | Used at 19 px only; two known defects above 64 px, documented | A decision on a display cut (commission a redraw, or accept small-size-only permanently) |
| 1.3 | Second tone in the folds at large applications | Single tone everywhere | An open question since W12.3; still open |
| 1.4 | Trademark clearance | Not performed | Independent search; not performed here and not performable here |
| 1.5 | Approval to remove the "temporary brand mark" sentence | Sentence is present in the footer and on `/about` | Approval + the commit that removes both |

## 2. Copy and claims

| # | Decision | Site state | Needs |
| --- | --- | --- | --- |
| 2.1 | "Powering possibilities." as the standing line | Used as hero headline and as the finale on `/`; carried through W11 and W12 unchanged | Confirmation that this is the standing brand line (it is not one of the retired taglines, but only the founder can confirm that `main` expects it) |
| 2.2 | The pre-release line | "In development · Windows first · No public installer yet" on the hero | Keep until an installer exists |
| 2.3 | Release status vocabulary (`R27`, "0 public downloads") | Sourced from `public/releases.json` | Confirmation the release naming matches the product's own |
| 2.4 | Engineering timeline entries on `/whats-new` | 3 merged, 3 in review, with commit hashes | Confirmation the hashes and merged/review split are current |
| 2.5 | Support contact details | "Awaiting founder publication"; nothing invented | An address and hours, or an explicit "not yet" (current state) |

## 3. Legal

| # | Decision | Site state | Needs |
| --- | --- | --- | --- |
| 3.1 | Privacy Policy | **None published.** `/privacy` says so explicitly | Counsel-reviewed policy |
| 3.2 | Terms of Use | **None published.** `/terms` says so explicitly | Counsel-reviewed terms |
| 3.3 | Legal entity name + registered address | Absent, and listed as required | Founder + counsel |
| 3.4 | Grievance officer / DPO contact | Absent, listed as required | Founder + counsel |
| 3.5 | DPDP Act (India) review | Named as required, not claimed as done | Counsel |
| 3.6 | Desktop licence agreement | Absent, listed as required | Counsel |
| 3.7 | Any change to the preview form's endpoint | Form sends nothing | **If an endpoint is added, `/privacy` becomes false the same day.** See `W12-7-LEGAL.md` §5 |

## 4. Qualification

| # | Decision | Site state | Needs |
| --- | --- | --- | --- |
| 4.1 | Cross-browser sign-off | Chromium only, software rendering | Run `W12-7-DEVICE-PROTOCOL.md` on Firefox and Safari |
| 4.2 | Real-device sign-off | No device tested | The same protocol on an iPhone and a mid-range Android |
| 4.3 | Field performance | Lab only; INP is a proxy | Real traffic, or an accepted "lab only" statement |
| 4.4 | Accessibility sign-off | 27 axe runs, 0 violations; no AT session | A screen-reader pass (NVDA or VoiceOver) |
| 4.5 | Accept the 8 536 px homepage | Unchanged this pass by design | Agreement that the length is intended |
| 4.6 | Accept the 13 834 px `/reliability` on phones | Unchanged; argued as an evidence register | Agreement, or a brief to compress it |

## 5. Repository

| # | Decision | Site state | Needs |
| --- | --- | --- | --- |
| 5.1 | `artifacts/w03`–`w11` (~104 MB) | In the tree, cited by review docs | Move to release assets, or keep |
| 5.2 | Concept routes `/w12/a\|b\|c`, W09 set | Routable, each with its own CSS chunk | Keep as archive, or retire |
| 5.3 | `src/w10/ProductShowcase.jsx` | On disk, off every route | Delete, or keep |
| 5.4 | Build chunk-size warning | Present, inherited | Split the vendor bundle |
| 5.5 | Merge this branch | **Not merged. Draft PR #9, open.** Head `62f656f`, CI `48413421251` green | Review, then merge |

## 6. What is already verified, so it does not need a decision

These are stated so the list above is not mistaken for "nothing works":

- 117 browser tests pass, including all 109 inherited contracts.
- 0 horizontal overflow in 72 render cells (nine routes × eight widths).
- 0 console errors in the same 72 cells.
- 0 axe violations of any impact across 27 runs.
- LCP 408–916 ms, CLS ≤ 0.0242, all inside the brief's budget, on a software
  rasteriser.
- Reduced motion yields 0 canvases and full content.
- Identity and poster rasters are hash-guarded and cannot go stale silently.
- Legal clause text is pinned by test, including a negative assertion that no
  invented data practice appears.

## 7. Classification

**Qualified for review.**

Not "done", not "production-approved", and not "launch-ready". The specific
things standing between this and release are §3 (legal), §4.1–4.2 (a second
engine and a real device), and §1.1–1.2 (an identity decision). None of them can
be closed from inside this repository by an agent.
