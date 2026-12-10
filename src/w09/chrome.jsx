import { useEffect, useRef, useState } from 'react';

/* The temporary brand mark, reused for continuity. Documented as temporary in
   public/brand/asset-guide.md — not presented here as approved artwork. */
export function SornioMark({ size = 22, className = '' }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <g transform="rotate(-27 14 14)" fill="currentColor">
        <rect x="5" y="7" width="4" height="14" rx="2" />
        <rect x="12" y="3" width="4" height="22" rx="2" />
        <rect x="19" y="10" width="4" height="11" rx="2" />
      </g>
    </svg>
  );
}

/**
 * Reveal-on-scroll that never gates content: if IntersectionObserver is
 * unavailable, or motion is reduced, everything is visible immediately.
 */
export function useReveal(rootMargin = '-12% 0px -12% 0px') {
  const ref = useRef(null);
  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    if (typeof IntersectionObserver === 'undefined') return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const targets = node.querySelectorAll('[data-reveal]');
    if (!targets.length) return undefined;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.dataset.revealed = 'true';
            io.unobserve(entry.target);
          }
        }
      },
      { rootMargin, threshold: 0.01 },
    );
    node.dataset.revealReady = 'true';
    targets.forEach((target) => io.observe(target));
    return () => io.disconnect();
  }, [rootMargin]);
  return ref;
}

export function useScrolled(threshold = 12) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setScrolled(window.scrollY > threshold);
    };
    update();
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [threshold]);
  return scrolled;
}

const LINKS = [
  ['Product', '#product'],
  ['Reliability', '#reliability'],
  ['Support', '#support'],
];

/**
 * Navigation shared by the three directions. The visual skin comes from each
 * concept's className; the behaviour — sticky state, mobile drawer, Escape and
 * focus return — is identical so direction comparison is about design, not
 * about which prototype has working navigation.
 */
export function ConceptNav({ tone = 'a', ctaLabel = 'Request early access', homeHref = '/w09' }) {
  const [open, setOpen] = useState(false);
  const scrolled = useScrolled(10);
  const button = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
        button.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className={`w09-nav w09-nav--${tone} ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="w09-nav__inner">
        <a className="w09-mark" href={homeHref} aria-label="Sornio home">
          <SornioMark size={21} />
          <span>sornio</span>
        </a>

        <nav
          id="w09-navigation"
          className={`w09-nav__links ${open ? 'is-open' : ''}`}
          aria-label="Primary"
        >
          {LINKS.map(([label, href]) => (
            <a key={label} href={href} onClick={() => setOpen(false)}>
              {label}
            </a>
          ))}
          <a className="w09-nav__cta-mobile" href="#early-access" onClick={() => setOpen(false)}>
            {ctaLabel}
          </a>
        </nav>

        <a className="w09-nav__cta" href="#early-access">
          {ctaLabel}
        </a>

        <button
          ref={button}
          type="button"
          className="w09-nav__toggle"
          aria-expanded={open}
          aria-controls="w09-navigation"
          aria-label={open ? 'Close navigation' : 'Open navigation'}
          onClick={() => setOpen((value) => !value)}
        >
          <span className={`w09-nav__burger ${open ? 'is-open' : ''}`} aria-hidden="true">
            <i />
            <i />
          </span>
        </button>
      </div>
    </header>
  );
}

/**
 * Footer. Deliberately plain and credible: what Sornio is, where it stands,
 * and the routes a real company owes its customers. No fabricated links.
 */
export function ConceptFooter({ tone = 'a', note }) {
  return (
    <footer className={`w09-footer w09-footer--${tone}`} id="support">
      <div className="w09-footer__inner">
        <div className="w09-footer__brand">
          <a className="w09-mark" href="/w09" aria-label="Sornio home">
            <SornioMark size={20} />
            <span>sornio</span>
          </a>
          <p>
            Retail software for Indian small business. Windows first, in development.
          </p>
        </div>
        <nav className="w09-footer__col" aria-label="Product">
          <h2>Product</h2>
          <a href="#product">Billing</a>
          <a href="#product">Inventory</a>
          <a href="#product">Customers</a>
          <a href="#reliability">Reliability</a>
        </nav>
        <nav className="w09-footer__col" aria-label="Company">
          <h2>Company</h2>
          <a href="/our-story">Story</a>
          <a href="#early-access">Early access</a>
          <a href="#support">Support</a>
        </nav>
        <nav className="w09-footer__col" aria-label="Legal">
          <h2>Legal</h2>
          <a href="/privacy" aria-disabled="true">Privacy</a>
          <a href="/terms" aria-disabled="true">Terms</a>
          <span className="w09-footer__pending">Awaiting legal review</span>
        </nav>
      </div>
      <div className="w09-footer__base">
        <span>© 2026 Sornio. In development.</span>
        <span className="w09-footer__disclaimer">
          {note ??
            'Interfaces shown are illustrative of the in-development product. Sample figures, not customer data.'}
        </span>
      </div>
    </footer>
  );
}
