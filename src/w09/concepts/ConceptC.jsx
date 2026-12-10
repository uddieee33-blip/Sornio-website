import { useEffect, useRef, useState } from 'react';
import { ConceptFooter, ConceptNav, useReveal } from '../chrome';
import { COCKPIT_LINES, formatBill, sampleBill } from '../product';
import './concept-c.css';

/**
 * CONCEPT C — Cinematic Editorial
 *
 * Idea: the shop at close of day. Warm, quiet, photographic in feeling without
 * pretending to be a photo of a real customer. Typography does the storytelling:
 * a large editorial serif for the human voice, tight sans for the interface,
 * and one receipt — a real artefact, not a metaphor — as the proof.
 *
 * Palette: shop-light black-brown, paper warm, and the red of a shop's sign
 * used once, as the only chromatic event.
 */

// A shop's close-of-day clock, advanced honestly by the page owner, not by a
// perpetual loop that would compete for attention.
const CLOCK = ['19:36', '19:52', '20:08'];

function Receipt() {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) { setShown(true); io.disconnect(); }
      },
      { threshold: 0.25 },
    );
    io.observe(node);
    return () => io.disconnect();
  }, []);

  return (
    <figure className={`c-receipt ${shown ? 'is-shown' : ''}`} ref={ref}>
      <div className="c-receipt__paper">
        <div className="c-receipt__brand">
          <span className="c-receipt__shop">Sharma General Store</span>
          <span className="c-receipt__meta">Local sales receipt</span>
        </div>
        <div className="c-receipt__rule" />
        <ul className="c-receipt__lines">
          {sampleBill.lines.map((line) => (
            <li key={line.name}>
              <span>{line.qty} × {line.name}</span>
              <span>{formatBill(line.totalPaise)}</span>
            </li>
          ))}
        </ul>
        <div className="c-receipt__rule" />
        <div className="c-receipt__sums">
          <span>Subtotal<b>{formatBill(sampleBill.subtotalPaise)}</b></span>
          <span>Tax 5%<b>{formatBill(sampleBill.taxPaise)}</b></span>
          <span className="c-receipt__total">Total<b>{formatBill(sampleBill.totalPaise)}</b></span>
        </div>
        <div className="c-receipt__rule" />
        <p className="c-receipt__foot">
          {sampleBill.number} · Cash<br />
          GST tax-invoice compliance is not claimed.
        </p>
        <div className="c-receipt__perf" aria-hidden="true" />
      </div>
      <figcaption>
        The product’s real receipt wording, including the line that declines to
        claim GST compliance. Sample items and figures.
      </figcaption>
    </figure>
  );
}

export default function ConceptC() {
  const ref = useReveal();

  return (
    <div className="concept-c" ref={ref}>
      <a className="w09-skip" href="#content">Skip to content</a>
      <ConceptNav tone="c" ctaLabel="Request early access" homeHref="/w09" />

      <main id="content">
        {/* HERO — the counter at closing time */}
        <section className="c-hero" aria-labelledby="c-hero-title">
          <div className="c-hero__ambient" aria-hidden="true" />
          <div className="w09-wrap c-hero__grid">
            <div className="c-hero__copy">
              <span className="w09-status c-hero__status"><i />In development · Windows first</span>
              <h1 id="c-hero-title" className="c-hero__title">
                Powering
                <span>possibilities.</span>
              </h1>
              <p className="c-hero__lede">
                The counter closes at nine. Somewhere between the last bill and
                the cash box, a shopkeeper finds out whether the day was worth it.
                Sornio exists to make that answer obvious.
              </p>
              <div className="c-hero__actions">
                <a className="w09-btn c-btn" href="#product">See the product</a>
                <a className="c-hero__link" href="#early-access">Request early access</a>
              </div>
            </div>

            <div className="c-hero__scene">
              <div className="c-scene">
                <div className="c-scene__clock">
                  <span className="c-scene__eyebrow">Closing</span>
                  <span className="c-scene__time w09-num">{CLOCK[0]}</span>
                </div>
                <blockquote className="c-scene__quote">
                  {COCKPIT_LINES[0]}
                </blockquote>
                <div className="c-scene__row">
                  <span>Cash position</span>
                  <span className="w09-num">₹96,750</span>
                </div>
                <div className="c-scene__row">
                  <span>Inventory value</span>
                  <span className="w09-num">₹1,42,300</span>
                </div>
                <div className="c-scene__row c-scene__row--quiet">
                  <span>Needs attention</span>
                  <span>Nothing right now</span>
                </div>
                <p className="c-scene__cap">Sample console figures</p>
              </div>
            </div>
          </div>
        </section>

        {/* PRODUCT — the artefact */}
        <section className="c-product" id="product" aria-labelledby="c-product-title">
          <div className="w09-wrap">
            <header className="c-head" data-reveal>
              <span className="c-kicker">The bill</span>
              <h2 id="c-product-title" className="c-h2">
                Everything a shop needs,
                <span> written on one page.</span>
              </h2>
              <p className="c-head__lede">
                Items, one invoice-wide tax rate, a tender, a status. When the
                printer runs out of paper the record does not disappear.
              </p>
            </header>

            <div className="c-product__grid">
              <Receipt />
              <div className="c-product__aside" data-reveal style={{ '--reveal-delay': '120ms' }}>
                <h3 className="c-aside__h">What is on the page</h3>
                <ul className="c-list">
                  <li><b>Lines</b><span>Item, quantity, rate, amount, in paise-exact arithmetic.</span></li>
                  <li><b>Tax</b><span>One rate per invoice, applied once to the subtotal.</span></li>
                  <li><b>Tender</b><span>Cash, UPI, card or bank transfer. One per bill.</span></li>
                  <li><b>Status</b><span>Paid, pending, partial or failed. Collection waits for the money.</span></li>
                </ul>
                <div className="c-pull">
                  <p>“{COCKPIT_LINES[1]}”</p>
                  <span>Sample console message</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* TRANSITION — cinematic band */}
        <section className="c-band" aria-label="Close of day">
          <div className="c-band__wash" aria-hidden="true" />
          <div className="w09-wrap c-band__inner" data-reveal>
            <div className="c-band__times" aria-hidden="true">
              {CLOCK.map((time, i) => (
                <span key={time} className={i === 0 ? 'is-now' : undefined}>{time}</span>
              ))}
            </div>
            <p className="c-band__line">
              A day is not one transaction.
              <span> It is all of them, closed into one honest total.</span>
            </p>
          </div>
        </section>

        {/* INDIA — the reality */}
        <section className="c-india" aria-labelledby="c-india-title">
          <div className="w09-wrap c-india__grid">
            <div className="c-india__copy" data-reveal>
              <span className="c-kicker">Where it is used</span>
              <h2 id="c-india-title" className="c-h2">
                Made for the shop
                <span> that never closes neatly.</span>
              </h2>
            </div>
            <div className="c-india__cols" data-reveal style={{ '--reveal-delay': '80ms' }}>
              <p>
                Power cuts. A phone that loses signal at the back of the shop. A
                supplier who takes stock on credit and settles on the tenth. A
                customer who pays half now and half after the harvest.
              </p>
              <p>
                None of this is an edge case in Indian retail. It is the ordinary
                shape of a working day, and it is what the software has to survive
                — not what it should work around.
              </p>
            </div>
          </div>
          <ul className="c-facts" data-reveal-inner>
            {[
              ['Offline session', 'Records keep working; sync retries on reconnect'],
              ['Cash while offline', 'Accepted and posted to the local ledger'],
              ['UPI while offline', 'Refused as paid until settlement is confirmed'],
              ['Cold launch', 'Still needs the host — a stated limit, not a promise'],
            ].map(([k, v]) => (
              <li key={k}><span>{k}</span><b>{v}</b></li>
            ))}
          </ul>
        </section>

        {/* EARLY ACCESS */}
        <section className="c-access" id="early-access" aria-labelledby="c-access-title">
          <div className="w09-wrap c-access__inner" data-reveal>
            <h2 id="c-access-title" className="c-access__title">Powering possibilities.</h2>
            <div className="c-access__side">
              <p>
                Before release, Sornio is being shown to a small number of
                shopkeepers, accountants and retail families. If this describes
                your work, we would like the objection more than the praise.
              </p>
              <a className="w09-btn c-btn c-btn--light" href="mailto:hello@sornio.example">
                Request an introduction
              </a>
              <span className="c-access__note">Address pending · this concept stores nothing</span>
            </div>
          </div>
        </section>
      </main>

      <ConceptFooter tone="c" />
    </div>
  );
}
