import { useEffect, useRef } from 'react';
import Sculpture from './Sculpture';
import { usePrefersReducedMotion } from '../motion/usePrefersReducedMotion';
import './precision.css';

function Mark() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M16 7H40L44 15H20Z M4 20H28L32 28H8Z M16 33H40L44 41H20Z"
      />
    </svg>
  );
}

export default function Precision() {
  const root = useRef(null);
  const reduce = usePrefersReducedMotion();

  useEffect(() => {
    document.title = 'Sornio — Sculptural Precision';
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
          gsap.from('[data-arrive]', {
            y: 26,
            opacity: 0,
            duration: 1.05,
            stagger: 0.11,
            ease: 'power3.out',
            clearProps: 'all',
          });
          gsap.from('[data-sculpture-arrive]', {
            opacity: 0,
            scale: 0.985,
            duration: 1.35,
            ease: 'power2.out',
            clearProps: 'all',
          });
          gsap.to('[data-hero-copy]', {
            yPercent: -7,
            opacity: 0.72,
            ease: 'none',
            scrollTrigger: {
              trigger: '.sp-hero',
              start: 'top top',
              end: 'bottom top',
              scrub: 0.6,
            },
          });
          gsap.from('[data-chapter]', {
            y: 34,
            opacity: 0,
            duration: 0.95,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: '[data-chapter]',
              start: 'top 86%',
              once: true,
            },
          });
          gsap.fromTo(
            '.sp-engraving i',
            { scaleX: 0.25, opacity: 0.35 },
            {
              scaleX: 1,
              opacity: 1,
              stagger: 0.12,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: '.sp-possibility',
                start: 'top 72%',
                end: 'bottom 45%',
                scrub: 0.7,
              },
            },
          );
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
      <header className="sp-header">
        <a className="sp-logo" href="/w12" aria-label="Sornio concept review">
          <Mark />
          <span>sornio</span>
        </a>
        <span className="sp-header-note">A BRAND IN THE MAKING</span>
        <a href="/product" className="sp-nav">
          Discover the product
        </a>
      </header>
      <main id="sp-content">
        <section className="sp-hero" aria-labelledby="sp-title">
          <div className="sp-copy" data-hero-copy>
            <p className="sp-label" data-arrive>
              TECHNOLOGY WITH INTENTION
            </p>
            <h1 id="sp-title" data-arrive>
              <span>Built with</span>
              <span>
                <em>intention.</em>
              </span>
            </h1>
            <p className="sp-lede" data-arrive>
              Ideas become possibilities when the details are considered.
            </p>
            <a className="sp-link" data-arrive href="#possibility">
              Discover our approach
            </a>
          </div>
          <Sculpture reducedMotion={reduce} />
          <div className="sp-hero-meta">
            <span>POWERING POSSIBILITIES.</span>
            <span>01 / THE BEGINNING</span>
          </div>
        </section>
        <section id="possibility" className="sp-possibility" aria-labelledby="sp-possibility-title">
          <div className="sp-section-label">
            <span>02</span>
            <span>THE POSSIBILITY</span>
          </div>
          <div className="sp-chapter" data-chapter>
            <p className="sp-overline">A CLEARER WAY FORWARD</p>
            <h2 id="sp-possibility-title">
              Made for the
              <br />
              <em>work ahead.</em>
            </h2>
            <p>
              Every business begins with an idea. We’re building thoughtful technology to help people give those
              ideas room to grow.
            </p>
            <a className="sp-link" href="/product">
              Meet our first product
            </a>
            <small>Our Windows desktop product is in development.</small>
            <dl className="sp-form-notes">
              <div>
                <dt>Form</dt>
                <dd>Three fins. One axis.</dd>
              </div>
              <div>
                <dt>Material</dt>
                <dd>Steel, graphite, brass.</dd>
              </div>
              <div>
                <dt>Motion</dt>
                <dd>Scroll-led, never locked.</dd>
              </div>
            </dl>
          </div>
          <div className="sp-engraving" aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
        </section>
      </main>
      <footer className="sp-footer">
        <a className="sp-footer-name" href="/w12">
          sornio
        </a>
        <span>Powering possibilities.</span>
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
