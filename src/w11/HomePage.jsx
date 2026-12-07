import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ProductShowcase } from '../w10/ProductShowcase';
import { TransactionFlow } from '../w10/TransactionFlow';
import FocusFrame from './FocusFrame';
import { AppLink } from '../w10/chrome';
import './home.css';

gsap.registerPlugin(ScrollTrigger);
const OperationsModel = lazy(() => import('./OperationsModel'));
const sectors = [
  { name: 'Retail', line: 'A clearer view of the day.', note: 'The first product workflows are being built around Indian retail.' },
  { name: 'Hardware', line: 'For the details that add up.', note: 'A future direction. Sector-specific workflows are not yet announced.' },
  { name: 'Apparel', line: 'Made for businesses in motion.', note: 'A future direction. Sector-specific workflows are not yet announced.' },
  { name: 'Electronics', line: 'Keep the moving parts together.', note: 'A future direction. Sector-specific workflows are not yet announced.' },
  { name: 'More to come', line: 'Built to grow with ambition.', note: 'Sornio’s wider business operating system is a vision in development.' },
];
const workflows = [
  ['01', 'A sale', 'From the first item to the saved bill, keep the details together.'],
  ['02', 'The stock', 'The transaction and its inventory movement belong to the same story.'],
  ['03', 'The customer', 'A customer balance gives a familiar relationship a clear record.'],
  ['04', 'The payment', 'Cash, UPI and credit can be recorded against one illustrative bill.'],
  ['05', 'The records', 'A clearer view of the day begins with connected records.'],
];

function ArcCarousel() {
  const [active, setActive] = useState(0);
  const startX = useRef(null);
  const go = (delta) => setActive((i) => (i + delta + sectors.length) % sectors.length);
  return <div className="w11-arc" onKeyDown={(e) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); }} onTouchStart={(e) => { startX.current = e.touches[0].clientX; }} onTouchEnd={(e) => { if (startX.current !== null) { const delta = e.changedTouches[0].clientX - startX.current; if (Math.abs(delta) > 45) go(delta < 0 ? 1 : -1); startX.current = null; } }}>
    <div className="w11-arc__stage" aria-live="polite">
      {sectors.map((sector, i) => {
        let distance = i - active;
        if (distance > 2) distance -= sectors.length;
        if (distance < -2) distance += sectors.length;
        return <article key={sector.name} className="w11-arc__card" aria-hidden={distance !== 0} style={{ '--distance': distance, zIndex: 5 - Math.abs(distance) }}>
          <span className="w11-arc__index">{String(i + 1).padStart(2, '0')} / 05</span><h3>{sector.name}</h3><p>{sector.line}</p><small>{sector.note}</small>
        </article>;
      })}
    </div>
    <div className="w11-arc__controls"><button type="button" onClick={() => go(-1)} aria-label="Previous business category">←</button><span>{String(active + 1).padStart(2, '0')} / 05</span><button type="button" onClick={() => go(1)} aria-label="Next business category">→</button></div>
  </div>;
}

function Model({ reducedMotion }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setVisible(true); observer.disconnect(); } }, { rootMargin: '400px' });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return <div ref={ref} className="w11-model" role="img" aria-label="An abstract study of connected business records">
    <div className="w11-model__fallback" aria-hidden="true"><span/><span/><span/></div>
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
        gsap.fromTo('.w11-product-image', { scale: .84, rotateX: 12, y: 60 }, { scale: 1, rotateX: 0, y: 0, ease: 'none', scrollTrigger: { trigger: '.w11-product-intro', start: 'top 85%', end: 'bottom 65%', scrub: 1 } });
        gsap.to('.w11-industry__track', { xPercent: -38, ease: 'none', scrollTrigger: { trigger: '.w11-industry', start: 'top bottom', end: 'bottom top', scrub: 1 } });
      }, root);
      return () => ctx.revert();
    });
    return () => mm.revert();
  }, [reducedMotion]);
  return <main id="content" ref={root} className="w11-home">
    <section className="w11-hero" aria-labelledby="w11-title">
      <div className="w11-hero__number" aria-hidden="true">S</div>
      <div className="w11-wrap w11-hero__inner">
        <div className="w11-hero__copy"><p className="w11-kicker">A more considered way to do business</p><h1 id="w11-title">Powering<br/><em>possibilities.</em></h1><p className="w11-hero__lede">The details of a business are never small. Sornio brings them together, so you can see the bigger picture.</p><div className="w11-actions"><a href="#experience" className="w11-button">Explore Sornio <span aria-hidden="true">↗</span></a><AppLink href="/downloads" onNavigate={onNavigate} className="w11-link">Early access</AppLink></div><p className="w11-availability">In development · Windows first · No public installer yet</p></div>
        <div className="w11-hero__image"><div className="w11-hero__image-inner"><picture><source srcSet="/product/captures/overview-dark.webp" type="image/webp" /><img src="/product/captures/overview-dark.png" alt="Sornio overview interface with illustrative test data" width="1365" height="1000" fetchPriority="high" /></picture></div><div className="w11-hero__caption"><span>The Sornio workspace</span><span>R27 capture preview</span></div></div>
      </div><div className="w11-hero__bottom w11-wrap"><span>Designed for the work behind the work</span><span>Scroll to explore ↓</span></div>
    </section>
    <section className="w11-editorial w11-wrap" aria-labelledby="w11-world"><div className="w11-editorial__heading"><p className="w11-kicker">The world of business</p><h2 id="w11-world">A lot happens<br/>in a day.</h2></div><div className="w11-editorial__story"><p className="w11-lines"><span className="w11-line-mask"><span>Every sale has a story.</span></span><span className="w11-line-mask"><span>Every detail has a place.</span></span><span className="w11-line-mask"><span>Every day should add up.</span></span></p><p>Stock moves. Payments arrive in different ways. Customers return. Sornio is being built to bring those everyday moments into a clearer view.</p></div></section>
    <section className="w11-connected" aria-labelledby="w11-connected-title"><div className="w11-wrap w11-connected__inner"><div className="w11-connected__copy"><p className="w11-kicker">Connected by design</p><h2 id="w11-connected-title">Many moving parts.<br/><em>One picture.</em></h2><p>Think of a business as a series of connections. A sale touches inventory, payments and records. Sornio is designed around that continuity.</p><span className="w11-note">An abstract study of connected operations</span></div><Model reducedMotion={reducedMotion}/></div></section>
    <section className="w11-product-intro w11-wrap" id="experience"><div className="w11-section-heading"><p className="w11-kicker">Experience Sornio</p><h2>Closer to the<br/><em>work itself.</em></h2><p>Thoughtful tools for the moments that make up a working day. Explore the current desktop interface below.</p></div><div className="w11-product-image"><img loading="lazy" src="/product/captures/counter-dark.png" width="1365" height="1000" alt="Sornio counter interface with illustrative test data" /></div><p className="w11-note">R27 interface capture · synthetic test data · not a native Windows screenshot</p></section>
    <FocusFrame reducedMotion={reducedMotion}/>
    <ProductShowcase reducedMotion={reducedMotion} onNavigate={onNavigate}/>
    <TransactionFlow reducedMotion={reducedMotion}/>
    <section className="w11-industry" aria-labelledby="w11-industry-title"><div className="w11-wrap"><p className="w11-kicker">Built around business</p><h2 id="w11-industry-title">Different businesses.<br/><em>Shared ambition.</em></h2><p className="w11-industry__intro">Our first workflows focus on retail. The wider vision is a business operating system that can grow across industries.</p></div><div className="w11-industry__overflow" aria-hidden="true"><div className="w11-industry__track">Retail <i> / </i> Hardware <i> / </i> Apparel <i> / </i> Electronics</div></div><ArcCarousel /></section>
    <section className="w11-workflows w11-wrap" aria-labelledby="w11-workflows-title"><div className="w11-workflows__intro"><p className="w11-kicker">Operational clarity</p><h2 id="w11-workflows-title">One day.<br/><em>Connected.</em></h2><p>Follow the thread from a sale to the records that help make sense of it.</p></div><div className="w11-stack">{workflows.map(([n,title,body]) => <article className="w11-stack__card" key={n}><span>{n} / 05</span><div><h3>{title}</h3><p>{body}</p></div></article>)}</div></section>
    <section className="w11-finale"><div className="w11-wrap"><p className="w11-kicker">Sornio · In motion</p><h2>Powering<br/><em>possibilities.</em></h2><div className="w11-finale__bottom"><p>For the ambition behind every business.</p><AppLink href="/downloads" onNavigate={onNavigate} className="w11-button w11-button--light">Request early access <span aria-hidden="true">↗</span></AppLink></div><p className="w11-note">Sornio is in development. Early access is an introduction, not a download.</p></div></section>
  </main>;
}
