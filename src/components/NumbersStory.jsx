import { useEffect, useRef, useState } from 'react';
import { useInView } from '../motion/useInView';
import { Icon } from './Brand';
import { MaskedHeading } from './MaskedHeading';

const DAY_TOTAL = 4280;

/**
 * Chapter 06 — "Clarity in every number."
 *
 * A cinematic motion graphic that follows one sample sale through the
 * business: the bill is written, stock updates, the customer account
 * moves, and the day close resolves. Every figure is fictional sample
 * data and is labelled as such. Under reduced motion the complete
 * end state is shown statically.
 */
export function NumbersStory({ motionReduced = false }) {
  const [stageRef, inView] = useInView({ threshold: 0.35 });
  const [counted, setCounted] = useState(0);
  const counterRef = useRef(null);
  const displayed = motionReduced ? DAY_TOTAL : counted;

  useEffect(() => {
    if (motionReduced || !inView) return undefined;
    let frame = 0;
    const started = performance.now();
    const duration = 1100;
    const tick = (now) => {
      const progress = Math.min(1, (now - started) / duration);
      const eased = 1 - (1 - progress) ** 3;
      setCounted(Math.round(DAY_TOTAL * eased));
      if (progress < 1) frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [inView, motionReduced]);

  const playing = inView || motionReduced;

  return (
    <section id="numbers" className="numbers-chapter chapter-space" data-reveal>
      <div className="chapter-shell">
        <div className="chapter-index" data-chapter-index><span>06</span><span>Clarity in every number</span><span className="chapter-rule" /></div>
        <div className="numbers-intro">
          <div>
            <p className="micro-label">FINANCIAL VISIBILITY · IN DEVELOPMENT</p>
            <MaskedHeading as="h2" lines={[<span key="a">Clarity in</span>, <em key="b">every number.</em>]} />
          </div>
          <p className="section-lead">Sales, purchases and cash movement belong in one picture. Sornio is being designed so the end of the day explains itself.</p>
        </div>

        <div
          ref={stageRef}
          className={`sale-flow ${playing ? 'is-playing' : ''}`}
          data-testid="sale-flow"
          aria-label="Conceptual motion story: one sample sale moves through billing, stock, the customer account and the end-of-day close"
        >
          <div className="sale-flow-track" aria-hidden="true">
            <span className="sale-flow-line" />
            <span className="sale-flow-pulse" />
          </div>

          <article className="sale-station station-bill" style={{ '--station-delay': '0ms' }}>
            <span className="station-index">01 / BILL</span>
            <span className="station-icon"><Icon name="receipt" size={18} /></span>
            <strong>₹ 1,280</strong>
            <small>Sample bill written</small>
          </article>

          <article className="sale-station station-stock" style={{ '--station-delay': '650ms' }}>
            <span className="station-index">02 / STOCK</span>
            <span className="station-icon"><Icon name="stock" size={18} /></span>
            <strong className="stock-count"><span className="stock-before">18</span><span className="stock-after">17</span></strong>
            <small>Shelf count updates</small>
          </article>

          <article className="sale-station station-account" style={{ '--station-delay': '1300ms' }}>
            <span className="station-index">03 / ACCOUNT</span>
            <span className="station-icon"><Icon name="customer" size={18} /></span>
            <strong>₹ 840</strong>
            <small>Customer balance moves</small>
          </article>

          <article className="sale-station station-close" style={{ '--station-delay': '1950ms' }}>
            <span className="station-index">04 / DAY CLOSE</span>
            <span className="station-icon"><Icon name="finance" size={18} /></span>
            <strong ref={counterRef}>₹ {displayed.toLocaleString('en-IN')}</strong>
            <small>The day, in one picture</small>
          </article>

          <p className="sale-flow-note">One sale, end to end. Sample figures for illustration — Sornio is in development and these are not customer results.</p>
        </div>
      </div>
    </section>
  );
}
