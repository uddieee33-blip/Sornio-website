import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { WORKED_BILL, formatPaise } from '../data/productCapabilities';
import { ArrowIcon } from './chrome';

gsap.registerPlugin(ScrollTrigger);

/**
 * Experience B — "One transaction, an entire business."
 *
 * A cinematic, plain-language motion-graphics demonstration tracing one
 * worked illustrative sale (₹1,129.80) across six real Sornio steps:
 *   1. Customer purchases items
 *   2. Bill and tax snapshot created
 *   3. Payment allocation prepared
 *   4. Sale saved and inventory updated atomically
 *   5. Financial records reflect the transaction
 *   6. Owner sees the updated business position
 *
 * Desktop: natural sticky split composition driven by GSAP ScrollTrigger (no scroll hijacking)
 *          plus full manual click/keyboard step control.
 * Mobile:  independent crisp step selector + compact live stage + Prev/Next controls.
 * Reduced motion: every step stays fully visible and readable; state updates cleanly on click.
 */

const STEPS = [
  {
    id: 'purchase',
    short: 'Items',
    label: 'Counter scan',
    title: 'A customer picks three everyday items.',
    body: 'Scan a barcode or tap F2 to find items. Sornio checks the live shelf count and rate saved on your PC before anything is added to the bill.',
    note: 'Quantities stored in integer milli-units so weights like 2.5 kg stay exact.',
    signal: '3 lines · 6 units queued',
  },
  {
    id: 'bill',
    short: 'Bill',
    label: 'Bill prepared',
    title: 'The bill and tax split are prepared.',
    body: 'Subtotal, CGST and SGST are computed in whole paise inside the native engine. A review digest binds the exact prices and rates before you save.',
    note: 'Historical bills keep their own tax snapshot even if a rate changes next month.',
    signal: `Invoice ${WORKED_BILL.number} · ${formatPaise(WORKED_BILL.totalPaise)}`,
  },
  {
    id: 'payment',
    short: 'Payment',
    label: 'Split & credit',
    title: 'Choose how the bill will be paid.',
    body: 'The customer pays ₹600.00 in cash, ₹329.80 by UPI, and leaves ₹200.00 on their account. On saving, cash is recorded in the drawer; UPI stays unverified until matched.',
    note: 'All parts must add up to ₹1,129.80 down to the last paise.',
    signal: 'Cash ₹600 · UPI ₹329.80 · Credit ₹200',
  },
  {
    id: 'stock',
    short: 'Stock',
    label: 'Stock updated',
    title: 'The sale and stock commit together.',
    body: 'The moment the sale posts, atta drops from 18 to 16, tea from 14 to 13, and milk from 24 to 21. You never deduct stock in a second notebook.',
    note: 'If a save stops mid-way during a power cut, neither the bill nor the stock drifts.',
    signal: 'Atta −2 · Tea −1 · Milk −3',
  },
  {
    id: 'ledger',
    short: 'Books',
    label: 'Financial record',
    title: 'Every journal balances without double entry.',
    body: 'Sales revenue, output tax, drawer cash, pending UPI clearing and customer receivables record straight into six encrypted local journals.',
    note: 'Nothing is rewritten from a spreadsheet or calculated in the browser UI.',
    signal: 'Debits = Credits · ₹1,129.80',
  },
  {
    id: 'owner',
    short: 'Position',
    label: 'Business position',
    title: 'The owner sees the honest day at close.',
    body: 'Day sales move to ₹27,449.80, expected drawer cash to ₹12,000.00, pending UPI to ₹10,179.80, and customer receivables to ₹5,270.00.',
    note: 'Illustrative shop totals calculated directly from the posted sample sale.',
    signal: 'Expected drawer cash: ₹12,000.00',
  },
];

function FlowTopologySvg({ activeStep }) {
  const count = STEPS.length;
  const width = 600;
  const pad = 34;
  const span = width - pad * 2;
  const stepX = span / (count - 1);
  const progressRatio = activeStep / (count - 1);

  return (
    <div className="lp-flow-rail" aria-hidden="true">
      <svg viewBox="0 0 600 52" fill="none" preserveAspectRatio="xMidYMid meet">
        {/* Base hairline track */}
        <line
          x1={pad}
          y1="20"
          x2={width - pad}
          y2="20"
          stroke="rgba(236, 232, 224, 0.14)"
          strokeWidth="1.5"
        />
        {/* Illuminated champagne signal rail */}
        <line
          x1={pad}
          y1="20"
          x2={width - pad}
          y2="20"
          stroke="#C3A97C"
          strokeWidth="2"
          strokeDasharray={span}
          strokeDashoffset={span * (1 - progressRatio)}
          className="lp-flow-rail__active"
        />
        {STEPS.map((step, i) => {
          const cx = pad + i * stepX;
          const reached = i <= activeStep;
          const current = i === activeStep;
          return (
            <g key={step.id}>
              {current ? (
                <circle cx={cx} cy="20" r="10" fill="rgba(63, 214, 196, 0.16)" />
              ) : null}
              <circle
                cx={cx}
                cy="20"
                r={current ? 4.8 : 3.5}
                fill={reached ? '#C3A97C' : '#121110'}
                stroke={reached ? '#C3A97C' : 'rgba(236, 232, 224, 0.34)'}
                strokeWidth="1.5"
              />
              <text
                x={cx}
                y="43"
                textAnchor="middle"
                fill={current ? '#C3A97C' : reached ? '#b3aea4' : '#8f8b82'}
                fontSize="10.5"
                fontFamily="IBM Plex Mono, monospace"
                letterSpacing="0.06em"
              >
                {step.short.toUpperCase()}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function StageVisual({ activeStep }) {
  const { lines, subtotalPaise, cgstPaise, sgstPaise, totalPaise, tenders, dayPositionBefore, dayPositionAfter } =
    WORKED_BILL;

  if (activeStep === 0) {
    return (
      <div className="lp-fv">
        <div className="lp-fv__head">
          <span className="lp-mono">COUNTER QUEUE · SEARCH OR BARCODE</span>
          <span className="lp-mono lp-fv__accent">PREVIEW ONLY</span>
        </div>
        <ul className="lp-fv__rows">
          {lines.map((line) => (
            <li key={line.sku}>
              <div>
                <strong>{line.name}</strong>
                <span className="lp-mono">
                  {line.sku} · {line.stockBefore} {line.unitLabel}s on shelf
                </span>
              </div>
              <div className="lp-fv__right">
                <span className="lp-num">{formatPaise(line.unitPaise)}</span>
                <span className="lp-mono">× {line.qty}</span>
              </div>
            </li>
          ))}
        </ul>
        <div className="lp-fv__foot">
          <span>Customer attached</span>
          <span>{WORKED_BILL.customerName}</span>
        </div>
      </div>
    );
  }

  if (activeStep === 1) {
    return (
      <div className="lp-fv">
        <div className="lp-fv__head">
          <span className="lp-mono">INVOICE {WORKED_BILL.number}</span>
          <span className="lp-mono lp-fv__accent">DIGEST {WORKED_BILL.reviewDigestShort}</span>
        </div>
        <ul className="lp-fv__rows">
          {lines.map((line) => (
            <li key={line.sku}>
              <div>
                <strong>{line.name}</strong>
                <span className="lp-mono">HSN {line.hsn} · Qty {line.qty}</span>
              </div>
              <div className="lp-fv__right">
                <span className="lp-num">{formatPaise(line.totalPaise)}</span>
              </div>
            </li>
          ))}
        </ul>
        <div className="lp-fv__totals">
          <div>
            <span>Taxable subtotal</span>
            <span className="lp-num">{formatPaise(subtotalPaise)}</span>
          </div>
          <div>
            <span>CGST · 2.5% (illustrative)</span>
            <span className="lp-num">{formatPaise(cgstPaise)}</span>
          </div>
          <div>
            <span>SGST · 2.5% (illustrative)</span>
            <span className="lp-num">{formatPaise(sgstPaise)}</span>
          </div>
          <div className="is-grand">
            <span>Grand total</span>
            <span className="lp-num">{formatPaise(totalPaise)}</span>
          </div>
        </div>
      </div>
    );
  }

  if (activeStep === 3) {
    return (
      <div className="lp-fv">
        <div className="lp-fv__head">
          <span className="lp-mono">ATOMIC STOCK LEDGER</span>
          <span className="lp-mono lp-fv__accent">−6 UNITS COMMITTED</span>
        </div>
        <ul className="lp-fv__stock">
          {lines.map((line) => {
            const pctBefore = Math.round((line.stockBefore / 28) * 100);
            const pctAfter = Math.round((line.stockAfter / 28) * 100);
            return (
              <li key={line.sku}>
                <div className="lp-fv__stock-top">
                  <strong>{line.name}</strong>
                  <span className="lp-mono lp-fv__delta">
                    {line.stockBefore} → <em>{line.stockAfter}</em> (−{line.qty})
                  </span>
                </div>
                <div className="lp-fv__bar-track" aria-hidden="true">
                  <span className="lp-fv__bar-ghost" style={{ width: `${pctBefore}%` }} />
                  <span className="lp-fv__bar-fill" style={{ width: `${pctAfter}%` }} />
                </div>
              </li>
            );
          })}
        </ul>
        <div className="lp-fv__foot">
          <span>Transaction state</span>
          <span className="lp-mono">Committed with invoice</span>
        </div>
      </div>
    );
  }

  if (activeStep === 2) {
    return (
      <div className="lp-fv">
        <div className="lp-fv__head">
          <span className="lp-mono">SPLIT PAYMENT ALLOCATION</span>
          <span className="lp-mono lp-fv__accent">REMAINING ₹0.00</span>
        </div>
        <div className="lp-fv__split-bar" aria-hidden="true">
          <span style={{ flex: 60000 }} className="is-cash" />
          <span style={{ flex: 32980 }} className="is-upi" />
          <span style={{ flex: 20000 }} className="is-credit" />
        </div>
        <ul className="lp-fv__rows">
          {tenders.map((t) => (
            <li key={t.method}>
              <div>
                <strong>{t.label}</strong>
                <span className="lp-mono">
                  {t.reference ? `${t.reference} · ` : ''}
                  {t.status}
                </span>
              </div>
              <div className="lp-fv__right">
                <span className="lp-num">{formatPaise(t.amountPaise)}</span>
              </div>
            </li>
          ))}
        </ul>
        <div className="lp-fv__foot">
          <span>Allocated total</span>
          <span className="lp-num">{formatPaise(totalPaise)}</span>
        </div>
      </div>
    );
  }

  if (activeStep === 4) {
    const entries = [
      { account: 'Drawer cash', side: 'DR', amount: 60000, tag: 'Immediate' },
      { account: 'UPI clearing', side: 'DR', amount: 32980, tag: 'Unverified' },
      { account: 'Customer receivables', side: 'DR', amount: 20000, tag: 'Udhaar' },
      { account: 'Sales revenue', side: 'CR', amount: subtotalPaise, tag: 'Net sale' },
      { account: 'Output GST (CGST + SGST)', side: 'CR', amount: cgstPaise + sgstPaise, tag: 'Snapshot' },
    ];
    return (
      <div className="lp-fv">
        <div className="lp-fv__head">
          <span className="lp-mono">LOCAL DOUBLE-ENTRY JOURNALS</span>
          <span className="lp-mono lp-fv__accent">SQLCIPHER VAULT</span>
        </div>
        <div className="lp-fv__journal">
          {entries.map((entry) => (
            <div key={entry.account} className={`lp-fv__jrow is-${entry.side.toLowerCase()}`}>
              <span className="lp-mono lp-fv__side">{entry.side}</span>
              <span className="lp-fv__acc">
                {entry.account}
                <small>{entry.tag}</small>
              </span>
              <span className="lp-num">{formatPaise(entry.amount)}</span>
            </div>
          ))}
        </div>
        <div className="lp-fv__foot">
          <span>Journal check</span>
          <span className="lp-mono">DR ₹1,129.80 = CR ₹1,129.80</span>
        </div>
      </div>
    );
  }

  const metrics = [
    {
      label: 'Net sales today',
      before: dayPositionBefore.salesPaise,
      after: dayPositionAfter.salesPaise,
      delta: `+${formatPaise(totalPaise)}`,
    },
    {
      label: 'Expected drawer cash',
      before: dayPositionBefore.drawerCashPaise,
      after: dayPositionAfter.drawerCashPaise,
      delta: '+₹600.00',
    },
    {
      label: 'Pending UPI to match',
      before: dayPositionBefore.pendingUpiPaise,
      after: dayPositionAfter.pendingUpiPaise,
      delta: '+₹329.80',
    },
    {
      label: 'Customer udhaar due',
      before: dayPositionBefore.receivablesPaise,
      after: dayPositionAfter.receivablesPaise,
      delta: '+₹200.00',
    },
  ];

  return (
    <div className="lp-fv">
      <div className="lp-fv__head">
        <span className="lp-mono">OWNER POSITION · 19:40 IST</span>
        <span className="lp-mono lp-fv__accent">READ FROM JOURNALS</span>
      </div>
      <div className="lp-fv__kpis">
        {metrics.map((m) => (
          <div key={m.label} className="lp-fv__kpi">
            <span className="lp-fv__kpi-label">{m.label}</span>
            <strong className="lp-num lp-fv__kpi-val">{formatPaise(m.after)}</strong>
            <span className="lp-mono lp-fv__kpi-delta">
              was {formatPaise(m.before)} · <em>{m.delta}</em>
            </span>
          </div>
        ))}
      </div>
      <div className="lp-fv__foot">
        <span>Illustrative day totals</span>
        <span className="lp-mono">Sample data only</span>
      </div>
    </div>
  );
}

export function TransactionFlow({ reducedMotion = false }) {
  const sectionRef = useRef(null);
  const stepRefs = useRef([]);
  const panelRef = useRef(null);
  const manualLockRef = useRef(false);
  const lockTimerRef = useRef(0);
  const [activeStep, setActiveStep] = useState(0);

  const selectStep = (next) => {
    manualLockRef.current = true;
    window.clearTimeout(lockTimerRef.current);
    lockTimerRef.current = window.setTimeout(() => {
      manualLockRef.current = false;
    }, 900);
    setActiveStep(next);
  };

  useEffect(() => () => window.clearTimeout(lockTimerRef.current), []);

  // Sync sticky right-hand stage with natural scroll position on desktop only
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reducedMotion) return undefined;
    if (typeof window === 'undefined') return undefined;

    const mm = gsap.matchMedia();
    mm.add('(min-width: 961px)', () => {
      stepRefs.current.forEach((el, index) => {
        if (!el) return;
        ScrollTrigger.create({
          trigger: el,
          start: 'top 56%',
          end: 'bottom 44%',
          onEnter: () => {
            if (!manualLockRef.current) setActiveStep(index);
          },
          onEnterBack: () => {
            if (!manualLockRef.current) setActiveStep(index);
          },
        });
      });
    });

    return () => mm.revert();
  }, [reducedMotion]);

  // Crisp subtle transition inside the live visual panel when step changes
  useEffect(() => {
    const panel = panelRef.current;
    if (!panel || reducedMotion) return;
    gsap.fromTo(
      panel,
      { opacity: 0.35, y: 8 },
      { opacity: 1, y: 0, duration: 0.32, ease: 'power2.out', overwrite: 'auto', clearProps: 'transform,opacity' },
    );
  }, [activeStep, reducedMotion]);

  const current = STEPS[activeStep];

  return (
    <section
      ref={sectionRef}
      className="lp-flow"
      id="workflow"
      aria-labelledby="lp-flow-heading"
      data-testid="transaction-flow"
      data-active-step={activeStep}
    >
      <div className="lp-wrap">
        <header className="lp-head lp-head--wide" data-lp-reveal>
          <span className="lp-eyebrow">Connected operations</span>
          <h2 id="lp-flow-heading" className="lp-h2">
            One transaction,
            <span className="lp-h2__soft"> an entire business updated.</span>
          </h2>
          <p className="lp-lede">
            Follow a single ₹1,129.80 illustrative sale from counter scan to closing drawer. In
            Sornio, billing, stock, customer credit and accounts are never separate files.
          </p>
        </header>

        {/* Independent compact step selector for mobile / tablet (and quick jump on keyboard) */}
        <div className="lp-flow-mobile-tabs" role="tablist" aria-label="Transaction workflow steps">
          {STEPS.map((step, index) => (
            <button
              key={step.id}
              type="button"
              role="tab"
              aria-selected={activeStep === index}
              className={`lp-flow-pill ${activeStep === index ? 'is-active' : ''}`}
              onClick={() => selectStep(index)}
            >
              <span className="lp-mono">{index + 1}</span>
              <span>{step.short}</span>
            </button>
          ))}
        </div>

        <div className="lp-flow__grid">
          {/* Desktop natural-scroll narrative steps (all readable under reduced motion) */}
          <ol className="lp-flow__steps">
            {STEPS.map((step, index) => {
              const isCurrent = activeStep === index;
              return (
                <li
                  key={step.id}
                  ref={(node) => {
                    stepRefs.current[index] = node;
                  }}
                  className={`lp-flow__step ${isCurrent ? 'is-active' : ''}`}
                >
                  <button
                    type="button"
                    className="lp-flow__step-btn"
                    aria-current={isCurrent ? 'step' : undefined}
                    onClick={() => selectStep(index)}
                  >
                    <span className="lp-mono lp-flow__step-label">
                      Step {index + 1} · {step.label}
                    </span>
                    <h3 className="lp-flow__step-title">{step.title}</h3>
                  </button>
                  {/* W12.6 · Only the selected step explains itself.
                      W12.5 printed all six headings, all six paragraphs and all
                      six engineering notes at once — 1,827px of prose beside one
                      sticky panel, which is a document, not a step-through. The
                      unselected steps keep their heading and label so the
                      sequence stays scannable and keyboard reachable.
                      The detail is a sibling of the button, never a child: a
                      disclosure nested inside a button is an invalid control
                      and axe flags it as nested-interactive. */}
                  <div className="lp-flow__step-detail" hidden={!isCurrent}>
                    <p className="lp-flow__step-body">{step.body}</p>
                    <details className="lp-flow__step-more">
                      <summary>Implementation note</summary>
                      <p className="lp-flow__step-note">{step.note}</p>
                    </details>
                  </div>
                </li>
              );
            })}
          </ol>

          {/* Sticky live motion-graphics stage */}
          <div className="lp-flow__stage-col">
            <div className="lp-flow__stage">
              <div className="lp-flow__stage-top">
                <span className="lp-mono lp-flow__badge">
                  STEP {activeStep + 1} OF {STEPS.length} · {current.label.toUpperCase()}
                </span>
                <span className="lp-mono lp-flow__signal">{current.signal}</span>
              </div>

              <FlowTopologySvg activeStep={activeStep} />

              {/* Mobile-visible active step explanation directly above the card */}
              <div className="lp-flow__mobile-copy">
                <h3>{current.title}</h3>
                <p>{current.body}</p>
              </div>

              <div className="lp-flow__stage-body" ref={panelRef} aria-live="polite">
                <StageVisual activeStep={activeStep} />
              </div>

              <div className="lp-flow__controls">
                <button
                  type="button"
                  className="lp-btn-quiet"
                  disabled={activeStep === 0}
                  onClick={() => selectStep((s) => Math.max(0, s - 1))}
                >
                  <ArrowIcon size={14} direction="left" />
                  Previous
                </button>
                <span className="lp-flow__disc">Illustrative simulation · No live payment processing</span>
                <button
                  type="button"
                  className="lp-btn-quiet"
                  disabled={activeStep === STEPS.length - 1}
                  onClick={() => selectStep((s) => Math.min(STEPS.length - 1, s + 1))}
                >
                  Next
                  <ArrowIcon size={14} direction="right" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
