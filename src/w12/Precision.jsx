import { useEffect, useRef, useState } from 'react';
import Sculpture from './Sculpture';
import './precision.css';

export default function Precision() {
  const root = useRef(null);
  const [reduce, setReduce] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => { document.title = 'Sornio — Sculptural Precision'; const media = window.matchMedia('(prefers-reduced-motion: reduce)'); const change = () => setReduce(media.matches); media.addEventListener('change', change); return () => media.removeEventListener('change', change); }, []);
  useEffect(() => {
    if (reduce) return undefined;
    let context; let cancelled = false;
    Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([{ gsap }, { ScrollTrigger }]) => {
      if (cancelled) return; gsap.registerPlugin(ScrollTrigger);
      context = gsap.context(() => {
        gsap.from('[data-arrive]', { y: 22, opacity: 0, duration: 1, stagger: .12, ease: 'power2.out', clearProps: 'all' });
        gsap.from('[data-chapter]', { y: 28, opacity: 0, duration: .9, ease: 'power2.out', scrollTrigger: { trigger: '[data-chapter]', start: 'top 85%', once: true } });
      }, root);
    }).catch(() => {});
    return () => { cancelled = true; context?.revert(); };
  }, [reduce]);
  return <div className="sp" ref={root}>
    <a className="sp-skip" href="#sp-content">Skip to content</a>
    <header className="sp-header"><a className="sp-logo" href="/w12" aria-label="Sornio concept review"><svg viewBox="0 0 48 48" aria-hidden="true"><path fill="currentColor" d="M7 13h25l9 9H16zM7 26h25l9 9H16z"/></svg><span>sornio</span></a><span className="sp-header-note">A BRAND IN THE MAKING</span><a href="/product" className="sp-nav">Discover the product</a></header>
    <main id="sp-content"><section className="sp-hero"><div className="sp-copy"><p className="sp-label" data-arrive>TECHNOLOGY WITH INTENTION</p><h1 data-arrive>Built with<br/>intention.</h1><p className="sp-lede" data-arrive>Ideas become possibilities when the details are considered.</p><a className="sp-link" data-arrive href="#possibility">Discover our approach</a></div><Sculpture reducedMotion={reduce}/><div className="sp-hero-meta"><span>POWERING POSSIBILITIES.</span><span>01 / THE BEGINNING</span></div></section>
    <section id="possibility" className="sp-possibility"><div className="sp-section-label"><span>02</span><span>THE POSSIBILITY</span></div><div className="sp-chapter" data-chapter><p className="sp-overline">A CLEARER WAY FORWARD</p><h2>Made for the<br/><em>work ahead.</em></h2><p>Every business begins with an idea. We’re building thoughtful technology to help people give those ideas room to grow.</p><a className="sp-link" href="/product">Meet our first product</a><small>Our Windows desktop product is in development.</small></div><div className="sp-engraving" aria-hidden="true"><i/><i/><i/></div></section></main>
    <footer className="sp-footer"><a className="sp-footer-name" href="/w12">sornio</a><span>Powering possibilities.</span><nav aria-label="Footer"><a href="/about">About</a><a href="/support">Contact</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a></nav></footer>
  </div>;
}
