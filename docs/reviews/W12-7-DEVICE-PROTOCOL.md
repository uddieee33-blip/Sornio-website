# Physical-device and cross-browser protocol — W12.7

No physical device was available for this pass. No real GPU was available. No
Firefox or WebKit build could be installed. This document is the honest
substitute the brief asks for: an exact-commit preview plus a checklist precise
enough that a person with the hardware can produce the evidence this pass could
not.

**Nothing in this document has been executed.** It is a protocol, not a result.

---

## 1. The build to test

| | |
| --- | --- |
| Branch | `arena/5dc5cac9-sornio-website` |
| Commit | **`86a34a03540cd1dcb4107b2fa60f422e55c8722f`** — the last commit that changes application code. The branch head is one commit later and changes only review documents, so the build is identical |
| PR | #9 (draft, open) |
| Preview | the Vercel preview for that commit — **auth-protected; sign in with the founder's Vercel account.** Do not disable protection to test it |
| Local alternative | `npm ci && npm run build && npm run preview -- --port 4173`, then open `http://<your-machine>:4173` |

Record the commit you actually tested. If it is not `86a34a0` (or a later head
differing only in `docs/` and `artifacts/`), the results are for a different
build.

## 2. Devices that would close the largest gaps

In priority order, by what each one would disprove:

| Priority | Device / engine | What it uniquely tests |
| --- | --- | --- |
| 1 | **A real Windows 10/11 laptop, Chrome** | The primary audience. Confirms the captures' frame, the price columns and the sculpture on a real GPU |
| 2 | **iPhone, Safari (iOS 17+)** | `overflow: clip` fallback, `text-wrap: balance`, `aspect-ratio` + `object-fit` on plates, WebGL context loss, `100svh` hero height |
| 3 | **A mid-range Android phone, Chrome** | The real cost of the 8 972 px mobile homepage on a slow CPU, and the ledger/plate behaviours at 360–412 CSS px |
| 4 | **Firefox desktop** | `overflow: clip`, `:has()`, font metric fallbacks |
| 5 | **A 1280×720 laptop** | The one width between 1024 and 1440 that is not in the capture matrix |
| 6 | **A shop counter PC with a receipt printer** | Only relevant to the product, not the site — out of scope here |

## 3. The 12 checks, per engine

Run each at **390 px** (or a real phone) and **1440 px**. Tick pass or fail; a
fail needs a one-line description and, if possible, a screenshot.

| # | Check | How | Expected | Result |
| --- | --- | --- | --- | --- |
| 1 | No horizontal scroll | Scroll to the bottom, look for a sideways scrollbar, or run `document.documentElement.scrollWidth - document.documentElement.clientWidth` in the console | `0` on all nine routes | |
| 2 | Hero headline wraps in two lines | Open `/`. "Powering / possibilities." | Two lines, italic second line, no clipped descenders | |
| 3 | Decorative watermark does not widen the page | Same page, scroll right | Nothing beyond the viewport. **This is the `overflow: clip` check** | |
| 4 | Product plate is contained, not cropped | `/` → "Closer to the work itself." Scroll to the capture. `/product` → each plate | Whole interface visible inside its frame; caption readable | |
| 5 | Sculpture mounts | `/`, scroll to "Many moving parts." | A dark folded-plane object rotates slowly; no black box, no console error | |
| 6 | Reduced motion is complete | Enable OS reduced-motion, reload `/` | No 3D object (a still poster instead), every section readable, nothing hidden | |
| 7 | Drawer opens and closes | Phone width, tap the hamburger, then Escape or the close control | Full-height opaque panel; focus returns to the toggle | |
| 8 | Transaction steps switch | Phone: tap the step pills 1→6. Desktop: click the step cards | The panel content changes; the card list does not jump by more than a few px | |
| 9 | Evidence ledger is not abbreviated | `/reliability`, phone | Tier names read in full ("Windows CI verified", "Pending bench QA") | |
| 10 | Focus ring is visible | Tab from the top of `/` | A visible focus outline on the skip link, the logo, each nav item and the primary button | |
| 11 | Legal register collapses cleanly | `/privacy` at phone width | Numbered index and tag above each heading, one column, no overlap | |
| 12 | Back to top | Footer, "Back to top" | Returns to the top without a jump-cut through mid-page content | |

## 4. Recording results

Copy this table into the PR or into `artifacts/w12-7/device/` (create the folder)
with a photo or screenshot per failure:

```
Engine/device:            e.g. iPhone 14, iOS 18.2, Safari
Commit tested:            e.g. 86a34a0
Viewport(s):              390 / 1440
1 horizontal scroll:      pass/fail
2 hero wrap:              pass/fail
3 watermark width:        pass/fail
4 plate containment:      pass/fail
5 sculpture mounts:       pass/fail
6 reduced motion:         pass/fail
7 drawer:                 pass/fail
8 transaction steps:      pass/fail
9 ledger labels:          pass/fail
10 focus ring:            pass/fail
11 legal register:        pass/fail
12 back to top:           pass/fail
Notes:
```

## 5. What is claimed until this is done

- **One engine**: Chromium with a software rasteriser. Everything in
  `W12-7-DELIVERY.md` is that engine.
- **No device**: every "phone" figure is a 390 px viewport in a desktop browser,
  not a phone.
- **No field data**: LCP and CLS are lab observations. INP is a proxy with a
  handful of samples.

The site is **qualified for review**, not qualified for release. The difference
between those two sentences is this checklist.
