import { StrictMode, lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { IDENTITY, applyFavicon } from './brand/identity';

/**
 * W13.2 · reversible identity preview. The active identity is resolved once
 * from `?identity=` (production default: control). With the control profile
 * these calls are no-ops. A preview profile additionally opts the document out
 * of indexing and is marked on <html data-identity-preview> for verification.
 */
applyFavicon();
if (IDENTITY.id !== 'control') {
  const meta = document.createElement('meta');
  meta.name = 'robots';
  meta.content = 'noindex, nofollow';
  document.head.appendChild(meta);
  document.documentElement.dataset.identityPreview = IDENTITY.id;
}

/**
 * Route dispatcher:
 * - `/identity` serves the W12.9 identity board: the provisional mark drawn
 *   from the shipped geometry at the sizes it is actually used, on both grounds,
 *   with its lockups and raster applications. A review surface, not a route the
 *   site links to in navigation.
 * - `/w09` and `/w09/a|b|c` serve the preserved W09 creative-direction
 *   prototypes (including historical explorations B and C) in full style isolation.
 * - All flagship routes (`/`, `/product`, `/reliability`, `/about`, `/our-story`,
 *   `/support`, `/whats-new`, `/downloads`, `/early-access`, `/privacy`, `/terms`)
 *   render W10 Luminous Precision without loading legacy W08 stylesheets.
 */
const path = window.location.pathname.replace(/\/+$/, '') || '/';
const w09Match = /^\/w09(?:\/(a|b|c))?$/.exec(path);

const LuminousApp = lazy(() => import('./w10'));
const Precision = lazy(() => import('./w12/Precision'));
const W12 = lazy(() => import('./w12/Concepts'));
const w12Match = /^\/w12(?:\/(a|b|c))?$/.exec(path);
const IdentityBoard = lazy(() => import('./w12/IdentityBoard'));
const Studies = lazy(() => import('./w11/Studies'));
const studyMatch = /^\/w11\/study\/(a|b|c)$/.exec(path);
const W09Shell = lazy(() =>
  import('./w09').then((mod) => ({
    default: function W09Route({ id }) {
      return id ? <mod.W09Concept id={id} /> : <mod.W09Chooser />;
    },
  })),
);

// W13 archive separation (reversible — see docs/reviews/W13-ARCHIVE-SEPARATION.md).
// The historical concept routes are verbatim exhibits that carry retired brand
// language; they stay fully available at their URLs, but production navigation
// no longer links them and search engines are asked not to index them. One
// list decides; removing this block restores the pre-W13 behaviour exactly.
if (w09Match || w12Match || studyMatch) {
  const meta = document.createElement('meta');
  meta.name = 'robots';
  meta.content = 'noindex, nofollow';
  document.head.appendChild(meta);
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Suspense
      fallback={
        <div
          style={{ minHeight: '100vh', background: '#0D0C0B' }}
          aria-hidden="true"
        />
      }
    >
      {path === '/identity' ? (
        <IdentityBoard />
      ) : w12Match?.[1] === 'a' ? (
        <Precision />
      ) : w12Match ? (
        <W12 id={w12Match[1]} />
      ) : studyMatch ? (
        <Studies id={studyMatch[1]} />
      ) : w09Match ? (
        <W09Shell id={w09Match[1]} />
      ) : (
        <LuminousApp />
      )}
    </Suspense>
  </StrictMode>,
);
