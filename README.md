# Sornio — Official Website

A responsive, single-page brand and product experience for Sornio, an intelligent, offline-first business operating system in development. The site is built with React, JSX and Vite; it is not a Next.js or TypeScript project. DM Sans and Manrope are self-hosted from Fontsource to avoid a third-party font request at runtime.

## Run and verify

```sh
npm ci
npm run dev
npm run lint
npm run build
```

`vercel.json` declares Vite, `npm ci`, `npm run build`, and the `dist` output directory for branch preview deployments.

## Product and brand integrity

- The repository did not contain an approved Sornio logo. The site uses a restrained **temporary text wordmark** and a CSS-drawn placeholder mark. Replace those with founder-approved assets when available; the mark is not represented as approved identity artwork.
- The workspace, interface figures, sample products and industry scenarios are **conceptual illustrations with fictional sample data**, not genuine application screenshots or released software.
- Feature principles and roadmap functions are presented as in development, not as commercially available capabilities. Windows is the planned initial platform; Android, iPhone, iPad and macOS are future possibilities.
- The interest form is a front-end interaction only. No email is transmitted or stored, and the confirmation discloses that limitation.
- There are no installer downloads, prices, customer claims, testimonials or fabricated contact details.

## QA evidence

Screenshots captured from the production build after scrolling through the reveal animations:

- `artifacts/qa/desktop-1440.png` — 1440 × 4869
- `artifacts/qa/tablet-768.png` — 768 × 4706
- `artifacts/qa/mobile-390.png` — 390 × 5435

Headless Chromium/Playwright checks also covered 1920, 1280, 1024, 430 and 320 px widths. All eight viewport widths had no horizontal overflow; all 15 same-page navigation targets resolve. Product tabs, industry selection, mobile menu keyboard open/Escape close, form feedback, visible keyboard focus and reduced-motion settings were exercised. axe-core reported zero WCAG 2.1 A/AA or best-practice violations at desktop, tablet and mobile sizes.

The production bundle is approximately 86 KB gzip for JavaScript and CSS combined (240.86 KB JS / 74.35 KB gzip; 38.50 KB CSS / 11.67 KB gzip; 0.60 KB HTML / 0.35 KB gzip), plus about 127 KB of locally served WOFF2 fonts. A sandbox loopback Chromium run measured 46 ms DOMContentLoaded and 46 ms load; this is a local synthetic measurement, not a Lighthouse score or a real-user network benchmark.
