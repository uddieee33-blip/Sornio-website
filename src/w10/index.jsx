import './luminous.css';
import { useCallback, useEffect, useRef, useState } from 'react';
import { initSmoothScroll, destroySmoothScroll } from '../motion/scroll';
import { usePrefersReducedMotion } from '../motion/usePrefersReducedMotion';
import { initLuminousChoreography } from './motion';
import { SiteFooter, SiteHeader } from './chrome';
import { HomePage } from '../w11/HomePage';
import {
  AboutPage,
  DownloadsPage,
  NotFoundPage,
  PrivacyPage,
  ProductPage,
  ReliabilityPage,
  SupportPage,
  TermsPage,
  WhatsNewPage,
} from './SecondaryPages';

const normalizePath = (raw) => {
  if (!raw) return '/';
  const cleaned = raw.replace(/\/+$/, '');
  return cleaned || '/';
};

const ROUTE_TITLES = {
  // W12.9: no public tagline (brand rules). The title states what is being
  // built; the retired lines are in docs/reviews, not in metadata.
  '/': 'Sornio · Business operating system in development',
  '/product': 'Product · Sornio',
  '/reliability': 'Reliability & Verification · Sornio',
  '/about': 'About Sornio · Sornio',
  '/our-story': 'About Sornio · Sornio',
  '/support': 'Support · Sornio',
  '/whats-new': 'What’s New · Sornio',
  '/downloads': 'Early Access & Pre-Release Status · Sornio',
  '/early-access': 'Early Access & Pre-Release Status · Sornio',
  '/privacy': 'Privacy Policy (Awaiting Review) · Sornio',
  '/terms': 'Terms of Use (Awaiting Review) · Sornio',
};

export function LuminousApp() {
  const [pathname, setPathname] = useState(() => normalizePath(window.location.pathname));
  const reducedMotion = usePrefersReducedMotion();
  const rootRef = useRef(null);

  const navigate = useCallback((href) => {
    const url = new URL(href, window.location.origin);
    const nextPath = normalizePath(url.pathname);
    if (nextPath !== normalizePath(window.location.pathname) || url.hash !== window.location.hash) {
      window.history.pushState({}, '', `${nextPath}${url.hash}`);
    }
    setPathname(nextPath);
    if (url.hash) {
      window.requestAnimationFrame(() => {
        const target = document.querySelector(url.hash);
        target?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [reducedMotion]);

  useEffect(() => {
    const onPopState = () => setPathname(normalizePath(window.location.pathname));
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    document.title = ROUTE_TITLES[pathname] ?? 'Page not found · Sornio';
  }, [pathname]);

  // Coordinate Lenis smooth scrolling (desktop pointer-fine only) + GSAP ScrollTrigger
  useEffect(() => {
    const lenis = initSmoothScroll();
    const choreography = initLuminousChoreography(rootRef.current, { reducedMotion });

    const onSettle = () => choreography.refresh();
    document.fonts?.ready.then(onSettle);
    window.addEventListener('load', onSettle);

    window.__sornioMotion = {
      ...(window.__sornioMotion ?? {}),
      reducedMotion,
      smoothScrollRequested: Boolean(lenis),
      edition: 'w10-luminous-precision',
    };

    return () => {
      window.removeEventListener('load', onSettle);
      choreography.kill();
      destroySmoothScroll();
    };
  }, [pathname, reducedMotion]);

  const renderPage = () => {
    switch (pathname) {
      case '/':
        return <HomePage reducedMotion={reducedMotion} onNavigate={navigate} />;
      case '/product':
        return <ProductPage onNavigate={navigate} />;
      case '/reliability':
        return <ReliabilityPage />;
      case '/about':
      case '/our-story':
        return <AboutPage onNavigate={navigate} />;
      case '/support':
        return <SupportPage onNavigate={navigate} />;
      case '/whats-new':
        return <WhatsNewPage />;
      case '/downloads':
      case '/early-access':
        return <DownloadsPage />;
      case '/privacy':
        return <PrivacyPage onNavigate={navigate} />;
      case '/terms':
        return <TermsPage onNavigate={navigate} />;
      default:
        return <NotFoundPage onNavigate={navigate} />;
    }
  };

  return (
    <div ref={rootRef} className={`lp-shell ${reducedMotion ? 'motion-reduced' : ''}`}>
      <a className="lp-skip" href="#content">Skip to content</a>
      <SiteHeader currentPath={pathname} onNavigate={navigate} />
      {/*
        In-route navigation used to swap the page with no transition at all,
        which is the single biggest reason the site felt like separate
        documents. `key` restarts one quiet CSS entrance per route: the page
        rises a few pixels and fades in while the header stays put. No JS, no
        exit animation that could delay the next page, and nothing at all when
        the visitor prefers reduced motion.
      */}
      <div key={pathname} className="lp-page">
        {renderPage()}
      </div>
      <SiteFooter onNavigate={navigate} />
    </div>
  );
}

export default LuminousApp;
