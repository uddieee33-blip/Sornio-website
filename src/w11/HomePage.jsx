import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import FocusFrame from './FocusFrame';
import { TransactionFlow } from '../w10/TransactionFlow';
import { AppLink } from '../w10/chrome';
import './home.css';

gsap.registerPlugin(ScrollTrigger);
const OperationsModel = lazy(() => import('./OperationsModel'));

/* The five movements of one working day. These names are the same vocabulary
   the product uses for its own records, so the homepage introduces nothing a
   visitor will not meet again inside the application. */
const movements = [
  ['01', 'A sale', 'From the first item to the saved bill, the details stay together.'],
  ['02', 'The stock', 'The transaction and its inventory movement are one act, not two.'],
  ['03', 'The customer', 'A running balance gives a familiar relationship a clear record.'],
  ['04', 'The payment', 'Cash, UPI and credit settle against one bill without guesswork.'],
  ['05', 'The records', 'A clearer view of the day begins with connected records.'],
];

/* Sornio is deliberately founded on retail and says so. Breadth is stated as a
   scope ledger — what exists, what is planned, what is not claimed — rather
   than as a carousel of industries the product does not serve. */
const scope = [
  ['01', 'Indian retail', 'Built and tested', 'The counter, stock, credit and closing workflows in the captures above are the real thing, at the R27 preview stage.'],
  ['02', 'Other retail formats', 'Planned', 'Hardware, apparel and electronics are directions we intend to support. No sector-specific workflow is announced yet.'],
  ['03', 'Other sectors', 'Not claimed', 'Sornio is a retail business system first. We would rather say nothing than imply a capability we have not built.'],
];

function Model({ reducedMotion }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setVisible(true); observer.disconnect(); } }, { rootMargin: '400px' });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return <div ref={ref} className="w11-model" role="img" aria-label="An abstract study of connected business records">
    {/*
      * W12.6 · the static state is a rendered poster, not a diagram.
      *
      * W11/W12.5 drew three skewed bars as the no-WebGL state. That was abstract
      * enough to be meaningless, and after the identity pass it read as the
      * retired three-bar brand mark: on a phone, with software rendering, the
      * first thing a visitor saw in this chapter was the old logo blown up to
      * 340 px. These posters are captured from the live canvas by
      * scripts/render-operations-poster.mjs, so the fallback, the reduced-motion
      * state and the live canvas show the same object, and regenerate together
      * if the geometry changes.
      */}
    <picture>
      <source media="(max-width: 520px)" srcSet="/w11/operations-poster-phone.webp" />
      <source media="(max-width: 900px)" srcSet="/w11/operations-poster-tablet.webp" />
      <img
        className="w11-model__poster"
        src="/w11/operations-poster-desktop.webp"
        alt=""
        decoding="async"
        aria-hidden="true"
      />
    </picture>
    {visible && !reducedMotion && <Suspense fallback={null}><OperationsModel /></Suspense>}
  </div>;
}

export function HomePage({ reducedMotion = false, onNavigate }) {
  const root = useRef(null);
  useEffect(() => {
    if (reducedMotion) return undefined;
    const mm = gsap.matchMedia();
    mm.add('(min-width: 769px) and (prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.to('.w11-hero__image', { yPercent: -12, rotateX: 2, ease: 'none', scrollTrigger: { trigger: '.w11-hero', start: 'top top', end: 'bottom top', scrub: true } });
        gsap.to('.w11-hero__copy', { yPercent: 18, ease: 'none', scrollTrigger: { trigger: '.w11-hero', start: 'top top', end: 'bottom top', scrub: true } });
        gsap.to('.w11-hero__number', { yPercent: -30, ease: 'none', scrollTrigger: { trigger: '.w11-hero', start: 'top top', end: 'bottom top', scrub: true } });
        gsap.fromTo('.w11-lines .w11-line-mask > span', { yPercent: 105 }, { yPercent: 0, stagger: .17, ease: 'power3.out', scrollTrigger: { trigger: '.w11-lines', start: 'top 80%', end: 'bottom 55%', scrub: 1 } });
        // The plate is a window onto the application; a scrubbed scale made the
        // capture sit inside its own frame like a letterboxed screenshot. Its
        // opening move is now a single short settle, not a scroll-linked zoom.
        //
        // W12.7 · the settle no longer animates opacity. It began at 0.72 for as
        // long as the plate sat below the fold, and 72% of #b3aea4 on #191715 is
        // 4.48:1 — an AA failure on the capture's own title bar, on the one plate
        // the page offers as evidence. Motion here is a 26px rise; the evidence
        // is never dimmed to stage it.
        gsap.fromTo('.w11-plate', { y: 26 }, { y: 0, duration: 0.7, ease: 'power2.out', scrollTrigger: { trigger: '.w11-plate', start: 'top 88%', toggleActions: 'play none none none', once: true } });
      }, root);
      return () => ctx.revert();
    });
    return () => mm.revert();
  }, [reducedMotion]);

  /*
   * W12.6 reduction (see docs/reviews/W12-6-REDUCTION.md).
   *
   * W12.5's homepage was 12,729px at 1440 and showed the same four product
   * captures four separate times — a hero plate, a "focus frame", the tabbed
   * showcase and an illustrative transaction flow — each with its own
   * scroll controller and its own loading cost. It also explained the same
   * idea twice in a row ("A lot happens in a day" then "Many moving parts"),
   * and ended in a sector carousel of five industries the product does not
   * serve. The order below is the sequence a reader actually needs: what it
   * is, why it is connected, what it looks like, what one day does, where it
   * goes next.
   */
  return <main id="content" ref={root} className="w11-home">
    <section className="w11-hero" aria-labelledby="w11-title">
      <div className="w11-hero__number" aria-hidden="true">S</div>
      <div className="w11-wrap w11-hero__inner">
        <div className="w11-hero__copy"><p className="w11-kicker">A more considered way to do business</p><h1 id="w11-title">Powering<br/><em>possibilities.</em></h1><p className="w11-hero__lede">The details of a business are never small. Sornio brings them together, so you can see the bigger picture.</p><div className="w11-actions"><a href="#experience" className="w11-button">Explore Sornio <span aria-hidden="true">↗</span></a><AppLink href="/downloads" onNavigate={onNavigate} className="w11-link">Early access</AppLink></div><p className="w11-availability">In development · Windows first · No public installer yet</p></div>
        <div className="w11-hero__image"><div className="w11-hero__image-inner"><picture><source srcSet="/product/captures/overview-dark.webp" type="image/webp" /><img src="/product/captures/overview-dark.png" alt="Sornio overview interface with illustrative test data" width="1365" height="1000" fetchPriority="high" /></picture></div><div className="w11-hero__caption"><span>The Sornio workspace</span><span>R27 capture preview</span></div></div>
      </div><div className="w11-hero__bottom w11-wrap"><span>Designed for the work behind the work</span><span>Scroll to explore ↓</span></div>
    </section>

    {/* One editorial chapter, both halves of the old pair. The sculpture is the
        signature, but it is now a room the page passes through rather than a
        section that stops it. */}
    <section className="w11-connected" aria-labelledby="w11-connected-title">
      <div className="w11-wrap w11-connected__inner">
        <div className="w11-connected__copy">
          <p className="w11-kicker">The world of business</p>
          <h2 id="w11-connected-title">Many moving parts.<br/><em>One picture.</em></h2>
          <p className="w11-lines">
            <span className="w11-line-mask"><span>Every sale has a story.</span></span>
            <span className="w11-line-mask"><span>Every detail has a place.</span></span>
            <span className="w11-line-mask"><span>Every day should add up.</span></span>
          </p>
          <p>Stock moves. Payments arrive in different ways. Customers return. A sale touches inventory, payments and records; Sornio is designed around that continuity.</p>
          <span className="w11-note">An abstract study of connected operations</span>
        </div>
        <Model reducedMotion={reducedMotion}/>
      </div>
    </section>

    {/* The single place the website presents product evidence. */}
    <section className="w11-product-intro w11-wrap" id="experience" aria-labelledby="w11-experience-title">
      <div className="w11-section-heading">
        <p className="w11-kicker">Experience Sornio</p>
        <h2 id="w11-experience-title">Closer to the<br/><em>work itself.</em></h2>
        <p>Thoughtful tools for the moments that make up a working day. Every plate below is a capture of the running desktop application.</p>
      </div>
      <figure className="w11-plate">
        <div className="w11-plate__bar">
          <span className="w11-plate__dots" aria-hidden="true"><i /><i /><i /></span>
          <span className="w11-plate__title">Counter · local cashier</span>
          <span className="w11-plate__rev">R27</span>
        </div>
        <div className="w11-product-image"><img loading="lazy" src="/product/captures/counter-dark.png" width="1365" height="1000" alt="Sornio counter interface with illustrative test data" /></div>
        <figcaption className="w11-plate__caption">
          <span>The counter, mid-sale</span>
          <span>R27 interface capture · synthetic test data · not a native Windows screenshot</span>
        </figcaption>
      </figure>
    </section>
    <FocusFrame reducedMotion={reducedMotion}/>

    {/* One day, told as five movements that resolve into a single record. */}
    <section className="w11-workflows w11-wrap" aria-labelledby="w11-workflows-title">
      <div className="w11-workflows__intro">
        <p className="w11-kicker">Operational clarity</p>
        <h2 id="w11-workflows-title">One day.<br/><em>Connected.</em></h2>
        <p>Follow the thread from a sale to the records that help make sense of it. Below, the same day as a single illustrative bill.</p>
      </div>
      <ol className="w11-movements">
        {movements.map(([n, title, body]) => (
          <li className="w11-movements__row" key={n}>
            <span className="w11-movements__index">{n}</span>
            <h3>{title}</h3>
            <p>{body}</p>
          </li>
        ))}
      </ol>
    </section>
    <TransactionFlow reducedMotion={reducedMotion}/>

    {/* Where it goes next: a scope ledger, not an industry directory. */}
    <section className="w11-scope" aria-labelledby="w11-scope-title">
      <div className="w11-wrap w11-scope__head">
        <div>
          <p className="w11-kicker">Built around business</p>
          <h2 id="w11-scope-title">Different businesses.<br/><em>Shared ambition.</em></h2>
        </div>
        <p className="w11-scope__intro">
          Our first workflows are built around Indian retail, because that is where the product has
          actually been tested. The wider ambition is a business operating system that can grow into
          other kinds of shop. Below is exactly where that stands.
        </p>
      </div>
      <div className="w11-wrap">
        <ol className="w11-scope__ledger">
          {scope.map(([n, name, state, note]) => (
            <li key={n} className="w11-scope__row">
              <span className="w11-scope__index">{n}</span>
              <h3>{name}</h3>
              <span className={`w11-scope__state is-${state.toLowerCase().replace(/\s+/g, '-')}`}>{state}</span>
              <p>{note}</p>
            </li>
          ))}
        </ol>
        <div className="w11-scope__actions">
          <p className="w11-note">Sornio is in development. Nothing here is a release commitment.</p>
          <AppLink href="/product" onNavigate={onNavigate} className="w11-text-link">See all eight work areas <span aria-hidden="true">↗</span></AppLink>
        </div>
      </div>
    </section>

    <section className="w11-finale" aria-labelledby="w11-finale-title">
      <div className="w11-wrap">
        <p className="w11-kicker">Sornio · In motion</p>
        <h2 id="w11-finale-title">Powering<br/><em>possibilities.</em></h2>
        <div className="w11-finale__bottom"><p>For the ambition behind every business.</p><AppLink href="/downloads" onNavigate={onNavigate} className="w11-button w11-button--light">Request early access <span aria-hidden="true">↗</span></AppLink></div>
        <p className="w11-note">Sornio is in development. Early access is an introduction, not a download.</p>
      </div>
    </section>
  </main>;
}
