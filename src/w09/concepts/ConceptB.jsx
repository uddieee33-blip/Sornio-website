import { useEffect, useRef, useState } from 'react';
import { ConceptFooter, ConceptNav, useReveal } from '../chrome';
import { formatBill, sampleBill } from '../product';
import './concept-b.css';

/**
 * CONCEPT B — Industrial Minimalism
 *
 * Idea: a datasheet, not a landing page. Light, graphite, hairline rules, no
 * shadows and no decorative rounding. The focal point is the bill itself,
 * set as a technical specimen you could read at arm's length, with a
 * calibrated measure standing in for the total.
 *
 * Palette: paper, graphite, and a single ink accent used only as a measurement
 * mark. Nothing is tinted for atmosphere; contrast does the work.
 */

const MAX = sampleBill.totalPaise;

function Measure() {
  const ref = useRef(null);
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) { setArmed(true); io.disconnect(); }
      },
      { threshold: 0.2 },
    );
    io.observe(node);
    return () => io.disconnect();
  }, []);

  return (
    <div className={`b-measure ${armed ? 'is-armed' : ''}`} ref={ref}>
      <div className="b-measure__scale" aria-hidden="true">
        {Array.from({ length: 23 }, (_, i) => (
          <i key={i} className={i % 5 === 0 ? 'is-major' : undefined} style={{ '--i': i }} />
        ))}
      </div>
      <ol className="b-measure__rows">
        {sampleBill.lines.map((line) => {
          const pct = (line.totalPaise / MAX) * 100;
          return (
            <li key={line.name} style={{ '--pct': `${pct}%` }}>
              <span className="b-measure__name">{line.name}</span>
              <span className="b-measure__bar" aria-hidden="true"><b /></span>
              <span className="b-measure__amt w09-num">{formatBill(line.totalPaise)}</span>
            </li>
          );
        })}
        <li className="b-measure__tax" style={{ '--pct': `${(sampleBill.taxPaise / MAX) * 100}%` }}>
          <span className="b-measure__name">Tax, invoice-wide</span>
          <span className="b-measure__bar" aria-hidden="true"><b /></span>
          <span className="b-measure__amt w09-num">{formatBill(sampleBill.taxPaise)}</span>
        </li>
      </ol>
      <div className="b-measure__total">
        <span>Bill total</span>
        <span className="w09-num">{formatBill(sampleBill.totalPaise)}</span>
      </div>
    </div>
  );
}

export default function ConceptB() {
  const ref = useReveal('-8% 0px -8% 0px');

  return (
    <div className="concept-b" ref={ref}>
      <a className="w09-skip" href="#content">Skip to content</a>
      <ConceptNav tone="b" ctaLabel="Request early access" homeHref="/w09" />

      <main id="content">
        {/* HERO — a title block, as on a drawing */}
        <section className="b-hero" aria-labelledby="b-hero-title">
          <div className="w09-wrap">
            <div className="b-hero__meta">
              <span>Sornio</span>
              <span>Retail operating system</span>
              <span>Windows first · in development</span>
            </div>

            <h1 id="b-hero-title" className="b-hero__title">
              <span className="b-hero__line">Powering</span>
              <span className="b-hero__line">possibilities.</span>
            </h1>

            <div className="b-hero__body">
              <div className="b-hero__intro">
                <p className="b-hero__lede">
                  One record for the bill, the stock behind it and the money that
                  arrives. Sornio is retail software for Indian shops, built to be
                  read at a counter in bad light.
                </p>
                <div className="b-hero__actions">
                  <a className="w09-btn b-btn" href="#product">
                    Open the specimen
                    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                      <path d="M3 8h9.5M8.5 3.5 13 8l-4.5 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </a>
                  <a className="b-hero__link" href="#early-access">Request early access</a>
                </div>
                <p className="b-hero__note">
                  No installer published. Early access is an introduction.
                </p>
              </div>

              <div className="b-hero__spec">
                <div className="b-spec__head">
                  <span>Specimen 01</span>
                  <span>Bill</span>
                </div>
                <Measure />
              </div>
            </div>
          </div>
        </section>

        {/* PRODUCT — the specimen, annotated */}
        <section className="b-product" id="product" aria-labelledby="b-product-title">
          <div className="w09-wrap">
            <div className="b-product__head" data-reveal>
              <span className="b-fig">Fig. 01</span>
              <h2 id="b-product-title" className="b-h2">The bill, end to end</h2>
              <p>
                Items, one invoice-wide tax rate, a tender and a status. The screen
                withholds collection until the money is real.
              </p>
            </div>

            <div className="b-sheet">
              <div className="b-sheet__rail" aria-hidden="true" />
              <div className="b-sheet__main" data-reveal>
                <div className="b-sheet__bar">
                  <span className="b-sheet__t">New bill</span>
                  <span className="b-sheet__n">{sampleBill.number}</span>
                </div>
                <p className="b-sheet__sub">
                  Add the customer and items, check the total, then save. Collect
                  payment after the money arrives.
                </p>

                <table className="b-table">
                  <caption className="sr-only">Sample bill lines</caption>
                  <thead>
                    <tr><th scope="col">Item</th><th scope="col">Qty</th><th scope="col">Rate</th><th scope="col" className="is-end">Amount</th></tr>
                  </thead>
                  <tbody>
                    {sampleBill.lines.map((line) => (
                      <tr key={line.name}>
                        <th scope="row">{line.name}</th>
                        <td>{line.qty}</td>
                        <td>{formatBill(line.unitPaise)}</td>
                        <td className="is-end">{formatBill(line.totalPaise)}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr><th scope="row" colSpan="3">Subtotal</th><td className="is-end">{formatBill(sampleBill.subtotalPaise)}</td></tr>
                    <tr><th scope="row" colSpan="3">Tax · 5% invoice-wide</th><td className="is-end">{formatBill(sampleBill.taxPaise)}</td></tr>
                    <tr className="b-table__total"><th scope="row" colSpan="3">Total</th><td className="is-end">{formatBill(sampleBill.totalPaise)}</td></tr>
                  </tfoot>
                </table>

                <div className="b-sheet__tender">
                  <span className="b-sheet__label">Tender</span>
                  {['Cash', 'UPI', 'Card', 'Bank Transfer', 'Credit'].map((m, i) => (
                    <span key={m} className={`b-chip ${i === 0 ? 'is-on' : ''}`}>{m}</span>
                  ))}
                </div>
              </div>

              <aside className="b-notes" data-reveal style={{ '--reveal-delay': '90ms' }}>
                <h3 className="b-notes__h">Notes</h3>
                <ol className="b-notes__list">
                  <li>
                    <span className="b-notes__k">Money</span>
                    <span>Integer paise, half-up rounding. No floating point anywhere in the money path.</span>
                  </li>
                  <li>
                    <span className="b-notes__k">Tax</span>
                    <span>One rate per invoice, applied once to the subtotal — not per line.</span>
                  </li>
                  <li>
                    <span className="b-notes__k">Tender</span>
                    <span>One tender per bill. A cash-plus-credit split is designed but not shipped.</span>
                  </li>
                  <li>
                    <span className="b-notes__k">Offline</span>
                    <span>Cash can post while the device reports offline. UPI and card wait for settlement.</span>
                  </li>
                </ol>
                <p className="b-notes__tiny">
                  Interface reconstructed from the product’s own screen copy. Sample items and figures.
                </p>
              </aside>
            </div>
          </div>
        </section>

        {/* TRANSITION — a measured band */}
        <section className="b-band" aria-label="Transition">
          <div className="w09-wrap b-band__inner" data-reveal>
            <span className="b-band__fig">19:40</span>
            <p>One bill is arithmetic. A day of them, closed correctly, is judgement.</p>
            <span className="b-band__scale" aria-hidden="true">
              {Array.from({ length: 40 }, (_, i) => <i key={i} className={i % 10 === 0 ? 'is-major' : undefined} />)}
            </span>
          </div>
        </section>

        {/* OPERATIONS — a register, not three cards */}
        <section className="b-ops" aria-labelledby="b-ops-title">
          <div className="w09-wrap">
            <div className="b-ops__head" data-reveal>
              <span className="b-fig">Fig. 02</span>
              <h2 id="b-ops-title" className="b-h2">What the software holds</h2>
            </div>
            <dl className="b-register" data-reveal>
              {[
                ['Billing', 'Bills, receipts, tenders, payment status per bill.'],
                ['Inventory', 'Stock levels and movements, carried at rupee value.'],
                ['Customers', 'Accounts, balances and customer credit.'],
                ['Expenses', 'Daily spend, categorised, feeding the cash position.'],
                ['Cashflow', 'Cash in and out, reconciled against bills.'],
                ['Insights', 'Revenue, gross profit, operating profit, cash position.'],
              ].map(([name, detail], i) => (
                <div key={name} className="b-register__row">
                  <dt><span>{String(i + 1).padStart(2, '0')}</span>{name}</dt>
                  <dd>{detail}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* RELIABILITY — the honest column */}
        <section className="b-rel" id="reliability" aria-labelledby="b-rel-title">
          <div className="w09-wrap b-rel__grid">
            <div className="b-rel__head" data-reveal>
              <span className="b-fig">Fig. 03</span>
              <h2 id="b-rel-title" className="b-h2">Stated limits</h2>
              <p>
                A shop cannot afford a comfortable claim. These are the constraints
                of the current build, written down.
              </p>
            </div>
            <div className="b-rel__table" data-reveal>
              {[
                ['Offline session', 'An open screen keeps working; sync retries on reconnect.'],
                ['Cold launch', 'Needs the host. A route never loaded will not open.'],
                ['Digital tender', 'Refused as paid while offline, until settlement is confirmed.'],
                ['GST invoicing', 'Not claimed. A chartered accountant must sign off the format.'],
                ['Split payment', 'Cash plus customer credit on one bill is designed, not implemented.'],
              ].map(([k, v]) => (
                <div key={k} className="b-rel__row">
                  <span className="b-rel__k">{k}</span>
                  <span className="b-rel__v">{v}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* EARLY ACCESS */}
        <section className="b-access" id="early-access" aria-labelledby="b-access-title">
          <div className="w09-wrap b-access__inner" data-reveal>
            <h2 id="b-access-title" className="b-access__title">Powering possibilities.</h2>
            <div className="b-access__side">
              <p>
                We are putting Sornio in front of a small number of shopkeepers and
                accountants before release. If this is your work, we would rather
                have the objection than the praise.
              </p>
              <a className="w09-btn b-btn b-btn--ink" href="mailto:hello@sornio.example">
                Request an introduction
              </a>
              <span className="b-access__note">Address pending · this concept stores nothing</span>
            </div>
          </div>
        </section>
      </main>

      <ConceptFooter tone="b" />
    </div>
  );
}
