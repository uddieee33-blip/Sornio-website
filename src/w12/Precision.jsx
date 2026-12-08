import { useEffect, useRef } from 'react';
import Sculpture from './Sculpture';
import { usePrefersReducedMotion } from '../motion/usePrefersReducedMotion';
import {
  LOCKUP_SYMBOL_TRANSFORM,
  LOCKUP_VIEWBOX,
  LOCKUP_WORDMARK_TRANSFORM,
  SYMBOL_PATH,
  WORDMARK_PATH,
} from './identity';
import './precision.css';

function Lockup({ className }) {
  return (
    <svg className={className} viewBox={LOCKUP_VIEWBOX} aria-hidden="true" focusable="false">
      <g fill="currentColor">
        <g transform={LOCKUP_SYMBOL_TRANSFORM}>
          <path d={SYMBOL_PATH} />
        </g>
        <path transform={LOCKUP_WORDMARK_TRANSFORM} d={WORDMARK_PATH} />
      </g>
    </svg>
  );
}

function Arrow() {
  return (
    <svg className="sp-arrow" viewBox="0 0 20 12" aria-hidden="true" focusable="false">
      <path d="M0 6h18M13 1l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.25" />
    </svg>
  );
}

export default function Precision() {
  const root = useRef(null);
  const reduce = usePrefersReducedMotion();

  useEffect(() => {
    document.title = 'Sornio — Powering possibilities.';
  }, []);

  useEffect(() => {
    if (reduce) return undefined;
    let context;
    let cancelled = false;
    Promise.all([import('gsap'), import('gsap/ScrollTrigger')])
      .then(([{ gsap }, { ScrollTrigger }]) => {
        if (cancelled) return;
        gsap.registerPlugin(ScrollTrigger);
        context = gsap.context(() => {
          // Entrance: the object settles first, the inscription follows, the caption last.
          const intro = gsap.timeline({ defaults: { ease: 'expo.out' } });
          intro
            // Intro and scroll tweens animate different elements so they never fight
            // over the same property (scrolling back to the top restores full opacity).
            .from('[data-stage] > .sp-sculpture', { opacity: 0, y: 28, duration: 2.1 }, 0)
            .from('[data-word]', { opacity: 0, yPercent: 38, duration: 1.5, stagger: 0.14 }, 0.32)
            .from('[data-fade]', { opacity: 0, y: 10, duration: 1.2, stagger: 0.08, clearProps: 'all' }, 0.8);

          // Leaving the hero: the object recedes more slowly than the page and the
          // inscription drifts up a touch, giving a quiet sense of depth.
          const leave = { trigger: '.sp-hero', start: 'top top', end: 'bottom top', scrub: 0.8 };
          gsap.fromTo(
            '[data-stage]',
            { yPercent: 0, opacity: 1 },
            { yPercent: 14, opacity: 0.35, ease: 'none', scrollTrigger: leave },
          );
          gsap.to('[data-hero-title]', { yPercent: -12, ease: 'none', scrollTrigger: leave });

          gsap.from('[data-reveal]', {
            opacity: 0,
            y: 30,
            duration: 1.3,
            stagger: 0.12,
            ease: 'expo.out',
            scrollTrigger: { trigger: '.sp-approach', start: 'top 78%', once: true },
          });
        }, root);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
      context?.revert();
    };
  }, [reduce]);

  return (
    <div className="sp" ref={root}>
      <a className="sp-skip" href="#sp-content">
        Skip to content
      </a>
      <header className="sp-header" data-fade>
        <a className="sp-logo" href="/w12" aria-label="Sornio — concept review">
          <Lockup className="sp-lockup" />
        </a>
        <nav className="sp-nav" aria-label="Primary">
          <a href="#approach">Approach</a>
          <a href="/product">Product</a>
          <a href="/support">Contact</a>
        </nav>
      </header>
      <main id="sp-content">
        <section className="sp-hero" aria-labelledby="sp-title">
          <div className="sp-stage" data-stage>
            <Sculpture reducedMotion={reduce} />
          </div>
          <h1 id="sp-title" className="sp-title" data-hero-title>
            <span className="sp-word" data-word>
              Powering
            </span>{' '}
            <em className="sp-word" data-word>
              possibilities.
            </em>
          </h1>
          <div className="sp-caption">
            <p className="sp-lede" data-fade>
              Sornio is a technology company building thoughtful tools for businesses of every kind.
            </p>
            <a className="sp-cta" href="/product" data-fade>
              Meet our first product
              <Arrow />
            </a>
          </div>
        </section>

        <section id="approach" className="sp-approach" aria-labelledby="sp-approach-title">
          <h2 id="sp-approach-title" className="sp-approach__title" data-reveal>
            Made for the <em>work ahead.</em>
          </h2>
          <div className="sp-approach__body">
            <p data-reveal>
              Every business begins with an idea. We build technology that gives those ideas room to grow —
              considered in its details and calm to use, whatever the work.
            </p>
            <div className="sp-product" data-reveal>
              <p className="sp-product__label">Our first product</p>
              <p className="sp-product__text">A Windows desktop application for businesses, now in development.</p>
              <a className="sp-cta" href="/product">
                See what we’re building
                <Arrow />
              </a>
            </div>
          </div>
        </section>
      </main>
      <footer className="sp-footer">
        <a className="sp-footer__mark" href="/w12" aria-label="Sornio — concept review">
          <Lockup className="sp-lockup" />
        </a>
        <p className="sp-footer__line">Powering possibilities.</p>
        <nav aria-label="Footer">
          <a href="/about">About</a>
          <a href="/support">Contact</a>
          <a href="/privacy">Privacy</a>
          <a href="/terms">Terms</a>
        </nav>
      </footer>
    </div>
  );
}
