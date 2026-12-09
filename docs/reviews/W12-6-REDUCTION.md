# W12.6 — Visual reduction of the flagship

**Status: proposal for founder review. Not approved. Not merged into `main`.
Not deployed to production.**

Branch `arena/5dc5cac9-sornio-website`, continuing the W12.5 lineage from
`7f06983` / `32d408b`. This note covers the first pass of W12.6 only: the length
and reading order of the homepage. The secondary-route pass, the identity
lockups, the performance budgets and the four refinement passes are recorded
separately in `W12-6-DELIVERY.md`.

`tests/w11.spec.js` and the flagship contracts in `tests/w12-5.spec.js` cite this
document by name. Where a test now checks a different section than it did in
W12.5, the reason is written in the test itself and repeated here.

---

## 1. What was actually wrong

The homepage at `32d408b` was **12 729 px tall at a 1440 × 900 viewport** — about
fourteen screens. Length was not the cause; redundancy was. The same argument was
made four times:

| Argument | Where it appeared |
| --- | --- |
| "The work areas connect into one picture" | a chapter of editorial copy, an abstract WebGL sculpture, a six-card "stack", and a sector carousel |
| "Here is the real interface" | a full-resolution viewer, a nine-plate tabbed showcase, and a cropped plate lower down |
| "Sales, stock and credit are one loop" | a four-step transaction stepper, a six-row workflow list, and the sector carousel again |
| "We are honest about what is verified" | a tier ledger in the hero, the capability registry itself, and a status band in the finale |

A visitor scrolled past the same claim three times before reaching the evidence.
The page was long because it was polite about repeating itself.

## 2. The reduction map

Final order, top to bottom. Each entry is a section that survived, and what it is
now the only place for.

| Order | Section | Sole job |
| --- | --- | --- |
| 1 | `.w11-hero` | The claim, the status line, the first capture |
| 2 | `.w11-connected` | One picture: the argument and the abstract sculpture, merged into a single chapter |
| 3 | `.w11-product-intro` (`#experience`) | The real interface, once, as a framed **plate** with its provenance caption |
| 4 | `FocusFrame` | What the plate is showing, in one held moment |
| 5 | `.w11-workflows` / `.w11-movements` | One day, connected: five movements, one per work area |
| 6 | `TransactionFlow` | How one sale moves through the system — active step only |
| 7 | `.w11-scope` (`#w11-scope-title`) | The honest ledger of what is built, planned and not claimed |
| 8 | `.w11-finale` | Close |

**Removed from `home` entirely:** `ProductShowcase` (the tabbed nine-plate
viewer) and the sector carousel. Neither is deleted from the codebase — `/product`
owns the full-resolution viewer, and the sector material lives in the capability
registry on `/reliability`.

**Result: 8 429 px at 1440 × 900, a 34% reduction, with no claim removed from the
page.** Every honest limitation the 12 729 px version carried is still present.

## 3. Section-by-section, with the reason

### The merged chapter (`.w11-connected`)

W12.5 had an editorial chapter and, immediately after it, a separate chapter whose
only content was the sculpture. The sculpture illustrated the sentence above it.
They are now one section: the copy on the left, the object on the right, a single
`<h2 id="w11-connected-title">`. `min-height` came down from 720 px to 640 px
because the two halves no longer need separate vertical breathing room.

The test that used to look for a sticky `.w11-editorial` now looks for the merged
chapter and for `.w11-editorial` being **absent** — a regression in the other
direction (someone reintroducing the old section) is a failure, not a pass.

### The plate (`.w11-product-intro`)

W12.5 wrapped the capture in a scrubbed `rotateX`/`scale` tween plus
`perspective: 1400px`. Rendered at 1440 that letterboxed the capture *inside its
own frame* — the interface appeared to float in a smaller window with dead space
around it, and the caption that explains the capture was 11 px and unreadable.

Now: the perspective is gone, the scrubbed transform is replaced by a one-shot
settle on the frame, the capture fills its frame, and the caption is 12 px at
every width. `tests/w11.spec.js` asserts the caption sits within 80 px of the
image it describes, so the provenance line cannot drift away from the evidence
again.

### The movements (`.w11-workflows`)

The six-card "stack" is a five-row list. Each row is one work area, in the order a
shopkeeper meets it during a day. The list is not sticky and not a carousel: it
reads as a schedule, which is what it describes.

### The transaction flow

`TransactionFlow` renders the active step only. The other steps remain in the DOM
as buttons and are keyboard reachable; nesting the step detail inside the step
button was an accessibility defect (`nested-interactive`) found by axe and fixed
in this pass.

### The scope ledger (`.w11-scope`)

The sector carousel is gone. In its place is a three-row ledger — built and
tested, planned, not claimed — with the eight work areas linked from it. The
ledger states no sector workflow is announced and nothing is a release
commitment. This is the honest replacement, not a shorter version of the old
claim.

## 4. Vertical rhythm

The page now uses one scale rather than per-section values chosen in isolation:

- Chapter opens: **132 px**
- Chapter closes: 96 / 104 / 88 px depending on what follows
- Focus chapter: 120 / 72 px

Before this pass the same page carried 190, 180, 170, 150 and 132 px opens. The
inconsistency was invisible in any single screenshot and cumulative across
fourteen screens.

## 5. What this pass did **not** do

Stated plainly, because the reduction is easy to over-claim:

- It did not measure LCP, CLS or INP. The sculpture's long task was found and
  fixed in the following pass (see `W12-6-DELIVERY.md` §4); the three Core Web
  Vitals budgets were not yet instrumented when this document was written.
- It did not touch `/reliability`, `/about`, `/whats-new`, `/support`,
  `/downloads` or `/product`. Those were reworked afterwards.
- It did not produce before/after image pairs for every section — only for the
  full-page height, which is the number above.
- The 8 429 px figure is measured on one machine, in headless Chromium, with
  software rendering. Real Safari and Firefox on macOS were not available and are
  not claimed.
- The sculpture still compiles a shader; it no longer blocks for ~1 s doing so.
  It is not free.

## 6. How to check this document

```bash
git checkout 93f9bf3          # head of the W12.6 branch at time of writing
npm ci && npm run build && npm run preview -- --port 4173
npm run measure:height http://127.0.0.1:4173/ 1440
npm run test:browser -- tests/w11.spec.js tests/w12-5.spec.js
```

The reduction itself landed in `ac75f7b`; later commits in the same branch
changed the height slightly (8 429 → 8 536) by reserving the transaction stage's
tallest step, and replaced the static sculpture. The numbers in §2 are from the
branch head, not from the reduction commit.

The tests that encode this document:

- `tests/w11.spec.js` — merged chapter, plate frame, caption proximity, absence of
  the retired sections, no marquee, scope ledger replacing the carousel.
- `tests/w12-5.spec.js` — the flagship display headings are the serif across three
  surviving display moments; the phone workspace rail on `/product`.
