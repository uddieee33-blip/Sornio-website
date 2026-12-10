import { useEffect } from 'react';
import {
  FAVICON_PATH,
  LOCKUP_SYMBOL_TRANSFORM,
  LOCKUP_VIEWBOX,
  LOCKUP_WORDMARK_TRANSFORM,
  SMALL_SYMBOL_PATH,
  SYMBOL_PATH,
  VERTICAL_LOCKUP_VIEWBOX,
  VERTICAL_SYMBOL_TRANSFORM,
  WORDMARK_PATH,
  WORDMARK_VIEWBOX,
} from './identity';
import './identity-board.css';

/**
 * W12.9 — the consolidated identity board.
 *
 * A single review surface for the provisional mark, built from `identity.js` so
 * every artefact on it is the geometry the site actually ships. It draws the
 * same paths the header, footer, favicon and app icon use; nothing here is a
 * redrawn or re-exported copy, which is the failure mode a brand PDF has.
 *
 * The board exists because the identity has been reviewed as fragments — a
 * screenshot of the header, a 1180px specimen of the wordmark, a favicon. A
 * founder deciding on a mark needs to see it at the size it is used and at the
 * size it is judged, on both grounds, with the lockups and the small cuts, in
 * one place.
 *
 * It is labelled provisional on the page itself, because it is. Approval is a
 * founder decision (`W12-9-DELIVERY.md` §2), not something a review surface can
 * grant.
 */

const SYMBOL_VIEWBOX = '0 0 48 48';
const SYMBOL_SMALL_VIEWBOX = '0 0 48 48';

function Symbol({ path = SYMBOL_PATH, viewBox = SYMBOL_VIEWBOX, className, title }) {
  return (
    <svg className={className} viewBox={viewBox} role="img" aria-label={title} focusable="false">
      <path d={path} fill="currentColor" />
    </svg>
  );
}

function Lockup({ className, label }) {
  return (
    <svg className={className} viewBox={LOCKUP_VIEWBOX} role="img" aria-label={label} focusable="false">
      <g fill="currentColor">
        <g transform={LOCKUP_SYMBOL_TRANSFORM}>
          <path d={SYMBOL_PATH} />
        </g>
        <path transform={LOCKUP_WORDMARK_TRANSFORM} d={WORDMARK_PATH} />
      </g>
    </svg>
  );
}

function VerticalLockup({ className }) {
  return (
    <svg className={className} viewBox={VERTICAL_LOCKUP_VIEWBOX} role="img" aria-label="Sornio vertical lockup" focusable="false">
      <g fill="currentColor">
        <g transform={VERTICAL_SYMBOL_TRANSFORM}>
          <path d={SYMBOL_PATH} />
        </g>
        <path d={WORDMARK_PATH} />
      </g>
    </svg>
  );
}

function Wordmark({ className }) {
  return (
    <svg className={className} viewBox={WORDMARK_VIEWBOX} role="img" aria-label="Sornio wordmark" focusable="false">
      <path d={WORDMARK_PATH} fill="currentColor" />
    </svg>
  );
}

/** The sizes the site actually sets the mark at, plus the optical sizes. */
const SMALL_STEPS = [16, 20, 24, 32, 48, 64];

export default function IdentityBoard() {
  useEffect(() => {
    document.title = 'Sornio — Identity board (provisional, not approved)';
  }, []);

  return (
    <main id="content" className="ib">
      <header className="ib__masthead">
        <span className="ib__eyebrow">Sornio · Identity board</span>
        <h1 className="ib__title">
          One mark, shown at the sizes it has to survive.
        </h1>
        <p className="ib__status">
          <strong>Provisional. Not founder-approved.</strong> The site labels the mark temporary in the
          footer and on <a href="/about">/about</a>, and it will keep doing so until written approval.
          Nothing on this page is a claim that the identity is final.
        </p>
      </header>

      <section className="ib__section" aria-labelledby="ib-symbol">
        <h2 id="ib-symbol" className="ib__h2">Symbol</h2>
        <p className="ib__lede">
          The folded-plane S: three slanted planes joined by two foreshortened folds, drawn from
          geometry rather than a font, so it is resolution independent and carries no type licence.
        </p>
        <div className="ib__row ib__row--grounds">
          <figure className="ib__tile ib__tile--dark">
            <Symbol className="ib__symbol-lg" title="Sornio symbol on dark" />
            <figcaption>On graphite · <code>#ECE8E0</code> on <code>#0D0C0B</code></figcaption>
          </figure>
          <figure className="ib__tile ib__tile--light">
            <Symbol className="ib__symbol-lg" title="Sornio symbol on light" />
            <figcaption>On ivory · <code>#0D0C0B</code> on <code>#ECE8E0</code></figcaption>
          </figure>
          <figure className="ib__tile ib__tile--accent">
            <Symbol className="ib__symbol-lg" title="Sornio symbol in champagne" />
            <figcaption>In champagne · <code>#C3A97C</code>, used in the header</figcaption>
          </figure>
        </div>

        <h3 className="ib__h3">Optical sizes</h3>
        <p className="ib__note">
          The standard cut's fold gaps close below about 20px, so two optical sizes exist. They are the
          same construction with different gap parameters — optical sizes of one mark, not separate logos.
        </p>
        <div className="ib__row ib__row--small">
          <figure className="ib__small">
            <Symbol className="ib__symbol-16" path={SMALL_SYMBOL_PATH} viewBox={SYMBOL_SMALL_VIEWBOX} title="Symbol at 16px" />
            <figcaption>16px · <code>symbol-small</code></figcaption>
          </figure>
          <figure className="ib__small">
            <Symbol className="ib__symbol-16" path={FAVICON_PATH} viewBox={SYMBOL_SMALL_VIEWBOX} title="Favicon at 16px" />
            <figcaption>16px · <code>favicon</code></figcaption>
          </figure>
          <figure className="ib__small">
            <Symbol className="ib__symbol-32" title="Symbol at 32px" />
            <figcaption>32px · standard</figcaption>
          </figure>
          <figure className="ib__small">
            <Symbol className="ib__symbol-64" title="Symbol at 64px" />
            <figcaption>64px · standard</figcaption>
          </figure>
        </div>
      </section>

      <section className="ib__section" aria-labelledby="ib-wordmark">
        <h2 id="ib-wordmark" className="ib__h2">Wordmark</h2>
        <p className="ib__lede">
          A constructed lowercase, monoline, with a square i-dot. At W12.8 the arches were rebuilt on
          circles and the <code>s</code> on an offset spine, which removed the <code>r</code> spur, the
          <code>n</code> notch and the <code>s</code> terminal steps. It now reads at display size as well
          as at 19px.
        </p>
        <figure className="ib__tile ib__tile--dark ib__tile--wide">
          <Wordmark className="ib__wordmark-display" />
          <figcaption>At display size — the size the W12.7 mark could not hold</figcaption>
        </figure>
        <div className="ib__row ib__row--small ib__row--wordmark-sizes">
          {SMALL_STEPS.map((size) => (
            <figure className="ib__small" key={size}>
              <span className="ib__wordmark-step" style={{ height: `${Math.round(size * 0.28)}px` }}>
                <Wordmark className="ib__wordmark-full" />
              </span>
              <figcaption>{size}px</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="ib__section" aria-labelledby="ib-lockups">
        <h2 id="ib-lockups" className="ib__h2">Lockups</h2>
        <p className="ib__lede">
          Symbol at 1.42× the x-height on the baseline, gap 0.62× the x-height. The horizontal lockup is
          what the header and footer draw on every route, at 19px.
        </p>
        <div className="ib__row ib__row--grounds">
          <figure className="ib__tile ib__tile--dark">
            <Lockup className="ib__lockup" label="Sornio horizontal lockup on dark" />
            <figcaption>Horizontal · on graphite</figcaption>
          </figure>
          <figure className="ib__tile ib__tile--light">
            <Lockup className="ib__lockup" label="Sornio horizontal lockup on light" />
            <figcaption>Horizontal · on ivory</figcaption>
          </figure>
          <figure className="ib__tile ib__tile--accent">
            <Lockup className="ib__lockup" label="Sornio horizontal lockup in champagne" />
            <figcaption>Horizontal · in champagne, as shipped in the header</figcaption>
          </figure>
        </div>

        <div className="ib__row ib__row--grounds">
          <figure className="ib__tile ib__tile--dark ib__tile--tall">
            <VerticalLockup className="ib__lockup-vertical" />
            <figcaption>Vertical · on graphite — square and portrait placements</figcaption>
          </figure>
          <figure className="ib__tile ib__tile--light ib__tile--tall">
            <VerticalLockup className="ib__lockup-vertical" />
            <figcaption>Vertical · on ivory</figcaption>
          </figure>
          <figure className="ib__tile ib__tile--dark ib__tile--tall">
            <Lockup className="ib__lockup-header" label="Sornio lockup at header size" />
            <figcaption>At 19px — the shipped header size</figcaption>
          </figure>
        </div>
      </section>

      <section className="ib__section" aria-labelledby="ib-apps">
        <h2 id="ib-apps" className="ib__h2">Applications</h2>
        <p className="ib__lede">
          The raster derivatives are generated from these masters by
          <code>npm run identity</code> and hash-guarded by <code>npm run identity:check</code>, so an
          icon cannot silently go stale.
        </p>
        <div className="ib__row ib__row--apps">
          <figure className="ib__app">
            <img src="/brand/w12-3/app-icon-512.png" width="160" height="160" alt="Sornio app icon at 160px" />
            <figcaption>App tile · 512px master, shown at 160</figcaption>
          </figure>
          <figure className="ib__app">
            <img src="/brand/w12-3/app-icon-180.png" width="80" height="80" alt="Sornio app icon at 80px" />
            <figcaption>iOS home screen · 180px master</figcaption>
          </figure>
          <figure className="ib__app">
            <img src="/brand/w12-3/favicon-32.png" width="32" height="32" alt="Sornio favicon at 32px" />
            <figcaption>Favicon · 32px</figcaption>
          </figure>
          <figure className="ib__app">
            <img src="/brand/w12-3/favicon-16.png" width="16" height="16" alt="Sornio favicon at 16px" />
            <figcaption>Favicon · 16px</figcaption>
          </figure>
          <figure className="ib__app">
            <div className="ib__browser">
              <div className="ib__browser-bar">
                <img src="/brand/w12-3/favicon-16.png" width="12" height="12" alt="" />
                <span>sornio.example — tab bar</span>
              </div>
            </div>
            <figcaption>In a browser tab, at the size it is seen</figcaption>
          </figure>
        </div>
      </section>

      <section className="ib__section ib__section--last" aria-labelledby="ib-open">
        <h2 id="ib-open" className="ib__h2">What is still open</h2>
        <ul className="ib__list">
          <li><strong>Direction.</strong> Whether the folded-plane S is the mark, or a redraw.</li>
          <li><strong>Second tone.</strong> Whether the folds carry a second tone at large applications — open since W12.3.</li>
          <li><strong>Clearance.</strong> Not performed, and not performable from inside this repository.</li>
          <li><strong>Approval.</strong> On approval, the temporary-mark sentence comes down from the footer and <code>/about</code> in the same commit.</li>
        </ul>
        <p className="ib__note">
          Until all four are decided, everything above is a candidate. The geometry that produced it is
          reproducible: <code>python3 scripts/generate-w12-3-identity.py</code>.
        </p>
      </section>
    </main>
  );
}
