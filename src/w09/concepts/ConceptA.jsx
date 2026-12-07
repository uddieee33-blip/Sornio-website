import { useEffect, useRef, useState } from 'react';
import { ConceptFooter, ConceptNav, SornioMark, useReveal } from '../chrome';
import { COCKPIT, COCKPIT_LINES, formatBill, formatRupees, sampleBill } from '../product';
import './concept-a.css';

/**
 * CONCEPT A — Luminous Precision
 *
 * Idea: the hero is not a photograph of an object, it is a real rupee figure
 * drawn to scale — 113 quantity ticks, each worth ₹10 — with the bill beside
 * it. The light in the page comes from that figure, so the atmosphere is
 * justified by the content rather than decorating it.
 *
 * Palette: near-black ink, one cool light (pale daylight), and a single teal
 * mark reserved for the number that matters.
 */

const TICKS = 113; // every ₹10 of ₹1,129.80

function RupeeField() {
  const ref = useRef(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    if (typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setLive(true);
          io.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    io.observe(node);
    return () => io.disconnect();
  }, []);

  const total = sampleBill.totalPaise / 100;
  const whole = Math.floor(total);
  const paise = Math.round((total - whole) * 100);

  return (
    <div className={`a-field ${live ? 'is-live' : ''}`} ref={ref}>
      <div className="a-field__head">
        <span>Today’s bill</span>
        <span className="a-field__mono">{sampleBill.number}</span>
      </div>

      <p className="a-field__total">
        <span className="sr-only">Bill total {formatBill(sampleBill.totalPaise)}</span>
        <span className="a-field__cur" aria-hidden="true">₹</span>
        <span className="w09-num a-field__int" aria-hidden="true">{formatRupees(whole).replace('₹', '')}</span>
        <span className="a-field__frac" aria-hidden="true">.{String(paise).padStart(2, '0')}</span>
      </p>

      <div className="a-field__scale" aria-hidden="true">
        {Array.from({ length: TICKS }, (_, index) => (
          <i
            key={index}
            className={index % 10 === 0 ? 'is-ten' : undefined}
            style={{ '--i': index }}
          />
        ))}
      </div>

      <div className="a-field__foot">
        <span>Each tick is ₹10</span>
        <span className="a-field__mono">Tax 5%, invoice-wide</span>
      </div>
    </div>
  );
}

function Ledger() {
  return (
    <div className="a-ledger" data-reveal>
      <div className="a-ledger__bar">
        <span className="a-dots" aria-hidden="true"><i /><i /><i /></span>
        <span>New bill</span>
        <span className="a-ledger__win">Sornio</span>
      </div>
      <div className="a-ledger__body">
        <p className="a-ledger__sub">
          Add the customer and items, check the total, then save.
        </p>
        <ul className="a-lines">
          {sampleBill.lines.map((line) => (
            <li key={line.name}>
              <span className="a-lines__name">
                {line.name}
                <small>×{line.qty}</small>
              </span>
              <span className="a-lines__amt w09-num">{formatBill(line.totalPaise)}</span>
            </li>
          ))}
        </ul>
        <div className="a-ledger__totals">
          <span>Subtotal<em>{formatBill(sampleBill.subtotalPaise)}</em></span>
          <span>Tax · 5%<em>{formatBill(sampleBill.taxPaise)}</em></span>
          <span className="a-ledger__grand">Total<em>{formatBill(sampleBill.totalPaise)}</em></span>
        </div>
        <div className="a-ledger__tender">
          {['Cash', 'UPI', 'Card', 'Bank Transfer'].map((method, index) => (
            <span key={method} className={index === 1 ? 'is-on' : undefined}>{method}</span>
          ))}
        </div>
        <p className="a-ledger__note">Collect payment after the money arrives.</p>
      </div>
    </div>
  );
}

function Cockpit() {
  const [metric, setMetric] = useState(0);
  const labels = COCKPIT.metrics.map((item) => item.label);

  return (
    <div className="a-cockpit" data-reveal>
      <div className="a-cockpit__head">
        <span className="w09-eyebrow">{COCKPIT.eyebrow}</span>
        <span className="a-cockpit__badge">{COCKPIT.badge}</span>
      </div>
      <h3 className="a-cockpit__title">{COCKPIT.title}</h3>
      <div className="a-metrics" role="tablist" aria-label="Business metrics">
        {COCKPIT.metrics.map((item, index) => (
          <button
            key={item.key}
            type="button"
            role="tab"
            aria-selected={metric === index}
            className={`a-metric ${metric === index ? 'is-on' : ''}`}
            onClick={() => setMetric(index)}
            onMouseEnter={() => setMetric(index)}
          >
            <span className="a-metric__label">{item.label}</span>
            <span className="a-metric__value w09-num">{formatRupees(item.value)}</span>
            <span className="a-metric__spark" aria-hidden="true">
              {[38, 54, 44, 66, 58, 78, 71, 92].map((height, i) => (
                <i key={i} style={{ height: `${height}%` }} />
              ))}
            </span>
          </button>
        ))}
      </div>
      <p className="a-cockpit__line">{COCKPIT_LINES[0]}</p>
      <p className="a-cockpit__cap">
        {labels[metric]} shown. Figures are illustrative sample data from the in-development console.
      </p>
    </div>
  );
}

export default function ConceptA() {
  const ref = useReveal();

  return (
    <div className="concept-a" ref={ref}>
      <a className="w09-skip" href="#content">Skip to content</a>
      <ConceptNav tone="a" ctaLabel="Request early access" homeHref="/w09" />

      <main id="content">
        {/* ---------- HERO ---------- */}
        <section className="a-hero" aria-labelledby="a-hero-title">
          <div className="a-hero__glow" aria-hidden="true" />
          <div className="w09-wrap a-hero__grid">
            <div className="a-hero__copy">
              <p className="a-hero__status">
                <span className="w09-status"><i />In development · Windows first</span>
              </p>

              <h1 id="a-hero-title" className="a-hero__title">
                Powering
                <span className="a-hero__title-line">possibilities.</span>
              </h1>

              <p className="a-hero__lede">
                Sornio is retail software for Indian shops. It keeps the bill, the
                stock behind it and the money that comes in attached to the same
                record, so the day adds up.
              </p>

              <div className="a-hero__actions">
                <a className="w09-btn a-btn" href="#product">
                  See the product
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path d="M3 8h9.5M8.5 3.5 13 8l-4.5 4.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </a>
                <a className="a-hero__quiet" href="#early-access">Request early access</a>
              </div>

              <p className="a-hero__foot">
                No installer is published yet. Early access is an introduction, not a download.
              </p>
            </div>

            <div className="a-hero__stage">
              <RupeeField />
            </div>
          </div>

          <div className="a-hero__rule" aria-hidden="true" />
        </section>

        {/* ---------- PRODUCT ---------- */}
        <section className="a-product" id="product" aria-labelledby="a-product-title">
          <div className="w09-wrap">
            <header className="a-head" data-reveal>
              <span className="w09-eyebrow">Billing</span>
              <h2 id="a-product-title" className="a-h2">
                A bill that already knows
                <span className="a-head__soft"> what it cost you.</span>
              </h2>
              <p className="a-head__lede">
                Line items, a single invoice-wide tax rate, a tender, and an
                honest status. The screen is the workflow: nothing is collected
                until the money arrives.
              </p>
            </header>

            <div className="a-product__split">
              <Ledger />
              <div className="a-product__aside" data-reveal style={{ '--reveal-delay': '110ms' }}>
                <div className="a-quote">
                  <span className="a-quote__mark" aria-hidden="true">“</span>
                  <p>{COCKPIT_LINES[1]}</p>
                  <span className="a-quote__src">Sample console message</span>
                </div>
                <dl className="a-facts">
                  <div>
                    <dt>Tender</dt>
                    <dd>Cash, UPI, Card, Bank Transfer, Credit</dd>
                  </div>
                  <div>
                    <dt>Status</dt>
                    <dd>Paid, pending, partial or failed, per bill</dd>
                  </div>
                  <div>
                    <dt>Money maths</dt>
                    <dd>Integer paise, rounded half-up, never floating point</dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </section>

        {/* ---------- TRANSITION: the close of a day ---------- */}
        <section className="a-close" aria-label="End of day">
          <div className="w09-wrap a-close__inner">
            <p className="a-close__day">19:40</p>
            <p className="a-close__line">
              One bill is easy. A day of them, closed correctly, is the point.
            </p>
          </div>
        </section>

        {/* ---------- COCKPIT ---------- */}
        <section className="a-insight" aria-labelledby="a-insight-title">
          <div className="w09-wrap">
            <header className="a-head a-head--tight" data-reveal>
              <span className="w09-eyebrow">Insights</span>
              <h2 id="a-insight-title" className="a-h2">
                Four numbers, and
                <span className="a-head__soft"> where they came from.</span>
              </h2>
            </header>
            <Cockpit />
          </div>
        </section>

        {/* ---------- RELIABILITY ---------- */}
        <section className="a-reliability" id="reliability" aria-labelledby="a-rel-title">
          <div className="w09-wrap a-reliability__grid">
            <div className="a-reliability__copy" data-reveal>
              <span className="w09-eyebrow">Reliability</span>
              <h2 id="a-rel-title" className="a-h2">
                Built for shops where
                <span className="a-head__soft"> the connection drops.</span>
              </h2>
              <p className="a-head__lede">
                An open session keeps working on the device and retries sync when
                the network returns. A cold launch still needs the host. We would
                rather state the limit than hide it.
              </p>
            </div>
            <ul className="a-check" data-reveal style={{ '--reveal-delay': '90ms' }}>
              <li>
                <strong>Cash records locally</strong>
                <span>A cash sale can be posted while the device reports offline.</span>
              </li>
              <li>
                <strong>Digital collection waits</strong>
                <span>UPI, card and bank transfer are refused as paid until settlement is confirmed.</span>
              </li>
              <li>
                <strong>Five consoles, four platforms</strong>
                <span>Windows is the first planned release. macOS, Android and iOS are possibilities, not promises.</span>
              </li>
            </ul>
            <div className="a-slash" aria-hidden="true" />
          </div>
        </section>

        {/* ---------- EARLY ACCESS ---------- */}
        <section className="a-access" id="early-access" aria-labelledby="a-access-title">
          <div className="w09-wrap a-access__inner" data-reveal>
            <div>
              <h2 id="a-access-title" className="a-access__title">
                Powering possibilities.
              </h2>
              <p className="a-access__lede">
                We are showing Sornio to a small number of shopkeepers and
                accountants before release. If the work is close to yours, we
                would like the criticism more than the compliment.
              </p>
            </div>
            <div className="a-access__side">
              <a className="w09-btn a-btn a-btn--solid" href="mailto:hello@sornio.example">
                Request an introduction
                <SornioMark size={15} />
              </a>
              <p className="a-access__note">
                Address pending. This concept does not send or store anything.
              </p>
            </div>
          </div>
        </section>
      </main>

      <ConceptFooter tone="a" />
    </div>
  );
}
