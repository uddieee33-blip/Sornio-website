# W10 — Luminous Precision Visual & Verification Evidence

Authoritative flagship transformation of founder-approved **W09 Concept A — Luminous Precision** (`/w09/a`).

- **Starting commit (W09 PR #5 HEAD fast-forwarded):** `a881265a1549de9e182e74031378f9ab5c03678a`
- **Base `main` commit:** `7f069836eac474123136602d20176aa7f0b71e3c`
- **Product repo audited:** `uddieee33-blip/Sornio` (`main` `6f655490c2d41aeb4e361d4e6ddccf94824c20b9`, R26 `639f921235c3c12e8fd6e11cc3cadb1f6f42d23b`, draft PR #220 R27 `6759709692af425c30ae346aef5cf72d16d2d2f4`)
- **Audit date:** `2026-12-06`

## Contents

- `compare/`: Side-by-side W09 Concept A vs W10 Luminous Precision desktop (`w09-vs-w10-desktop.png`) & mobile (`w09-vs-w10-mobile.png`) plus raw before/after hero captures.
- `desktop/`: Full-page `1440px` capture plus section captures (`hero-bill-1440.png`, `hero-record-layers-1440.png`, `product-overview-1440.png`, `product-split-payment-1440.png`, `product-finance-1440.png`, `product-zoomed-1440.png`, `workflow-step2-bill-1440.png`, `workflow-step4-split-1440.png`, `workflow-step6-owner-1440.png`, `indian-retail-1440.png`, `continuity-1440.png`, `closing-1440.png`).
- `ipad/`: `820×1180` iPad Air hero & full-page captures.
- `mobile/`: `390×844` iPhone hero, full-page, Record-layers static plate, and open mobile navigation drawer.
- `viewports/`: Hero & responsive captures across all 9 target widths (`320`, `375`, `390`, `430`, `768`, `820`, `1024`, `1440`, `1920`).
- `pages/`: Secondary pages (`product`, `reliability`, `about`, `support`, `whats-new`, `downloads`, `privacy`, `terms`) at `1440×900`.
- `states/`: `reduced-motion-1440.png`, `reduced-motion-390.png`, `webgl-disabled-1440.png`, `webgl-disabled-record-1440.png`.
- `films/`: Continuous looping animated WebP scroll recordings (`desktop-1440-scroll.webp` 28 frames, `mobile-390-scroll.webp` 28 frames). Note: `ffmpeg` is absent in the sandbox and Chromium canvas `MediaRecorder` outputs blank frames here; Pillow animated WebP matches W09's verified methodology.
- `performance.json`: Local Vite preview + headless Chromium ANGLE SwiftShader resource/timing measurements (explicitly NOT real-device or network-throttled telemetry).

## Substantive Visual Refinement Passes Logged

1. **Pass 1 → Pass 2 (Three.js studio craft & Mobile Drawer):**
   - Removed the front `PointLight` whose specular reflection created a circular teal glare hotspot beneath `.80` on the 3D slab; switched to diffuse directional + procedural PMREM softbox lighting with matte sapphire face roughness and subtle self-illuminated canvas emissive map.
   - Brightened anodized chassis bevel (`#222b34`, `metalness: 0.84`) and bottom teal/silver catchlines so the silhouette separates crisply from `#07090B`.
   - Slimmed the 113 `InstancedMesh` extruded scale bars to match Concept A's vernier clarity and switched major bars from blown-out white to `#3FD6C4`.
   - Upgraded `Record layers` separation into a readable terraced vertical/Z cascade revealing engraved `STOCK` (`Atta 5kg 18→16 · Tea 500g 14→13 · Milk 1L 24→21 · −6 UNITS`) and `LEDGER` (`Cash ₹600.00 · UPI ₹329.80 (unverified) · Credit ₹200 · BALANCED`) lips connected by exact `lookAt`-oriented corner guide pins.
   - Moved `#lp-mobile-drawer` outside `<header className="lp-nav">` so sticky `backdrop-filter` never traps `position: fixed` and collapses drawer height to `0px`.
2. **Pass 2 → Pass 3 (Framing, First-Paint Contrast & Interaction Lock):**
   - Tightened `.lp-stage-frame` & `.lp-tabs-wrap` to `max-width: 1040px` matching native `1365×1000` aspect ratio so genuine R27 dark desktop captures render full-bleed edge-to-edge with zero side letterboxing.
   - Eliminated above-the-fold `opacity: 0.01` GSAP gating on `[data-lp-hero]` so all H1s render at crisp `opacity: 1` from millisecond 0 (improving LCP and guaranteeing first-paint contrast across every route).
   - Set `.lp-hero-stage__fallback.is-covered` to `visibility: hidden` to eliminate any faint fallback border peek at `1024px` and `1920px`.
   - Left-aligned `.lp-essay` copy on `/about`, `/privacy`, `/terms` with the hero grid axis.
   - Fixed WCAG 2.5.3 `label-content-name-mismatch` on `Expand` capture button (`aria-label="Expand <label> capture"`).
   - Added pure timer-based click-lock inside `TransactionFlow` so explicit desktop step clicks are not immediately overwritten by `ScrollTrigger` scroll-settle callbacks.
