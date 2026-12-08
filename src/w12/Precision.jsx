import { useEffect, useRef } from 'react';
import Sculpture from './Sculpture';
import { usePrefersReducedMotion } from '../motion/usePrefersReducedMotion';
import {
  LOCKUP_SYMBOL_TRANSFORM,
  LOCKUP_VIEWBOX,
  LOCKUP_WORDMARK_TRANSFORM,
  SYMBOL_PATH,
  WORDMARK_PATH,
} from './identity';
import { initActMotion } from './actMotion';
import { PRODUCT_SCREENS } from '../data/productMedia';
import './precision.css';

function Lockup({ className }) {
  return (
    <svg className={className} viewBox={LOCKUP_VIEWBOX} aria-hidden="true" focusable="false">
      <g fill="currentColor">
        <g transform={LOCKUP_SYMBOL_TRANSFORM}>
          <path d={SYMBOL_PATH} />
        </g>
        <path transform={LOCKUP_WORDMARK_TRANSFORM} d={WORDMARK_PATH} />
      </g>
    </svg>
  );
}

function Arrow() {
  return (
    <svg className="sp-arrow" viewBox="0 0 20 12" aria-hidden="true" focusable="false">
      <path d="M0 6h18M13 1l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.25" />
    </svg>
  );
}

/* The five folded planes of the symbol, drawn from the identity geometry so the
   path animation is the mark itself rather than an unrelated line drawing. */
const SYMBOL_PLANES = SYMBOL_PATH.split(/(?=M)/).filter(Boolean);

function DrawnSymbol() {
  return (
    <svg className="sp-drawn" viewBox="2 3 44 42" aria-hidden="true" focusable="false">
      {SYMBOL_PLANES.map((d, i) => (
        /* pathLength normalises the dash pattern so the outline can be drawn
           with one shared value at any scale. */
        <path key={d} d={d} data-plane={i} pathLength="1" />
      ))}
    </svg>
  );
}

/* Four of the eight real work areas, chosen for the narrative rather than
   for coverage: the counter, what the sale does to stock, how it settles, and
   where the money lands. Copy is the registry's own, unedited. */
const EVIDENCE = [
  {
    id: 'counter',
    label: 'Billing counter',
    line: 'Barcode or code in, exact total and tax split out.',
    ...pick('counter'),
  },
  {
    id: 'inventory',
    label: 'Inventory',
    line: 'The same save that posts the sale deducts the stock.',
    ...pick('inventory'),
  },
  {
    id: 'closing',
    label: 'Payments & closing',
    line: 'Cash, UPI, card and credit must reconcile to the paisa.',
    ...pick('closing'),
  },
  {
    id: 'finance',
    label: 'Finance & GST',
    line: 'Six encrypted journals, snapshotted at the time of sale.',
    ...pick('finance'),
  },
];

function pick(id) {
  const screen = PRODUCT_SCREENS.find((item) => item.id === id);
  return { src: screen.src, width: screen.width, height: screen.height, alt: screen.alt };
}

export default function Precision() {
  const root = useRef(null);
  const reduce = usePrefersReducedMotion();

  useEffect(() => {
    document.title = 'Sornio — Powering possibilities.';
  }, []);

  useEffect(() => {
    let dispose = () => {};
    let cancelled = false;
    initActMotion(root.current, { reducedMotion: reduce }).then((cleanup) => {
      if (cancelled) cleanup();
      else dispose = cleanup;
    });
    return () => {
      cancelled = true;
      dispose();
    };
  }, [reduce]);

  return (
    <div className="sp" ref={root} data-motion={reduce ? 'reduced' : 'full'}>
      <a className="sp-skip" href="#sp-content">
        Skip to content
      </a>
      <header className="sp-header">
        <a className="sp-logo" href="/w12" aria-label="Sornio — concept review">
          <Lockup className="sp-lockup" />
        </a>
        <nav className="sp-nav" aria-label="Primary">
          <a href="#approach">Approach</a>
          <a href="/product">Product</a>
          <a href="/support">Contact</a>
        </nav>
      </header>

      <main id="sp-content">
        {/* Arrival → Awakening → Exploration: one sticky stage, three passages. */}
        <section className="sp-act" aria-labelledby="sp-title">
          <div className="sp-stage">
            <div className="sp-frame" data-stage>
              <Sculpture reducedMotion={reduce} />
            </div>
          </div>

          <div className="sp-passages">
            <article className="sp-passage sp-passage--arrival" data-passage="arrival">
              <h1 id="sp-title" className="sp-title">
                <span className="sp-word">Powering</span>{' '}
                <em className="sp-word">possibilities.</em>
              </h1>
              <div className="sp-caption">
                <p className="sp-lede" data-fade>
                  Sornio is a technology company building thoughtful tools for businesses of every kind.
                </p>
                <a className="sp-cta" href="/product" data-fade>
                  Meet our first product
                  <Arrow />
                </a>
              </div>
            </article>

            {/* Awakening. W12.4 used a three-line column beside the object — a
                layout that carries any brand. W12.5 replaces it with a
                typographic field: "considered." is set at display scale and
                clipped by a horizontal rule, so the object rises *through*
                the word as the camera turns. The supporting sentence is split
                into seven fragments that key in one by one, arranged around
                the word rather than in a column. */}
            <article
              className="sp-passage sp-passage--awakening"
              data-passage="awakening"
              aria-labelledby="sp-awakening-title"
            >
              <h2 id="sp-awakening-title" className="sp-field">
                <span className="sp-field__lead">
                  <span className="sp-mask"><span>Technology should feel</span></span>
                </span>
                <span className="sp-field__word">considered.</span>
              </h2>
              <p className="sp-fragments">
                {[
                  'the record',
                  'the total',
                  'the credit',
                  'the shortfall',
                  'the day’s close',
                  'the small decision',
                  'and the shape it leaves',
                ].map((text, i) => (
                  <span key={text} className="sp-fragment" style={{ '--i': i }}>
                    {text}
                  </span>
                ))}
              </p>
              <p className="sp-field__note">
                Every part of a business day keeps its own record in Sornio. The interface’s job is to
                make those records feel like one calm thing.
              </p>
            </article>

            <article className="sp-passage sp-passage--exploration" data-passage="exploration" aria-labelledby="sp-exploration-title">
              <div className="sp-passage__column">
                <h2 id="sp-exploration-title" className="sp-passage__title">
                  One form, <em>three materials.</em>
                </h2>
                <p className="sp-passage__body">
                  Brushed titanium takes the light and gives it back slowly. Graphite ceramic keeps the
                  shadow. A single inlay of champagne marks where the form begins.
                </p>
                <dl className="sp-materials">
                  <div>
                    <dt>Titanium</dt>
                    <dd>Brushed, anisotropic, the sail of the form.</dd>
                  </div>
                  <div>
                    <dt>Graphite ceramic</dt>
                    <dd>Clear-coated, matte, holding the dark side.</dd>
                  </div>
                  <div>
                    <dt>Champagne</dt>
                    <dd>One machined line at the base. Nothing more.</dd>
                  </div>
                </dl>
                <p className="sp-passage__aside">
                  The same care goes into the software. Every figure on a Sornio screen can be traced back to
                  the record that produced it.
                </p>
              </div>
            </article>
          </div>
        </section>

        {/* Possibility: a pinned editorial composition. The object's base,
            drawn in plan as concentric machining rings, sits behind a
            horizontal narrative rail. */}
        <section id="approach" className="sp-possibility" aria-labelledby="sp-possibility-title">
          <div className="sp-possibility__sticky">
            <div className="sp-possibility__head">
              <DrawnSymbol />
              <h2 id="sp-possibility-title" className="sp-possibility__title">
                Made for the <em>work ahead.</em>
              </h2>
            </div>

            <div className="sp-plan" aria-hidden="true" data-plan>
              <svg viewBox="0 0 800 800" focusable="false">
                {[92, 132, 168, 236, 268, 330, 372].map((r, i) => (
                  <circle key={r} cx="400" cy="400" r={r} opacity={0.5 - i * 0.05} />
                ))}
                <path className="sp-plan__arc" d="M400 70a330 330 0 0 1 285.8 494.9" />
                <path className="sp-plan__arc sp-plan__arc--light" d="M400 730a330 330 0 0 1-285.8-494.9" />
                <g className="sp-plan__radials">
                  {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
                    <line key={i} x1="400" y1="400" x2="400" y2="70" transform={`rotate(${i * 45} 400 400)`} />
                  ))}
                </g>
              </svg>
            </div>

            <div className="sp-lane" data-lane>
              <article className="sp-lane__item" data-statement>
                <span className="sp-lane__index">01</span>
                <h3>Every business begins with an idea.</h3>
                <p>We build the technology that gives it room to grow — with the care a maker gives an object that has to last.</p>
              </article>
              <article className="sp-lane__item" data-statement>
                <span className="sp-lane__index">02</span>
                <h3>One place for the work that keeps it moving.</h3>
                <p>Billing, stock, credit and the day’s records, kept together and kept legible, so the answer is always one screen away.</p>
              </article>
              <article className="sp-lane__item" data-statement>
                <span className="sp-lane__index">03</span>
                <h3>Considered in the details.</h3>
                <p>Clear language, honest numbers, and interfaces that do not ask to be admired — only to be understood.</p>
              </article>
              <article className="sp-lane__item" data-statement>
                <span className="sp-lane__index">04</span>
                <h3>Built for many industries, not one.</h3>
                <p>Retail is where the first product begins. Sornio’s wider work is a vision in development, and we say so plainly.</p>
              </article>
            </div>
          </div>
        </section>

        {/* Discovery: the product, then the company. */}
        <section className="sp-discovery" aria-labelledby="sp-discovery-title">
          <div className="sp-discovery__intro">
            <p className="sp-eyebrow">Our first product</p>
            <h2 id="sp-discovery-title" className="sp-discovery__title">
              Sornio for Windows.
            </h2>
            <p className="sp-discovery__body">
              A desktop workspace in development for businesses that run on the machine in front of them:
              billing, stock, customer credit and closing, held in one encrypted place.
            </p>
            <a className="sp-cta" href="/product">
              See what we’re building
              <Arrow />
            </a>
          </div>
          {/* W12.5: the abstract promise becomes authentic evidence. Four real
              work areas are shown as one plate each, with the verbatim
              provenance line that the registry records, so a visitor can see
              what exists without the site claiming more than it has. */}
          <div className="sp-evidence">
            <div className="sp-evidence__head">
              <p className="sp-eyebrow">Running desktop interface</p>
              <p className="sp-evidence__prov">
                Captured from the desktop build at commit 67597096 with synthetic test data.
                These are browser captures of the running application, not native Windows
                screenshots, and not a released product.
              </p>
            </div>
            <ul className="sp-evidence__grid">
              {EVIDENCE.map((item, i) => (
                <li key={item.id} className="sp-evidence__item" style={{ '--i': i }}>
                  <figure>
                    <div className="sp-evidence__frame">
                      <img
                        src={item.src}
                        width={item.width}
                        height={item.height}
                        alt={item.alt}
                        loading="lazy"
                        decoding="async"
                      />
                    </div>
                    <figcaption>
                      <span className="sp-evidence__label">{item.label}</span>
                      <span className="sp-evidence__line">{item.line}</span>
                    </figcaption>
                  </figure>
                </li>
              ))}
            </ul>
            <a className="sp-cta" href="/product">
              See all eight work areas
              <Arrow />
            </a>
          </div>
          <div className="sp-company">
            <h3>The company behind it</h3>
            <p>
              Sornio is a technology company. The desktop workspace is the first of the tools we intend to
              build — considered in its details and calm to use, whatever the work.
            </p>
            <a className="sp-cta" href="/about">
              About Sornio
              <Arrow />
            </a>
          </div>
        </section>
      </main>

      <footer className="sp-footer">
        <a className="sp-footer__mark" href="/w12" aria-label="Sornio — concept review">
          <Lockup className="sp-lockup" />
        </a>
        <p className="sp-footer__line">Powering possibilities.</p>
        <nav aria-label="Footer">
          <a href="/about">About</a>
          <a href="/support">Contact</a>
          <a href="/privacy">Privacy</a>
          <a href="/terms">Terms</a>
        </nav>
      </footer>
    </div>
  );
}
