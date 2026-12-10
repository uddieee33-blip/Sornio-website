# W12 foundation — work in progress

Baseline: PR #7, commit 7489b9b24d001d09501bf081fd89c299a8645ac9. The separately reported experimental commit is not present in this clone and was not adopted. W12 concepts are proposals, not approved identities.

## Review routes

- `/w12/a`: Sculptural Precision — layered architectural forms and a neutral material palette.
- `/w12/b`: Powering Possibilities — connected paths and a blue-black field. The drawn path is a short optional motion prototype.
- `/w12/c`: Editorial Modernism — typography and a large typographic initial.
- `/w12`: direction chooser.

All three share provisional navigation and a conceptual symbol. This symbol is not a completed identity or a replacement of the existing site logo. The current wordmark is typeset, not path-converted. Further mark exploration, vector lockups, favicon tests, animated recordings, contrast and performance audits are needed. Concepts need founder review before wider implementation.

## Audit and cleanup

The entry point uses W10/W11 for current routes and lazy-loads W09 and W11 studies. Those historical study routes remain to preserve links. A disconnected W08 source tree (`src/components`, `src/pages`, the old `App.jsx`, `styles.css`, `dark-signature.css`, and four W08-only motion files) was removed after checking references from the active entry points and scripts. Its history remains in Git. The DM Sans, Manrope and Fraunces packages were referenced only by that removed CSS and were removed with the lockfile updated. Product capture assets, legal and contact routes, deployed route configurations, and active animation code were retained. Historical README documentation may reference removed code.

This is a partial audit: the older study implementations and their assets have not been exhaustively checked for further safe removal. No claim of comprehensive dependency or asset cleanup is made.

## Design system, provisional

Use quiet dark neutral fields, warm off-white readable text, restrained lines and a single clear action. Instrument Sans is the primary text face; Newsreader is an exploratory editorial counterpoint. Each study is intentionally separate in composition; do not standardize them into a single final palette until review. Motion must be optional and never hide content; B respects reduced motion. Keyboard focus is visible. The system and logo need further development and accessibility qualification.

## Verification limits

Vite build and ESLint passed before cleanup; rerun after changes. Chromium screenshots were generated at 1440x900, 768x1024 and 390x844 with reduced motion enabled. Browser rendering does not constitute motion review, accessibility certification, performance profiling, or a production release. Some legacy tests may still expect retired branding. Browser screenshots are exploratory evidence only.
