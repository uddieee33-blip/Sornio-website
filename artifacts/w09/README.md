# Sornio W09 — Creative Direction Reset

**Status: stopped at the creative-direction approval gate.** Nothing here replaces the
homepage, merges to `main`, or ships to production. The current site is untouched; the
three directions live on isolated review routes.

---

## 1. Starting point

| Item | Value |
| --- | --- |
| Repository | `uddieee33-blip/Sornio-website` |
| Session branch | `arena/d174b6b9-sornio-website` |
| Branch point | `7f069836eac474123136602d20176aa7f0b71e3c` (empty initial commit) |
| Recovered candidate | PR #4, `arena/d549610d-sornio-website`, SHA `04e621a91a3454ed857cf807f444ab62f1a58384` |
| Recovery method | `git fetch origin pull/4/head`, verified `7f06983` is an **ancestor** of `04e621a`, then fast-forwarded onto the session branch. The supplied SHA matches PR #4's `headRefOid` exactly. |

`04e621a` is now the first commit of this branch's real history, so W09 continues the
single authoritative lineage rather than starting a second one. The W08 candidate is
preserved unchanged on its own branch and PR — it was **not** rewritten.

### What I actually saw in W08

Before changing anything I rendered the W08 evidence and read its source. The founder's
critique is accurate and traceable to specific decisions:

| Founder's point | What the code does |
| --- | --- |
| Muddy brown / olive / grey | `--paper:#111310`, `--graphite:#171a16`, `--quiet:#bcb9af` — a warm olive-black family |
| Excessive copper | `--accent:#c97858`, `--accent-deep:#e09a79`, `--accent-light:#e5ad8f` used for every emphasis, icon, rule and glyph |
| Oversized sans + italic serif, repeatedly | `.hero h1 em, .product-intro h2 em, .industry-intro h2 em, .clarity-intro h2 em, .confidence-intro h2 em, .platform-heading h2 em` — one device applied five times |
| Tiny low-contrast text | 9px labels, 7px stage annotations, 5px footer legal text |
| Decorative lines, labels, metadata | `.stage-coordinate`, `.stage-index`, `.hero-edition`, `S / 001`, `GRID / 04—12`, `A CLEARER OPERATIONAL PICTURE / 2026` |
| Unreadable conceptual product UI | A laptop rendered at ~390px wide containing a screen mock at 6–9px type |
| Repetitive numbered chapters | Chapter indices `01`…`08` on every section |

These were not stylistic taste calls I needed to guess at. They were the design.

---

## 2. Reference study — what I could and could not do

**Important limitation, stated plainly:** this sandbox has outbound HTTP only through a
document-fetch tool. Chromium and `curl` are both blocked from the network
(`ERR_CONNECTION_CLOSED` / `SSL_ERROR_SYSCALL`), so I **could not photograph
apple.com or softpeo.com** the way W08 planned to. What I did instead:

- Read both sites' rendered text content and asset set through the fetch tool.
- Applied principles I can defend and describe concretely, listed below.
- Did **not** invent observations about hover states, scroll choreography or mobile
  compositions on those sites, because I could not observe them.

**apple.com** (observable structure): product-per-panel cadence, one idea per viewport,
enormous type paired with a single small `Learn more / Buy` link pair, product rendered as
the hero object with the copy subordinate to it, near-white or near-black grounds with no
accent colour competing with the product photography, and zero decorative UI furniture.

**softpeo.com** (observable structure): one headline idea per section, very large type on
near-black, deliberate vertical air between sections, a single strong non-UI image as the
section anchor (the black swan), and copy split into short declarative lines rather than
paragraphs. Its palette is a mesh-gradient glow, which I deliberately did **not** copy —
that is the "decorative radial orb" pattern the brief forbids.

The transferable principles I used: **one idea per viewport**, **product-first
composition**, **large calm type with generous negative space**, **no competing accents**,
**section-to-section pacing rather than uniform stacking**.

---

## 3. Diagnosis of the W08 art direction

The engineering was never the problem. The art direction failed in one specific way: it
used *quantity of stylistic signals* as a substitute for hierarchy. Every section carried
a numeric index, a rule, a coordinate label, a kicker and an italic serif fragment. With
every element shouting in the same register, nothing led. The copper accent then had to
compete for emphasis with all of it, which is why the page read as brown and busy at once.

Three concrete rules for W09, applied to all three directions:

1. **One accent, one job.** No direction uses its accent for more than a single semantic
   purpose.
2. **A type floor of 12.5px.** Nothing smaller exists anywhere, including legal text. Body
   copy is 15–18px. (Enforced by test — see §8.)
3. **No furniture.** No chapter numbers, no coordinate stamps, no grid labels, no
   "SCROLL TO EXPLORE". If a label does not help the reader, it is removed.

---

## 4. The three directions

All three are real, rendered React routes with working navigation, not mockups or mood
boards. They share one verified product model (`src/w09/product.js`) transcribed from the
actual Sornio application, so comparing them compares **art direction, not content**.

### Concept A — Luminous Precision → `/w09/a`

Deep near-black, a cool daylight light, one teal mark.

**The idea:** the hero's visual focal point is a real bill total, `₹1,129.80`, drawn as a
ruler of 113 ticks where each tick is exactly ₹10. The light in the composition emanates
from that figure. Nothing is lit decoratively; the glow is anchored to the number that
matters. This directly answers "do not place another random metallic object alongside
marketing copy."

| | |
| --- | --- |
| Display | Schibsted Grotesk 500, −4.2% tracking |
| Text | Instrument Sans 400–500 |
| Numerals | Archivo 600, tabular |
| Labels | IBM Plex Mono 500 |
| Palette | `#07090B` ink · `#0B0E11` / `#101418` relief · `#E9EFF4` daylight · `#B7C2CC` secondary · `#3FD6C4` accent (single use: the total, the CTA, the live tick) |
| Motion | Ticks settle left-to-right over 600ms on first intersection, 8ms stagger. Reveals fade/translate 16px once. No perpetual animation. |

### Concept B — Industrial Minimalism → `/w09/b`

Light paper, graphite, hairline rules, no shadows.

**The idea:** a datasheet, not a landing page. The bill is set as a technical specimen with
a calibrated ruler, proportional measure bars, a tabular line-item grid and a margin of
notes. The "Stated limits" section turns the product's honest boundaries into a register —
which is the most credible thing a pre-release company can show.

| | |
| --- | --- |
| Display | Schibsted Grotesk 600, −4% tracking |
| Text | Instrument Sans |
| Numerals | Archivo, tabular, aligned to the column |
| Labels | IBM Plex Mono (figures, keys) |
| Palette | `#F4F4F1` paper · `#16181A` graphite · `#3F4347` secondary · `#6B7075` muted · `#1C46E0` accent (measure marks only) |
| Motion | Measure bars scale from 0 on first intersection, 900ms, 80ms stagger. Nothing else moves. |

### Concept C — Cinematic Editorial → `/w09/c`

Warm shop-light black, paper, one sign-red.

**The idea:** the counter at closing time. An editorial serif carries the human voice; tight
sans carries the interface. The proof is an **artefact** — a receipt printed on paper,
including the product's real line "GST tax-invoice compliance is not claimed." The red
appears once per section, never as decoration.

| | |
| --- | --- |
| Display | Newsreader 400 (editorial serif, 20 KB variable, normal only) |
| Text | Instrument Sans |
| Labels | IBM Plex Mono |
| Palette | `#12100E` shop · `#17140F` relief · `#F2EDE4` paper · `#C9C1B5` secondary · `#E4472B` sign red |
| Motion | Receipt settles once. Ambient wash is static. Band carries the time-of-day sequence. |

---

## 5. Recommendation

**Concept A — Luminous Precision**, with one idea borrowed from Concept C.

Why A:

1. **It satisfies the brief's literal test.** "The visual focal point should have a genuine
   relationship with Sornio, business operations or the software itself." A bill total drawn
   to scale is the business itself. B's specimen is a strong second, C's receipt a strong third.
2. **The atmosphere is earned, not painted.** The brief asks for controlled atmospheric
   lighting; in A the light comes from the number. In an alternative direction it would be a
   gradient with no reason to exist, which is the W08 failure repeated.
3. **It is the only direction whose hero still works as a first impression on a phone.** At
   390px, A's hero is headline → one action → the figure. B's hero front-loads a specimen
   table at small size; C front-loads a narrative paragraph. A answers "what is this" fastest.
4. **It scales into the full narrative.** The approved homepage needs billing, workflow,
   offline reliability, Indian retail realities and a close. A's dark, single-accent system
   can absorb a cinematic workflow demonstration and a light-toned offline section without a
   second identity. B has no darkness to build drama with; C is already at maximum warmth.
5. **Least risk of the specific failure that was rejected.** One accent, one focal point, no
   ornament. There is very little surface area for AI-slop patterns to creep back in.

**What to borrow from C:** the receipt artefact, used once in the product section as the
"real result" object. It is the most commercially convincing thing built in this pass, and
it belongs in A's cooler frame as the single warm object on the page.

**Not recommended:** B as the primary direction. It is the most distinctive and would be
admired by designers, but a light datasheet asks a shopkeeper to read a specification
before they understand the promise, and it gives the scroll no atmosphere to work with.

---

## 6. Typography and colour exploration

Typefaces were chosen against explicit criteria, not defaults. None of Inter, Geist or
Space Grotesk is used anywhere in W09.

| Role | Face | Why |
| --- | --- | --- |
| Display | **Schibsted Grotesk** (variable, 46 KB) | A contemporary grotesk with a slightly squared, confident bowl and a genuinely useful weight axis. Industrial without being a revival, and distinctive at large sizes without novelty letterforms. |
| Text | **Instrument Sans** (variable, 30 KB) | High x-height, open apertures, excellent at 15–17px on a phone. Reads as a UI face and a body face, which keeps the product sections from feeling like a marketing skin. |
| Numerals | **Archivo** (variable, 35 KB) | Tabular figures with tight, even rhythm. Numbers are Sornio's subject, so they get their own voice rather than borrowing the body face. |
| Labels | **IBM Plex Mono** (400/500) | Real engineering provenance, legible at 13px, and reads as a system annotation rather than a decorative "techy" flourish. |
| Editorial / serif | **Newsreader** (variable, 20 KB, normal only) | Used in Concept C only. A true text serif with optical sizing; italic deliberately not shipped, because the brief identifies italic-serif emphasis as a tired device. |

Colour decisions worth naming:

- **No warm dark except Concept C, where warm is the subject.** A and B are chromatically
  neutral so the accent can do one job.
- **Accents are single-purpose.** Teal = the live number and the one action. Blue = a
  measurement mark. Red = the shop's own sign, once per section.
- **Contrast is measured, not eyeballed.** Every combination in the delivered pages passes
  axe-core `color-contrast` at both 1440 and 390 (§8).

---

## 7. Authentic product presentation

The brief requires verified functionality and forbids invention. I inspected the actual
application repository rather than the W08 concept copy. `src/w09/product.js` records the
source file for every claim, and transcribes the real rules:

- **Payment methods** `Cash · UPI · Card · Bank Transfer · Credit · Other` —
  `lib/models/billing.ts`
- **Statuses** `paid · pending · partial · failed` — same file
- **Copy** "Add the customer and items, check the total, then save. Collect payment after the
  money arrives." — verbatim from `components/billing/invoice-composer.tsx`
- **Money maths** integer paise, `i128` intermediates, half-up rounding, one invoice-wide
  `tax_basis_points` — ported from `packages/local-store/src/billing.rs`; the site computes
  `₹1,129.80` with the same rule the product uses
- **Cockpit** "Business reality dashboard", "Real data only", Revenue / Gross Profit /
  Operating Profit / Cash Position — `app/(console)/dashboard/page.tsx`
- **Console lines** "Cash position is ₹96,750 and inventory value is ₹1,42,300." — verbatim
  sentence pattern from the real dashboard

### Claims I refused to make

Reading the product's own docs changed the copy materially:

| Tempting claim | Actual state | What the site says |
| --- | --- | --- |
| "Works fully offline" | `docs/windows-offline-architecture.md`: the EXE "is **not yet an offline Windows product**"; a cold launch still needs the host | "An open session keeps working on the device and retries sync when the network returns. A cold launch still needs the host." |
| "GST invoicing" | `docs/gst-invoice-requirements.md`: "Sornio **cannot** issue a GST tax invoice today and must not claim it can" | "Not claimed. A chartered accountant must sign off the format." |
| "Split payments" | `docs/design/cash-plus-credit-split.md`: **"Status: NOT IMPLEMENTED."** | "Cash plus customer credit on one bill is designed, not implemented." |
| Testimonials / customer counts | None exist | None used. No invented proof anywhere. |
| Download / pricing | `public/releases.json`: `"status": "pre-release"`, no `downloadUrl` | "No installer is published yet. Early access is an introduction, not a download." |

All figures, shops and people in the prototypes are illustrative and labelled as such.
The product UI is a reconstruction of real screen copy, not a photograph of the app —
stated in each concept.

---

## 8. Verification

Performed in this environment unless noted.

| Check | Result |
| --- | --- |
| `npm run lint` | ✅ 0 errors, 0 warnings |
| `npm run build` | ✅ Clean. Each concept is a lazy chunk: A 10.8 KB, B 10.9 KB, C 8.6 KB JS; A 3.4 KB CSS gzip. The W08 homepage bundle is unchanged. |
| `npm run test:browser` | ✅ **62 passed** — the 28 carried-over W08 tests are untouched and still pass; 34 new W09 tests added |
| axe-core WCAG 2.2 A/AA + best-practice | ✅ **0 violations** for all three concepts at 1440 and 390 — `artifacts/w09/accessibility/axe-w09.json` |
| Horizontal overflow | ✅ 0px at 320, 375, 390, 430, 768, 820, 1024, 1440, 1920 for all three concepts |
| Type below 12.5px | ✅ None, at every width, for all three concepts (asserted in tests) |
| Reduced motion | ✅ Complete content, no gated or translated elements — `reduced-motion-{1440,390}.png` per concept |
| Keyboard / Escape / focus return | ✅ Covered by test |
| No fabricated commercial proof | ✅ Asserted in test (no "trusted by", no price tiers, no download claims) |

### Limitation on recordings

Playwright's video recorder needs an `ffmpeg` binary that cannot be installed here, and a
canvas-fed `MediaRecorder` captured only blank frames (no compositor frames reach a canvas
in this Chromium build). Rather than ship a fake recording, the scroll recordings are
**54 real screenshots taken from the live page during a single eased scroll**, assembled
into an animated WebP at `artifacts/w09/concept-*/scroll-{1440,390}.webp`. Every frame is a
true mid-scroll render including reveals and transitions.

### What has **not** been verified

- **No physical-device testing.** No iPhone or iPad was used. All mobile evidence is
  Chromium device emulation at 320–430 CSS px.
- **No Safari/WebKit run.** Playwright WebKit is not installed and cannot be downloaded in
  this sandbox. Safari-specific issues (notably `clip-path` perf on the receipt edge and
  sticky nav with `backdrop-filter`) are unverified.
- **No production-network performance measurement.** No Lighthouse, no field data, no
  throttled runs.
- **The Vercel preview could not be opened from here.** The deployment built successfully
  (Vercel check: pass) but the preview sits behind Vercel SSO — requesting `/w09/a` returns
  the "Protected Deployment" login page. So the *deployment* is verified; the *rendered
  contents on Vercel* are not, by me. Every visual in `artifacts/w09/` was captured from the
  same production build served locally.

---

## 9. Preview and delivery

| Item | Value |
| --- | --- |
| Review index | `/w09` |
| Concepts | `/w09/a`, `/w09/b`, `/w09/c` |
| Local preview | port 5173 (Vite dev, bound `0.0.0.0`) |
| Deployment routing | `vercel.json` rewrites added for `/w09` and the three concept routes |
| Vercel preview | ✅ Build check **passed** on PR #5. URL: `jdc-3390-git-arena-d174b6b9-sornio-website-uddieee-chhabra.vercel.app` (plus `/w09`, `/w09/a`, `/w09/b`, `/w09/c`) |
| CI (`website-checks`) | ✅ **Passed** — lint, production build, browser and accessibility checks |
| Evidence | `artifacts/w09/` — 3 × 9 viewports, hero + full-page screenshots, reduced-motion captures, 6 scroll films, axe report |

The W08 candidate and its evidence remain untouched, so the founder can compare directly.

---

## 10. What I need from the founder

1. **Pick a direction** — or say which parts of which to combine.
2. **Confirm the honesty posture.** I have removed offline, GST and split-payment claims that
   the product cannot support. If the roadmap means those ship before the site, the
   reliability section changes.
3. **Supply an introduction address.** The prototypes use `hello@sornio.example` and state
   that nothing is sent or stored.
4. **Brand mark decision.** The temporary wordmark is reused for continuity and is still
   labelled temporary.
5. **Legal review.** Privacy and Terms routes exist but are marked "Awaiting legal review"
   and contain no fabricated policy text. These need real documents before a launch.

On approval I would build the approved direction into the homepage narrative in §13 of the
brief, then re-run this same gate on the full page.
