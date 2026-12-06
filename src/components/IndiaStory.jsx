import { SornioMark } from './Brand';
import { MaskedHeading } from './MaskedHeading';

const commitments = [
  ['GST workflows', 'Tax invoices and GSTIN details are part of the intended scope. No compliance outcome is claimed before implementation and review.'],
  ['UPI payments', 'Everyday payment methods are part of the design direction for Indian counters. Exact support will be confirmed before release.'],
  ['Credit & udhaar', 'Customer credit and running accounts are real small-business needs the product is being shaped around.'],
  ['Indian languages', 'The interface direction respects the languages business is actually conducted in. Availability will be confirmed before release.'],
];

function resetTilt(event) {
  event.currentTarget.style.setProperty('--tilt-x', '0deg');
  event.currentTarget.style.setProperty('--tilt-y', '0deg');
}

function pointerTilt(event) {
  if (event.pointerType !== 'mouse') return;
  const bounds = event.currentTarget.getBoundingClientRect();
  const x = (event.clientX - bounds.left) / bounds.width - 0.5;
  const y = (event.clientY - bounds.top) / bounds.height - 0.5;
  event.currentTarget.style.setProperty('--tilt-x', `${(-y * 2.6).toFixed(2)}deg`);
  event.currentTarget.style.setProperty('--tilt-y', `${(x * 3.2).toFixed(2)}deg`);
}

/**
 * Chapter 07 — "Designed for Indian businesses."
 *
 * Presents the product's relevance to Indian retail — GST-related
 * workflows, UPI payments, credit relationships and Indian languages —
 * strictly as intended scope in development. The invoice shown is an
 * original concept, not a released screen or a compliance claim.
 */
export function IndiaStory() {
  return (
    <section id="india" className="india-chapter chapter-space" data-reveal>
      <div className="chapter-shell">
        <div className="chapter-index" data-chapter-index><span>07</span><span>Designed for Indian businesses</span><span className="chapter-rule" /></div>
        <div className="india-intro">
          <div>
            <p className="micro-label">BUILT FOR THE WAY INDIA TRADES</p>
            <MaskedHeading as="h2" lines={[<span key="a">Designed for</span>, <em key="b">Indian businesses.</em>]} />
          </div>
          <p className="section-lead">Sornio is being shaped around the realities of Indian retail: GST paperwork, UPI payments, and credit relationships that run on trust.</p>
        </div>

        <div className="india-composition">
          <figure
            className="gst-invoice"
            data-parallax="0.05"
            onPointerMove={pointerTilt}
            onPointerLeave={resetTilt}
            aria-label="Conceptual GST tax invoice illustration with fictional sample figures"
          >
            <div className="invoice-head">
              <span className="invoice-mark"><SornioMark size={18} /></span>
              <div>
                <strong>Tax Invoice</strong>
                <small>CONCEPT · SAMPLE STORE</small>
              </div>
              <span className="invoice-status">DRAFT CONCEPT</span>
            </div>
            <dl className="invoice-meta">
              <div><dt>GSTIN</dt><dd>03XXXXX0000X1Z5</dd></div>
              <div><dt>INVOICE NO.</dt><dd>S-0042 · SAMPLE</dd></div>
              <div><dt>DATE</dt><dd>21 OCT · SAMPLE</dd></div>
            </dl>
            <ul className="invoice-lines">
              <li><span>Bajra flour · 1 kg</span><b>₹ 96</b></li>
              <li><span>Steel tiffin · 3 tier</span><b>₹ 780</b></li>
              <li><span>Cycle light · USB</span><b>₹ 1,250</b></li>
            </ul>
            <dl className="invoice-tax">
              <div><dt>CGST · 9%</dt><dd>₹ 96</dd></div>
              <div><dt>SGST · 9%</dt><dd>₹ 96</dd></div>
              <div className="invoice-total"><dt>Total · sample</dt><dd>₹ 2,318</dd></div>
            </dl>
            <figcaption className="invoice-caption">Conceptual invoice · fictional sample figures · intended scope, not released software</figcaption>
          </figure>

          <div className="india-commitments">
            {commitments.map(([title, copy], index) => (
              <article className="india-commitment" key={title}>
                <span className="commitment-index">0{index + 1}</span>
                <h3>{title}</h3>
                <p>{copy}</p>
                <span className="building-label"><i />IN DEVELOPMENT</span>
              </article>
            ))}
          </div>
        </div>

        <p className="india-footnote"><SornioMark size={15} /> Grounded in the practical rhythms of independent retail — from the counter to the close of the day.</p>
      </div>
    </section>
  );
}
