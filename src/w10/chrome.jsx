import { useEffect, useRef, useState } from 'react';
import { IDENTITY } from '../brand/identity';

const {
  symbolPath: SYMBOL_PATH,
  symbolViewBox: SYMBOL_VIEWBOX,
  wordmarkPath: WORDMARK_PATH,
  lockupViewBox: LOCKUP_VIEWBOX,
  lockupSymbolTransform: LOCKUP_SYMBOL_TRANSFORM,
  lockupWordmarkTransform: LOCKUP_WORDMARK_TRANSFORM,
} = IDENTITY;

/**
 * The Sornio symbol: the folded-plane S from `public/brand/w12-3/`.
 *
 * W09 → W12.5 the chrome drew three rotated rounded bars, which read as a
 * generic glyph at 20 px and had nothing to do with the wordmark beside it.
 * This is the same geometry as the identity masters — the path is imported, not
 * redrawn — so the header, the favicon and the app icon cannot drift apart.
 *
 * Still provisional: `public/brand/asset-guide.md` and the footer say so, and
 * the brief for this milestone explicitly forbids presenting it as final.
 */
export function SornioMark({ size = 21, className = '' }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox={SYMBOL_VIEWBOX}
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path d={SYMBOL_PATH} fill="currentColor" />
    </svg>
  );
}

/**
 * Symbol plus wordmark, drawn as one path set from the same identity module.
 * Used where the brand has room: the footer and the mobile menu.
 */
export function SornioLockup({ height = 22, className = '' }) {
  return (
    <svg
      className={className}
      height={height}
      viewBox={LOCKUP_VIEWBOX}
      fill="none"
      role="img"
      aria-label="Sornio"
      focusable="false"
    >
      <g fill="currentColor">
        <g transform={LOCKUP_SYMBOL_TRANSFORM}>
          <path d={SYMBOL_PATH} />
        </g>
        <path transform={LOCKUP_WORDMARK_TRANSFORM} d={WORDMARK_PATH} />
      </g>
    </svg>
  );
}

export function ArrowIcon({ size = 16, direction = 'right' }) {
  const path =
    direction === 'left'
      ? 'M13 8H3.5M7.5 3.5 3 8l4.5 4.5'
      : direction === 'up'
        ? 'M8 13V3.5M3.5 7.5 8 3l4.5 4.5'
        : 'M3 8h9.5M8.5 3.5 13 8l-4.5 4.5';
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false">
      <path d={path} stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ExpandIcon({ size = 15 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false">
      <path
        d="M9.5 2.5H13.5V6.5M6.5 13.5H2.5V9.5M13.3 2.7 9.2 6.8M2.7 13.3l4.1-4.1"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ZoomIcon({ size = 15, active = false }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false">
      <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.35" />
      <path d="M10.4 10.4 13.5 13.5M5.2 7h3.6" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" />
      {!active ? <path d="M7 5.2v3.6" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" /> : null}
    </svg>
  );
}

export function CloseIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="none" aria-hidden="true" focusable="false">
      <path d="M4.5 4.5 13.5 13.5M13.5 4.5 4.5 13.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Progressive SPA anchor: keeps genuine <a href> semantics and native browser
 * modifier behavior (middle click, cmd/ctrl click, external links, /w09 full load).
 */
export function AppLink({ href, onNavigate, onClick, children, ...props }) {
  const handleClick = (event) => {
    onClick?.(event);
    if (event.defaultPrevented) return;
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      props.target === '_blank'
    ) {
      return;
    }
    if (!href || href.startsWith('http') || href.startsWith('mailto:') || href.startsWith('tel:')) {
      return;
    }
    // Let /w09 isolated historical prototypes perform a clean route switch.
    if (href === '/w09' || href.startsWith('/w09/')) {
      return;
    }
    if (href.startsWith('#')) {
      return;
    }
    if (onNavigate) {
      event.preventDefault();
      onNavigate(href);
    }
  };
  return (
    <a href={href} onClick={handleClick} {...props}>
      {children}
    </a>
  );
}

export const PRIMARY_NAV = [
  { label: 'Product', href: '/product' },
  { label: 'Reliability', href: '/reliability' },
  { label: 'About', href: '/about' },
  { label: 'What’s New', href: '/whats-new' },
  { label: 'Support', href: '/support' },
];

export function SiteHeader({ currentPath, onNavigate }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const toggleRef = useRef(null);

  const normalized = currentPath === '/our-story' ? '/about' : currentPath === '/early-access' ? '/downloads' : currentPath;

  useEffect(() => {
    let raf = 0;
    const sync = () => {
      raf = 0;
      setScrolled(window.scrollY > 10);
    };
    sync();
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(sync);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const closeMenu = () => setOpen(false);

  return (
    <>
      <header className={`lp-nav ${scrolled ? 'is-scrolled' : ''} ${open ? 'is-menu-open' : ''}`}>
        <div className="lp-wrap lp-nav__inner">
          <AppLink
            className="lp-brand"
            href="/"
            onNavigate={onNavigate}
            onClick={closeMenu}
            aria-label="Sornio home"
            aria-current={normalized === '/' ? 'page' : undefined}
          >
            {/*
              * W12.7 · one wordmark, not two.
              *
              * W12.6 used the drawn lockup in the footer but kept a typeset
              * <span>sornio</span> in the header, on the argument that the
              * header's baseline has to agree with the nav text beside it. That
              * argument buys a half-pixel of alignment and costs the brand its
              * consistency: the header and the footer showed the company name in
              * two different drawings, one typeset and one constructed, with
              * different letterforms, weights and letterfit. The drawn lockup at
              * 19px sits on the same optical baseline and is what every other
              * application of the mark uses. There is now exactly one wordmark.
              */}
            <SornioLockup height={19} className="lp-brand__lockup" />
          </AppLink>

          <nav className="lp-nav__desktop" aria-label="Primary navigation">
            {PRIMARY_NAV.map((item) => (
              <AppLink
                key={item.href}
                href={item.href}
                onNavigate={onNavigate}
                aria-current={normalized === item.href ? 'page' : undefined}
                className={normalized === item.href ? 'is-active' : undefined}
              >
                {item.label}
              </AppLink>
            ))}
          </nav>

          <AppLink
            className="lp-nav__cta"
            href="/downloads"
            onNavigate={onNavigate}
            aria-current={normalized === '/downloads' ? 'page' : undefined}
          >
            Early access
          </AppLink>

          <button
            ref={toggleRef}
            type="button"
            className="lp-nav__toggle"
            aria-expanded={open}
            aria-controls="lp-mobile-drawer"
            aria-label={open ? 'Close navigation' : 'Open navigation'}
            onClick={() => setOpen((value) => !value)}
          >
            <span className={`lp-burger ${open ? 'is-open' : ''}`} aria-hidden="true">
              <i />
              <i />
            </span>
          </button>
        </div>
      </header>

      {/* Dedicated mobile & compact-tablet navigation drawer kept outside <header>
          so backdrop-filter on the sticky header never clips position: fixed */}
      <div
        id="lp-mobile-drawer"
        className={`lp-drawer ${open ? 'is-open' : ''}`}
        hidden={!open}
      >
        <div className="lp-wrap lp-drawer__inner">
          <p className="lp-drawer__status">
            <span className="lp-status"><i aria-hidden="true" />In development · Windows first</span>
          </p>

          <nav className="lp-drawer__links" aria-label="Mobile navigation">
            <AppLink
              href="/"
              onNavigate={onNavigate}
              onClick={closeMenu}
              aria-current={normalized === '/' ? 'page' : undefined}
              className={normalized === '/' ? 'is-active' : undefined}
            >
              <span>Home</span>
              {normalized === '/' ? <i className="lp-drawer__dot" aria-hidden="true" /> : null}
            </AppLink>
            {PRIMARY_NAV.map((item) => (
              <AppLink
                key={item.href}
                href={item.href}
                onNavigate={onNavigate}
                onClick={closeMenu}
                aria-current={normalized === item.href ? 'page' : undefined}
                className={normalized === item.href ? 'is-active' : undefined}
              >
                <span>{item.label}</span>
                {normalized === item.href ? <i className="lp-drawer__dot" aria-hidden="true" /> : null}
              </AppLink>
            ))}
          </nav>

          <div className="lp-drawer__action">
            <AppLink
              className="lp-btn lp-btn--teal lp-btn--full"
              href="/downloads"
              onNavigate={onNavigate}
              onClick={closeMenu}
            >
              Request early access
              <ArrowIcon size={16} />
            </AppLink>
            <p className="lp-drawer__note">
              No public installer yet. Early access is an introduction.
            </p>
          </div>

          <div className="lp-drawer__secondary">
            <AppLink href="/privacy" onNavigate={onNavigate} onClick={closeMenu}>Privacy</AppLink>
            <AppLink href="/terms" onNavigate={onNavigate} onClick={closeMenu}>Terms</AppLink>
          </div>
        </div>
      </div>
    </>
  );
}

export function SiteFooter({ onNavigate }) {
  const scrollToTop = (event) => {
    event.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="lp-footer">
      <div className="lp-wrap lp-footer__grid">
        <div className="lp-footer__brand">
          <AppLink className="lp-brand" href="/" onNavigate={onNavigate} aria-label="Sornio home">
            {/* W12.6 · the footer carries the drawn lockup rather than the mark
                plus typeset text. The lockup is the identity master's own
                spacing, so this is the one place on the site where the symbol
                and the wordmark are shown at their real relationship. */}
            <SornioLockup height={19} className="lp-brand__lockup" />
          </AppLink>
          {/* W12.9: the brand has no public tagline (brand rules). This is a
              plain description of what is being built, not a standing line. */}
          <p className="lp-footer__tag">
            Offline-first desktop retail software for Indian shops, in development.
          </p>
          <p className="lp-footer__mark-note">
            Temporary brand mark shown while final identity artwork awaits approval.
          </p>
        </div>

        <nav className="lp-footer__col" aria-label="Product pages">
          <h2>Product</h2>
          <AppLink href="/product" onNavigate={onNavigate}>Overview</AppLink>
          <AppLink href="/reliability" onNavigate={onNavigate}>Reliability</AppLink>
          <AppLink href="/whats-new" onNavigate={onNavigate}>What’s New</AppLink>
          <AppLink href="/downloads" onNavigate={onNavigate}>
            Early access
            <span className="lp-footer__pill">Pre-release</span>
          </AppLink>
        </nav>

        <nav className="lp-footer__col" aria-label="Company pages">
          <h2>Company</h2>
          <AppLink href="/about" onNavigate={onNavigate}>About Sornio</AppLink>
          <AppLink href="/support" onNavigate={onNavigate}>Support</AppLink>
        </nav>

        <nav className="lp-footer__col" aria-label="Legal pages">
          <h2>Legal</h2>
          <AppLink href="/privacy" onNavigate={onNavigate}>Privacy Policy</AppLink>
          <AppLink href="/terms" onNavigate={onNavigate}>Terms of Use</AppLink>
          <span className="lp-footer__pending">Awaiting legal review</span>
        </nav>
      </div>

      <div className="lp-wrap lp-footer__base">
        <span>© 2026 Sornio · Pre-release development preview</span>
        <span className="lp-footer__disclaimer">
          Desktop captures on the product pages show the running application with synthetic test data. Sample bill figures are illustrative.
        </span>
        <a className="lp-footer__top" href="#top" onClick={scrollToTop}>
          Back to top <ArrowIcon size={13} direction="up" />
        </a>
      </div>
    </footer>
  );
}
