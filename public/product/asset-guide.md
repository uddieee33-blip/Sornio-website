# Product media architecture and replacement points

Sornio's actual desktop application is being transformed separately under R25. The site must not turn the present conceptual UI into a claim about released application identity or verified functionality.

## Stable media slots

`src/data/productMedia.js` is the single registry for the hero workspace and the interactive workflow workspace. `src/components/ProductMedia.jsx` preserves the existing composition and renders its current concept children while a slot is in `mode: 'concept'`. After R25/product-owner approval, add a versioned local asset under `public/product/media/`, set that slot to `mode: 'approved'`, and provide its local `src` and accurate, reviewed `alt`. The same slot then renders the approved capture inside its established frame; the surrounding editorial composition and concept explanation do not need to be rebuilt.

Each slot also declares a `frame` describing how an approved capture is presented: `window` (application window chrome with titlebar), `device` (device bezel), or `plain` (bare responsive crop with `object-fit: cover`). Concept mode ignores `frame` and renders the chapter's original conceptual illustration. This keeps product assets separate from storytelling components: swapping in real captures later requires only a new asset and a registry entry, never a chapter rebuild.

For every approved capture, record the product version, capture date, source dimensions, platform, redaction/permission status and alternative text in a short adjacent `.md` note. Prefer optimized WebP/AVIF with a suitable fallback only where needed. Never use fabricated sample data as though it were a real store or customer. Do not publish captures with personal or commercial data without authorization.

## Existing visuals

- `src/components/Hero.jsx`: conceptual laptop and orbit illustration; fictional values, not an application screenshot.
- `src/components/ProductExperience.jsx`: interactive conceptual workflow examples; every displayed value is illustrative.
- `src/components/PlatformExperience.jsx`: CSS-built device compositions, not product captures. Windows is the first planned commercial platform; the other listed platforms are future possibilities only.
- `src/components/IndustryExperience.jsx`: original vector scenes, not customer photography or endorsements.

Until approved R25 media exists, keep the registry in `concept` mode. Never represent future platforms as supported, publish an installer, or remove visible concept/fictitious-data disclosures.
