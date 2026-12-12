import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * W13: preload the hero-critical webfonts.
 *
 * The site is client-rendered, so the @font-face rules can only be discovered
 * after React has painted markup (~340 ms into startup, measured) — the fonts
 * were arriving just in time for the LCP headline. The three faces that paint
 * the above-the-fold hero (Newsreader roman + italic for the display line, the
 * italic `<em>` included, and Instrument Sans for lede/CTAs) are declared as
 * preloads here so their fetches start at HTML parse. Archivo (figures) and
 * IBM Plex Mono (labels) stay lazy — they earn nothing above the fold.
 * Zero dependencies: the hashed filenames are read from the build bundle.
 */
function preloadHeroFonts() {
  return {
    name: 'preload-hero-fonts',
    enforce: 'post',
    transformIndexHtml(html, ctx) {
      if (!ctx.bundle) return html;
      const faces = Object.keys(ctx.bundle).filter(
        (name) =>
          name.endsWith('.woff2') &&
          !name.includes('latin-ext') &&
          /newsreader-latin-opsz-(normal|italic)|instrument-sans/.test(name),
      );
      const links = faces
        .map((name) => `<link rel="preload" as="font" type="font/woff2" crossorigin href="/${name}">`)
        .join('\n    ');
      return html.replace('</head>', `    ${links}\n  </head>`);
    },
  };
}

export default defineConfig({
  plugins: [react(), preloadHeroFonts()],
  build: {
    // W12.8. The only chunk over the default 500 kB warning limit is
    // `three.module` at 694.40 kB (176.18 kB gzip), and it is *already* lazy:
    // `src/w12/Sculpture.jsx` awaits `import('./sculptureScene')` after mount,
    // it is absent from the initial HTML's module preloads, and reduced-motion
    // visitors never request it at all. The scene uses 24 named exports out of
    // three, so there is nothing honest to split off — hand-chunking it into
    // three-plus-extras pieces would move the same 176 kB over the same wire
    // and make the graph harder to reason about.
    //
    // The limit is therefore raised to the real size of the one chunk that
    // legitimately exceeds it, so the warning stays meaningful for anything
    // that grows beyond it in future. The measured gzip figure is recorded in
    // docs/reviews/W12-8-PERFORMANCE.md rather than hidden by this number.
    chunkSizeWarningLimit: 720,
  },
  server: {
    host: '0.0.0.0',
    allowedHosts: ['.e2b.app'],
  },
});
