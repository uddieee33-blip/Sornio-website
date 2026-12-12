# W13 — Executable physical-device review checklist

**No physical device was used in this pass.** Everything the W13 candidate
claims was verified in software-rendered browsers (see `W13-REPORT.md`). This
checklist exists so a human with the three devices below can turn
"technically qualified" into "installed-acceptance" evidence. Each item says
what to do, what to record, and what would count as a failure.

Devices: **iPhone 15 Pro** (393 × 852 pt, iOS Safari), **iPad Air** (820 × 1180
pt, iPadOS Safari), **Windows PC** (Edge + Chrome, 1920 × 1080 and one smaller
window). Record: device, OS version, browser version, date, screenshot per item.

## 0. Setup

1. Open the authenticated Vercel preview URL for the candidate commit.
2. Disable any content blockers; use a fresh profile.
3. For motion items (2.x), test once with system motion ON and once with
   Settings → Accessibility → Reduce Motion ON.

## 1. Load and layout

| # | Do | Record | Fail if |
| --- | --- | --- | --- |
| 1.1 | Load `/` cold | LCP feel (subjective), screenshot of first paint | Text reflows after paint (CLS visible), or the hero is cut mid-word at the fold |
| 1.2 | Rotate to landscape and back | screenshots | Horizontal scroll appears at any point |
| 1.3 | Scroll the full homepage | screenshots at 0 / 25 / 50 / 75 / 100 % | Any section renders blank, overlaps or double-scrolls |
| 1.4 | Repeat 1.1–1.3 on `/product`, `/reliability`, `/downloads`, `/support`, `/privacy`, `/terms` | one screenshot per route | Any route misflows or a console error appears (check the console once per route) |

## 2. The sculpture (Three.js)

| # | Do | Record | Fail if |
| --- | --- | --- | --- |
| 2.1 | Watch the hero sculpture while scrolling slowly | video (30 s) | Stutter that reads as jank at normal scroll speed, or the camera pops between poses |
| 2.2 | Enable Reduce Motion, reload | screenshot | A 3D canvas renders animated content (the poster stage must appear instead) |
| 2.3 | Scroll away to `/product` and back | — | Frame rate drops permanently after returning (suspension/resume broken) |
| 2.4 | iOS Safari: background the tab 30 s, return | — | Black canvas or WebGL console error (context-loss recovery) |
| 2.5 | Windows Edge: repeat 2.1 | video | Same as 2.1 |

## 3. Identity review (this pass's core deliverable)

| # | Do | Record | Fail if |
| --- | --- | --- | --- |
| 3.1 | Open `/brand/w13-identity/review.html` on each device | screenshot of sections 1, 3, 4 | Any SVG fails to render |
| 3.2 | Judge the favicon row at arm's length (section 3) | which directions survive 16 px | Any direction you would still choose looks mushy at 16 px |
| 3.3 | Judge the nav row (section 4) | your ranking | — |
| 3.4 | Compare against the live site header's current mark | decision note | — |

## 4. Identity assets on the live site

| # | Do | Record | Fail if |
| --- | --- | --- | --- |
| 4.1 | Check the favicon in the browser tab at 100 % zoom | screenshot | Favicon is blurry beyond its raster (16/32 px assets exist for this) |
| 4.2 | Open `/identity` | screenshot | Any specimen tile renders blank |

## 5. Forms and honesty surfaces

| # | Do | Record | Fail if |
| --- | --- | --- | --- |
| 5.1 | `/downloads` — submit the preview form | screenshot | Any network request is sent, or a success message claims the request was received |
| 5.2 | Read the footer disclaimer | screenshot | The temporary-mark disclosure is missing |
| 5.3 | Tap every CTA on `/` | which page each opens | Any CTA opens a download, a payment or an external service |

## 6. Accessibility spot-checks (human, not axe)

| # | Do | Record | Fail if |
| --- | --- | --- | --- |
| 6.1 | iPhone VoiceOver: read the homepage top to bottom | audio notes | Focus trapped, unlabelled controls, or reading order that jumps |
| 6.2 | iPad keyboard (if available): Tab through the header and one route | — | Focus invisible or unreachable items |
| 6.3 | Windows NVDA: same as 6.1 on Edge | audio notes | Same as 6.1 |
| 6.4 | 200 % text zoom on the Windows PC | screenshots | Content clipped or overlapping |

## 7. Sign-off

| Field | Value |
| --- | --- |
| Reviewer | _pending_ |
| Devices actually used | _pending_ |
| Verdict (accept / accept with notes / reject) | _pending_ |
| Notes | _pending_ |

Items 2.x and 6.x are the ones software testing cannot stand in for. Until
this sheet is signed, the candidate is **technically qualified** — not
device-accepted.
