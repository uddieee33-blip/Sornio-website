/**
 * W13.2 — centralized identity configuration.
 *
 * The site chrome (mark, lockup, favicon links) resolves every identity asset
 * through this module, so a switch — or a rollback — is one decision here
 * rather than an edit scattered across components and HTML.
 *
 * Profiles:
 *   control  the shipped provisional identity (production default). The site
 *            renders exactly as it does without this module.
 *   f2       the provisional F2 Blade refined working direction (W13.2),
 *            founder-authorised for continued development. NOT permanent
 *            approval. Selected only by the `?identity=f2` preview parameter —
 *            an ordinary visitor can never receive it by accident.
 *
 * Rollback procedure (documented in docs/reviews/W13-2-REPORT.md §7):
 *   1. The preview parameter can simply stop being used; nothing else changes.
 *   2. To remove the mechanism entirely: revert the commit that added
 *      src/brand/identity.js, this file's consumers and
 *      src/brand/identityF2.generated.js. Production output returns
 *      byte-identically to the pre-W13.2 chrome.
 *   3. To *promote* F2 (founder approval required): change DEFAULT below to
 *      'f2' and update index.html's static icon links to the F2 asset paths.
 */
import * as control from '../w12/identity';
import * as f2 from './identityF2.generated';

const DEFAULT = 'control';

export const PROFILES = {
  control: {
    id: 'control',
    label: 'Control (production default)',
    symbolPath: control.SYMBOL_PATH,
    symbolViewBox: '2.55 4 42.9 40',
    wordmarkPath: control.WORDMARK_PATH,
    lockupViewBox: control.LOCKUP_VIEWBOX,
    lockupSymbolTransform: control.LOCKUP_SYMBOL_TRANSFORM,
    lockupWordmarkTransform: control.LOCKUP_WORDMARK_TRANSFORM,
    favicon: {
      svg: '/brand/w12-3/favicon.svg',
      png32: '/brand/w12-3/favicon-32.png',
      png16: '/brand/w12-3/favicon-16.png',
      apple: '/brand/w12-3/app-icon-180.png',
    },
  },
  f2: {
    id: 'f2',
    label: 'F2 Blade refined (provisional working direction)',
    symbolPath: f2.SYMBOL_PATH,
    symbolViewBox: f2.SYMBOL_VIEWBOX,
    wordmarkPath: f2.WORDMARK_PATH,
    lockupViewBox: f2.LOCKUP_VIEWBOX,
    lockupSymbolTransform: f2.LOCKUP_SYMBOL_TRANSFORM,
    lockupWordmarkTransform: f2.LOCKUP_WORDMARK_TRANSFORM,
    favicon: {
      svg: '/brand/w13-2/F2-refined/favicon.svg',
      png32: '/brand/w13-2/F2-refined/favicon-32.png',
      png16: '/brand/w13-2/F2-refined/favicon-16.png',
      apple: '/brand/w13-2/F2-refined/app-icon-180.png',
    },
  },
};

function resolve() {
  try {
    const requested = new URLSearchParams(window.location.search).get('identity');
    if (requested && PROFILES[requested]) return PROFILES[requested];
  } catch {
    /* non-browser or malformed URL: production default */
  }
  return PROFILES[DEFAULT];
}

/** The identity this document renders with. Fixed at module load. */
export const IDENTITY = resolve();

/**
 * Swap the document's icon links to the active profile. Called once at boot;
 * with the control profile this is a no-op (the links already point there).
 */
export function applyFavicon() {
  const { favicon } = IDENTITY;
  const set = (selector, attr, value) => {
    document.querySelectorAll(selector).forEach((el) => el.setAttribute(attr, value));
  };
  set('link[rel="icon"][type="image/svg+xml"]', 'href', favicon.svg);
  set('link[rel="icon"][sizes="32x32"]', 'href', favicon.png32);
  set('link[rel="icon"][sizes="16x16"]', 'href', favicon.png16);
  set('link[rel="apple-touch-icon"]', 'href', favicon.apple);
}
