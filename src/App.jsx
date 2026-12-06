import { useEffect, useRef, useState } from 'react';
import { Icon, SornioMark, Wordmark } from './components/Brand';
import { MaskedHeading } from './components/MaskedHeading';
import { ClarityStory } from './components/ClarityStory';
import { ConfidenceStory } from './components/ConfidenceStory';
import { Hero } from './components/Hero';
import { IndiaStory } from './components/IndiaStory';
import { IndustryExperience } from './components/IndustryExperience';
import { NumbersStory } from './components/NumbersStory';
import { PlatformExperience } from './components/PlatformExperience';
import { ProductExperience } from './components/ProductExperience';
import { usePrefersReducedMotion } from './motion/usePrefersReducedMotion';
import { useRevealObserver } from './motion/useRevealObserver';
import { initSmoothScroll, destroySmoothScroll } from './motion/scroll';
import { initChoreography, refreshChoreography } from './motion/choreography';
import { getPage } from './pages/CompanyPages';

const navigation = [
  ['Product', '/product'], ['Our Story', '/our-story'], ['Downloads', '/downloads'],
  ['What’s New', '/whats-new'], ['Support', '/support'],
];

function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuButton = useRef(null);
  const currentPath = window.location.pathname.endsWith('/') && window.location.pathname !== '/' ? window.location.pathname.slice(0, -1) : window.location.pathname;

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
        menuButton.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setScrolled(window.scrollY > 8);
    };
    const requestUpdate = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', requestUpdate, { passive: true });
    return () => {
      window.removeEventListener('scroll', requestUpdate);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
      <Wordmark />
      <nav className={`site-nav ${open ? 'nav-open' : ''}`} id="site-navigation" aria-label="Primary navigation">
        {navigation.map(([label, href]) => <a href={href} key={label} aria-current={currentPath === href ? 'page' : undefined} onClick={() => setOpen(false)}>{label}</a>)}
      </nav>
      <a className="header-action" href="/product">Explore Sornio <Icon name="arrow" size={16}/></a>
      <button ref={menuButton} className="nav-toggle" type="button" aria-label={open ? 'Close navigation' : 'Open navigation'} aria-expanded={open} aria-controls="site-navigation" onClick={() => setOpen((value) => !value)}>
        <Icon name={open ? 'close' : 'menu'} size={21}/>
      </button>
    </header>
  );
}

function AboutInterlude() {
  return (
    <section className="human-interlude" data-reveal>
      <div className="chapter-shell human-inner">
        <span className="chapter-index"><span>08</span><span>Room for the people behind it</span><span className="chapter-rule"/></span>
        <p>The people<br/>are the <em>point.</em></p>
        <div className="human-sidenote"><SornioMark size={19}/><span>Technology should meet the work.<br/>Not make the work about technology.</span></div>
      </div>
    </section>
  );
}

function ClosingStatement() {
  const [submitted, setSubmitted] = useState(false);
  const handleSubmit = (event) => {
    event.preventDefault();
    setSubmitted(true);
  };

  return (
    <section className="closing-chapter" data-reveal>
      <div className="closing-architecture" aria-hidden="true"><span/><span/><span/><span/><span/></div>
      <div className="chapter-shell closing-inner">
        <p className="micro-label">BUILT FOR WHAT COMES NEXT</p>
        <MaskedHeading as="h2" lines={[<span key="a">Your business.</span>, <em key="b">Your possibilities.</em>]} />
        <div className="closing-bottomline">
          <p>Sornio. Powering Possibilities.<br/>A more considered operating system for business, in the making.</p>
          <div className="closing-actions">
            <a className="closing-cta" href="/product">Explore the product story <Icon name="arrow" size={17}/></a>
            <form className="closing-interest" onSubmit={handleSubmit}>
              {submitted ? <p className="closing-interest-status" role="status">Thanks for your interest. This preview does not send or save your email.</p> : (
                <>
                  <label htmlFor="closing-email">Follow the next chapter</label>
                  <div className="closing-email-control"><input id="closing-email" type="email" placeholder="Your email address" autoComplete="email" required/><button type="submit" aria-label="Register interest"><Icon name="arrow" size={18}/></button></div>
                  <p className="closing-form-note">Preview only · Nothing is sent or saved.</p>
                </>
              )}
            </form>
          </div>
        </div>
        <span className="closing-standard">Set the standard.</span>
        <span className="closing-index">S / END — A PLACE TO BEGIN AGAIN</span>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-top">
        <div className="footer-brand"><Wordmark/><p>Powering Possibilities.</p></div>
        <nav className="footer-nav" aria-label="Footer navigation">
          {navigation.map(([label, href]) => <a href={href} key={label}>{label}{label === 'Downloads' ? <span className="footer-prelaunch">NO RELEASE YET</span> : null}</a>)}
        </nav>
        <div id="support" className="footer-support">
          <span className="micro-label">SUPPORT</span>
          <h2>When Sornio is ready, support will be too.</h2>
          <p>Help material and contact options will be published with the product. No support channel is open yet.</p>
        </div>
      </div>
      <div className="footer-bottomline">
        <span>© 2026 Sornio</span><span>Conceptual product illustrations · Capabilities are in development</span><a href="/#top">BACK TO THE BEGINNING ↑</a>
      </div>
    </footer>
  );
}

export default function App() {
  const motionReduced = usePrefersReducedMotion();
  useRevealObserver(motionReduced);

  useEffect(() => {
    const lenis = initSmoothScroll();
    const choreography = initChoreography({ reducedMotion: motionReduced });
    const settle = () => {
      choreography.refresh();
      refreshChoreography();
    };
    document.fonts?.ready.then(settle);
    window.addEventListener('load', settle);
    window.__sornioMotion = {
      ...(window.__sornioMotion ?? {}),
      reducedMotion: motionReduced,
      smoothScrollRequested: Boolean(lenis),
    };
    return () => {
      window.removeEventListener('load', settle);
      choreography.kill();
      destroySmoothScroll();
    };
  }, [motionReduced]);

  const page = getPage(window.location.pathname.endsWith('/') && window.location.pathname !== '/' ? window.location.pathname.slice(0, -1) : window.location.pathname);

  return (
    <div className={`site-shell ${motionReduced ? 'motion-reduced' : ''}`}>
      <a className="skip-link" href="#content">Skip to content</a>
      <Header />
      {page ?? (
        <>
          <main id="content">
            <Hero reducedMotion={motionReduced} />
            <ClarityStory motionReduced={motionReduced} />
            <ProductExperience />
            <IndustryExperience />
            <ConfidenceStory />
            <NumbersStory motionReduced={motionReduced} />
            <IndiaStory motionReduced={motionReduced} />
            <AboutInterlude />
            <PlatformExperience />
            <ClosingStatement />
          </main>
        </>
      )}
      <Footer />
    </div>
  );
}
