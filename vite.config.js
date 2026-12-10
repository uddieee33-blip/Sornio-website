import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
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
