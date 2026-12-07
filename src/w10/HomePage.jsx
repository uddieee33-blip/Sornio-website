import { WORKED_BILL, formatPaise, PRODUCT_LINEAGE } from '../data/productCapabilities';
import { HeroTransactionStage } from './HeroTransactionStage';
import { ProductShowcase } from './ProductShowcase';
import { TransactionFlow } from './TransactionFlow';
import { AppLink, ArrowIcon, SornioMark } from './chrome';

const SCALE_FACTS = [
  { figure: 'Offline', label: 'Works without internet', detail: 'Encrypted local database on your PC' },
  { figure: '1 paise', label: 'Exact money math', detail: 'Integer calculation, zero rounding drift' },
  { figure: '4 tenders', label: 'Split on one bill', detail: 'Cash, UPI, card and customer credit' },
  { figure: '6 journals', label: 'One set of books', detail: 'Every report reads posted records' },
];

const INDIAN_WORKFLOWS = [
  {
    title: 'Cash, UPI, card and udhaar on one bill',
    body: 'Regular buyers often pay part in cash, scan UPI for part, and put the balance on their account. Sornio splits a single bill cleanly and links the credit straight to the customer’s khata.',
  },
  {
    title: 'Per-item GST rates & untouched past bills',
    body: 'Track HSN/SAC codes, CGST, SGST, IGST, cess, inclusive or exclusive pricing, and item discounts. Past invoices store their own snapshot so a later rate change never edits last month’s records.',
  },
  {
    title: 'Loose goods sold by weight or packet',
    body: 'Whether you sell 2.5 kg of rice or three cartons of milk, Sornio stores quantities to a thousandth of a unit so shelf stock reflects real counter sales.',
  },
  {
    title: 'Honest digital payment tracking',
    body: 'An offline counter cannot automatically verify a bank credit. UPI and card references stay clearly marked unverified until you confirm them against your bank statement.',
  },
  {
    title: 'Regional language foundations',
    body: 'English and full Assamese (with local numerals and bundled fonts) pass installed Windows verification. Additional Indian languages are actively being built.',
  },
  {
    title: 'Everyday counter hardware path',
    body: 'Built around standard 58 mm and 80 mm Windows thermal printers, USB keyboard-wedge barcode scanners, and printer-driven cash drawers. Physical shop-bench testing is pending.',
  },
];

const CONTINUITY_ITEMS = [
  {
    title: 'Installs and opens completely offline',
    status: 'Windows CI verified',
    body: 'The Windows desktop build bundles an offline runtime and runs cold with Wi-Fi turned off. Your counter never freezes waiting for a remote server.',
  },
  {
    title: 'Encrypted at rest on your computer',
    status: 'Windows CI verified',
    body: 'Every invoice, stock item and balance lives inside a SQLCipher-encrypted database. The device key stays in Windows Credential Manager rather than plain text.',
  },
  {
    title: 'Safe when the power cuts mid-bill',
    status: 'Windows CI verified',
    body: 'A durable cashier checkpoint keeps an interrupted sale from double-posting or vanishing when your PC restarts. Retrying the same request replays the saved bill instead of charging twice.',
  },
  {
    title: 'Encrypted backups and clean upgrades',
    status: 'USB bench QA pending',
    body: 'Export a checksummed, encrypted backup file and preview its record counts before restoring. Upgrades preserve your vault and refuse accidental downgrades.',
  },
];

function ReceiptSpecimen() {
  return (
    <aside className="lp-receipt" aria-label="Illustrative Sornio receipt specimen" data-lp-reveal data-lp-delay="0.08">
      <div className="lp-receipt__head">
        <div>
          <span className="lp-mono lp-receipt__kicker">ILLUSTRATIVE RECEIPT · 80 MM FORMAT</span>
          <h3 className="lp-receipt__store">{WORKED_BILL.shopName}</h3>
        </div>
        <span className="lp-mono lp-receipt__num">{WORKED_BILL.number}</span>
      </div>

      <p className="lp-mono lp-receipt__time">{WORKED_BILL.dateLabel} · Sample figures</p>

      <ul className="lp-receipt__lines">
        {WORKED_BILL.lines.map((line) => (
          <li key={line.sku}>
            <span>
              <strong>{line.name}</strong>
              <small className="lp-mono">
                HSN {line.hsn} · {line.qty} × {formatPaise(line.unitPaise)}
              </small>
            </span>
            <span className="lp-num">{formatPaise(line.totalPaise)}</span>
          </li>
        ))}
      </ul>

      <div className="lp-receipt__calc">
        <div>
          <span>Taxable subtotal</span>
          <span className="lp-num">{formatPaise(WORKED_BILL.subtotalPaise)}</span>
        </div>
        <div>
          <span>CGST · 2.5%</span>
          <span className="lp-num">{formatPaise(WORKED_BILL.cgstPaise)}</span>
        </div>
        <div>
          <span>SGST · 2.5%</span>
          <span className="lp-num">{formatPaise(WORKED_BILL.sgstPaise)}</span>
        </div>
        <div className="is-total">
          <span>Saved total</span>
          <span className="lp-num">{formatPaise(WORKED_BILL.totalPaise)}</span>
        </div>
      </div>

      <div className="lp-receipt__tenders">
        <span className="lp-mono lp-receipt__subhead">Payment recorded</span>
        {WORKED_BILL.tenders.map((t) => (
          <div key={t.method}>
            <span>
              {t.label}
              {t.method === 'upi' ? <small> (unverified)</small> : null}
              {t.method === 'credit' ? <small> ({WORKED_BILL.customerName})</small> : null}
            </span>
            <span className="lp-num">{formatPaise(t.amountPaise)}</span>
          </div>
        ))}
      </div>

      <div className="lp-receipt__disclaimer">
        <p>Local sales receipt. GST tax-invoice compliance is not claimed.</p>
        <span>
          Exact disclaimer printed by the desktop app today (<code>SavedInvoice.tsx</code>) pending
          chartered accountant format sign-off.
        </span>
      </div>
    </aside>
  );
}

export function HomePage({ reducedMotion = false, onNavigate }) {
  return (
    <main id="content">
      {/* ---------- 1. OPENING STATEMENT (Experience A) ---------- */}
      <section className="lp-hero" id="top" aria-labelledby="lp-hero-title">
        <div className="lp-hero__glow" aria-hidden="true" />
        <div className="lp-wrap lp-hero__grid">
          <div className="lp-hero__copy">
            <p className="lp-hero__status" data-lp-hero>
              <span className="lp-status">
                <i aria-hidden="true" />
                In development · Windows first
              </span>
            </p>

            <h1 id="lp-hero-title" className="lp-hero__title" data-lp-hero>
              Powering
              <span>possibilities.</span>
            </h1>

            <p className="lp-hero__lede" data-lp-hero>
              Sornio is offline-first retail software for Indian shops. It keeps every bill, shelf
              count, split payment and customer balance in one encrypted workspace on your PC, so
              the day adds up cleanly.
            </p>

            <div className="lp-hero__actions" data-lp-hero>
              <a className="lp-btn lp-btn--teal" href="#product">
                See the product
                <ArrowIcon size={16} />
              </a>
              <AppLink className="lp-hero__quiet" href="/downloads" onNavigate={onNavigate}>
                Request early access
              </AppLink>
            </div>

            <p className="lp-hero__foot" data-lp-hero>
              No installer is published yet. Early access is a direct introduction, not a download.
            </p>
          </div>

          <div className="lp-hero__visual" data-lp-hero>
            <HeroTransactionStage reducedMotion={reducedMotion} />
          </div>
        </div>
        <div className="lp-wrap">
          <div className="lp-hairline" data-lp-line aria-hidden="true" />
        </div>
      </section>

      {/* ---------- 2. QUIET LEDGER STRIP ---------- */}
      <section className="lp-strip" aria-label="Core engineering facts">
        <div className="lp-wrap">
          <dl className="lp-strip__grid" data-lp-reveal>
            {SCALE_FACTS.map((item) => (
              <div key={item.label} className="lp-strip__item">
                <dt className="lp-num lp-strip__num">{item.figure}</dt>
                <dd className="lp-strip__label">
                  <strong>{item.label}</strong>
                  <span>{item.detail}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ---------- 3. THE PRODUCT IN FOCUS (Experience C) ---------- */}
      <ProductShowcase reducedMotion={reducedMotion} onNavigate={onNavigate} />

      {/* ---------- 4. ONE TRANSACTION, AN ENTIRE BUSINESS (Experience B) ---------- */}
      <TransactionFlow reducedMotion={reducedMotion} />

      {/* ---------- 5. CLOSE-OF-DAY TYPOGRAPHIC BREATH ---------- */}
      <section className="lp-close" aria-label="End of day statement">
        <div className="lp-wrap lp-close__inner" data-lp-reveal>
          <p className="lp-mono lp-close__time">19:40 IST</p>
          <p className="lp-close__line">
            One bill is easy. A full day of them, closed cleanly, is the point.
          </p>
        </div>
      </section>

      {/* ---------- 6. BUILT FOR INDIAN RETAIL ---------- */}
      <section className="lp-india" id="indian-retail" aria-labelledby="lp-india-heading">
        <div className="lp-wrap">
          <header className="lp-head" data-lp-reveal>
            <span className="lp-eyebrow">Built for Indian retail</span>
            <h2 id="lp-india-heading" className="lp-h2">
              Designed for how real counters
              <span className="lp-h2__soft"> actually collect money.</span>
            </h2>
            <p className="lp-lede">
              Part cash, part UPI, regular udhaar accounts, GST rate snapshots and loose stock by
              weight. Built around ordinary shop work, with clear boundaries where legal review is
              still ahead.
            </p>
          </header>

          <div className="lp-india__split">
            <ul className="lp-india__list" data-lp-reveal>
              {INDIAN_WORKFLOWS.map((item) => (
                <li key={item.title}>
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </li>
              ))}
            </ul>

            <ReceiptSpecimen />
          </div>
        </div>
      </section>

      {/* ---------- 7. BUSINESS CONTINUITY ---------- */}
      <section className="lp-continuity" id="reliability" aria-labelledby="lp-rel-heading">
        <div className="lp-wrap">
          <div className="lp-continuity__grid">
            <div className="lp-continuity__copy" data-lp-reveal>
              <span className="lp-eyebrow">Business continuity</span>
              <h2 id="lp-rel-heading" className="lp-h2">
                Your counter keeps working
                <span className="lp-h2__soft"> when the network stops.</span>
              </h2>
              <p className="lp-lede">
                Most shop software treats your PC like a thin browser tab. Sornio runs a native
                encrypted engine locally on Windows, so unstable internet never stops a queue at
                your counter.
              </p>
              <div className="lp-continuity__action">
                <AppLink className="lp-text-link" href="/reliability" onNavigate={onNavigate}>
                  Read the full verification record <ArrowIcon size={15} />
                </AppLink>
              </div>
            </div>

            <ul className="lp-register" data-lp-reveal data-lp-delay="0.08">
              {CONTINUITY_ITEMS.map((item) => (
                <li key={item.title} className="lp-register__row">
                  <div className="lp-register__head">
                    <h3>{item.title}</h3>
                    <span className="lp-mono lp-register__tag">{item.status}</span>
                  </div>
                  <p>{item.body}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="lp-honesty-bar" data-lp-reveal>
            <span className="lp-mono lp-honesty-bar__label">EVIDENCE BOUNDARY</span>
            <p>
              Verified against native Windows CI runs on <code>main</code> (
              <code>{PRODUCT_LINEAGE.main.shortSha}</code>, run{' '}
              <code>{PRODUCT_LINEAGE.main.windowsRunId}</code>). Physical shop hardware (printers,
              scanners, USB drives), commercial code signing and statutory GST format certification
              are not yet completed.
            </p>
          </div>
        </div>
      </section>

      {/* ---------- 8. FINAL STATEMENT ---------- */}
      <section className="lp-closing" id="early-access" aria-labelledby="lp-closing-heading">
        <div className="lp-wrap lp-closing__inner" data-lp-reveal>
          <div>
            <h2 id="lp-closing-heading" className="lp-closing__title">
              Powering possibilities.
            </h2>
            <p className="lp-closing__lede">
              We are walking a small number of shopkeepers and accountants through Sornio before
              public release. If you run a counter and want software that treats every rupee
              seriously, we would value your feedback.
            </p>
          </div>
          <div className="lp-closing__side">
            <AppLink className="lp-btn lp-btn--light" href="/downloads" onNavigate={onNavigate}>
              Request early access
              <SornioMark size={15} />
            </AppLink>
            <AppLink className="lp-text-link" href="/product" onNavigate={onNavigate}>
              Explore the product <ArrowIcon size={15} />
            </AppLink>
            <p className="lp-closing__note">
              No public download yet. Windows 10/11 (64-bit) is the first planned release.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
