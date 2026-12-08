import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { MEDIA_PROVENANCE, PRODUCT_SCREENS } from '../data/productMedia';
import { ArrowIcon, CloseIcon, ExpandIcon, ZoomIcon, AppLink } from './chrome';

/**
 * Experience C — Product in focus.
 *
 * Presents genuine Sornio desktop application captures routed exclusively
 * through the centralized `src/data/productMedia.js` registry so updated
 * builds swap in cleanly without redesigning any website section.
 */
export function ProductShowcase({ reducedMotion = false, onNavigate }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const frameImgRef = useRef(null);
  const metaRef = useRef(null);
  const expandBtnRef = useRef(null);
  const closeBtnRef = useRef(null);
  const tabsWrapRef = useRef(null);

  const screen = PRODUCT_SCREENS[activeIndex];

  // Subtle cross-settle on workspace switch
  useEffect(() => {
    const img = frameImgRef.current;
    const meta = metaRef.current;
    if (!img) return;
    if (reducedMotion) {
      gsap.set(img, { clearProps: 'opacity,y' });
      if (meta) gsap.set(meta, { clearProps: 'opacity,y' });
      return;
    }
    gsap.fromTo(
      img,
      { opacity: 0.45 },
      { opacity: 1, duration: 0.36, ease: 'power2.out', overwrite: 'auto' },
    );
    if (meta) {
      gsap.fromTo(
        meta,
        { opacity: 0.5, y: 6 },
        { opacity: 1, y: 0, duration: 0.34, ease: 'power2.out', overwrite: 'auto', clearProps: 'transform,opacity' },
      );
    }
  }, [activeIndex, reducedMotion]);

  // Smooth focal zoom toward the screen's core functional region
  useEffect(() => {
    const img = frameImgRef.current;
    if (!img) return;
    const { scale, originX, originY } = screen.focusZoom;
    if (reducedMotion) {
      img.style.transformOrigin = `${originX} ${originY}`;
      img.style.transform = zoomed ? `scale(${scale})` : 'scale(1)';
      return;
    }
    gsap.to(img, {
      scale: zoomed ? scale : 1,
      transformOrigin: `${originX} ${originY}`,
      duration: 0.65,
      ease: 'power3.inOut',
      overwrite: 'auto',
    });
  }, [zoomed, screen, reducedMotion]);

  // Lightbox keyboard handling + focus restoration
  useEffect(() => {
    if (!lightboxOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusTimer = window.setTimeout(() => closeBtnRef.current?.focus(), 20);
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setLightboxOpen(false);
        expandBtnRef.current?.focus();
      } else if (event.key === 'ArrowRight') {
        setActiveIndex((idx) => (idx + 1) % PRODUCT_SCREENS.length);
      } else if (event.key === 'ArrowLeft') {
        setActiveIndex((idx) => (idx - 1 + PRODUCT_SCREENS.length) % PRODUCT_SCREENS.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxOpen]);

  const selectScreen = (index) => {
    setActiveIndex(index);
    setZoomed(false);
  };

  // Marks which edges of the phone tab rail continue past the viewport, so the
  // fade only appears where there is more to scroll to.
  useEffect(() => {
    const wrap = tabsWrapRef.current;
    if (!wrap) return undefined;
    const sync = () => {
      const max = wrap.scrollWidth - wrap.clientWidth;
      wrap.classList.toggle('is-scrolled', wrap.scrollLeft > 4);
      wrap.classList.toggle('is-at-end', max <= 4 || wrap.scrollLeft >= max - 4);
    };
    sync();
    wrap.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    return () => {
      wrap.removeEventListener('scroll', sync);
      window.removeEventListener('resize', sync);
    };
  }, []);

  /**
   * Keeps the chosen tab inside the scrolling rail.
   *
   * On phones the six tabs do not fit; a visitor can pick 'Finance & GST' only
   * after scrolling it into view, but a swipe that lands half-way leaves the
   * active tab off-screen and the plate below seemingly unrelated to anything
   * selected. This scrolls the rail only — never the page — and does nothing
   * when the tabs already fit, so desktop is untouched.
   */
  const keepTabVisible = (event) => {
    const tab = event.currentTarget;
    const wrap = tab.closest('.lp-tabs-wrap');
    if (!wrap || wrap.scrollWidth <= wrap.clientWidth + 1) return;
    const tabBox = tab.getBoundingClientRect();
    const wrapBox = wrap.getBoundingClientRect();
    const edge = 16;
    if (tabBox.left < wrapBox.left + edge) {
      wrap.scrollTo({ left: wrap.scrollLeft + (tabBox.left - wrapBox.left) - edge, behavior: reducedMotion ? 'auto' : 'smooth' });
    } else if (tabBox.right > wrapBox.right - edge) {
      wrap.scrollTo({ left: wrap.scrollLeft + (tabBox.right - wrapBox.right) + edge, behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  };

  return (
    <section className="lp-showcase" id="product" aria-labelledby="lp-product-heading">
      <div className="lp-wrap">
        <div className="lp-showcase__top" data-lp-reveal>
          <div className="lp-head">
            <span className="lp-eyebrow">The product</span>
            <h2 id="lp-product-heading" className="lp-h2">
              Every daily screen,
              <span className="lp-h2__soft"> kept calm and legible.</span>
            </h2>
            <p className="lp-lede">
              One Windows workspace built around how a real counter works. Switch between billing,
              split payments, stock counts, closing and financial journals without losing your place.
            </p>
          </div>
          <div className="lp-showcase__link">
            <AppLink className="lp-text-link" href="/product" onNavigate={onNavigate}>
              Inspect all 8 work areas <ArrowIcon size={15} />
            </AppLink>
          </div>
        </div>

        {/* Workspace tabs — horizontal scrollable rail on mobile, calm single line on desktop */}
        <div className="lp-tabs-wrap" ref={tabsWrapRef} data-lp-reveal data-lp-delay="0.06">
          <div className="lp-tabs" role="tablist" aria-label="Sornio desktop workspaces">
            {PRODUCT_SCREENS.map((item, index) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                id={`tab-${item.id}`}
                aria-selected={activeIndex === index}
                aria-controls="lp-showcase-panel"
                className={`lp-tab ${activeIndex === index ? 'is-active' : ''}`}
                onClick={(event) => {
                  selectScreen(index);
                  keepTabVisible(event);
                }}
              >
                <span className="lp-tab__full">{item.label}</span>
                <span className="lp-tab__short">{item.shortLabel}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Large-format crisp capture frame */}
        <div
          id="lp-showcase-panel"
          role="tabpanel"
          aria-labelledby={`tab-${screen.id}`}
          className="lp-stage-frame"
          data-product-media={screen.slot}
          data-media-status={screen.mode}
          data-media-frame={screen.frame}
          data-lp-reveal
          data-lp-delay="0.1"
        >
          <div className="lp-win-bar">
            <span className="lp-win-dots" aria-hidden="true"><i /><i /><i /></span>
            <span className="lp-mono lp-win-title">{screen.windowTitle}</span>
            <div className="lp-win-controls">
              <button
                type="button"
                className={`lp-win-btn ${zoomed ? 'is-active' : ''}`}
                aria-pressed={zoomed}
                onClick={() => setZoomed((z) => !z)}
              >
                <ZoomIcon size={14} active={zoomed} />
                <span>{zoomed ? 'Reset zoom' : 'Inspect detail'}</span>
              </button>
              <button
                ref={expandBtnRef}
                type="button"
                className="lp-win-btn"
                onClick={() => setLightboxOpen(true)}
                aria-label={`Expand ${screen.label} capture`}
              >
                <ExpandIcon size={14} />
                <span>Expand</span>
              </button>
            </div>
          </div>

          <div
            className={`lp-win-viewport ${screen.frame === 'paper' ? 'is-paper-inset' : ''} ${zoomed ? 'is-zoomed' : ''}`}
          >
            <img
              ref={frameImgRef}
              key={screen.src}
              src={screen.src}
              width={screen.width}
              height={screen.height}
              alt={screen.alt}
              loading="eager"
              decoding="sync"
              className="lp-win-img"
            />
            {zoomed ? (
              <div className="lp-win-callout" role="status">
                <i aria-hidden="true" />
                <span>{screen.detailHint}</span>
              </div>
            ) : null}
          </div>

          <div className="lp-win-meta" ref={metaRef}>
            <div className="lp-win-meta__copy">
              <h3 className="lp-win-meta__title">{screen.areaName}</h3>
              <p className="lp-win-meta__desc">{screen.summary}</p>
            </div>
            <div className="lp-win-meta__nav">
              <button
                type="button"
                className="lp-icon-btn"
                aria-label="Previous workspace"
                onClick={() => selectScreen((activeIndex - 1 + PRODUCT_SCREENS.length) % PRODUCT_SCREENS.length)}
              >
                <ArrowIcon size={15} direction="left" />
              </button>
              <span className="lp-mono lp-win-count">
                {String(activeIndex + 1).padStart(2, '0')} / {String(PRODUCT_SCREENS.length).padStart(2, '0')}
              </span>
              <button
                type="button"
                className="lp-icon-btn"
                aria-label="Next workspace"
                onClick={() => selectScreen((activeIndex + 1) % PRODUCT_SCREENS.length)}
              >
                <ArrowIcon size={15} direction="right" />
              </button>
            </div>
          </div>
        </div>

        <p className="lp-provenance">
          <span className="lp-mono lp-provenance__tag">PREVIEW CAPTURE</span>
          <span>
            {MEDIA_PROVENANCE.shortDisclosure}. Interface remains under active desktop refinement;
            assets swap through one registry without changing page layouts.
          </span>
        </p>
      </div>

      {/* Accessible full-resolution capture viewer */}
      {lightboxOpen ? (
        <div
          className="lp-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`Full resolution capture: ${screen.label}`}
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setLightboxOpen(false);
              expandBtnRef.current?.focus();
            }
          }}
        >
          <div className="lp-lightbox__box">
            <div className="lp-lightbox__head">
              <div>
                <span className="lp-mono lp-lightbox__kicker">{screen.windowTitle}</span>
                <p className="lp-lightbox__sub">{MEDIA_PROVENANCE.shortDisclosure}</p>
              </div>
              <button
                ref={closeBtnRef}
                type="button"
                className="lp-icon-btn"
                aria-label="Close full capture"
                onClick={() => {
                  setLightboxOpen(false);
                  expandBtnRef.current?.focus();
                }}
              >
                <CloseIcon size={18} />
              </button>
            </div>
            <div className={`lp-lightbox__media ${screen.frame === 'paper' ? 'is-paper-inset' : ''}`}>
              <img
                src={screen.src}
                width={screen.width}
                height={screen.height}
                alt={screen.alt}
              />
            </div>
            <div className="lp-lightbox__foot">
              <p>{screen.summary}</p>
              <div className="lp-win-meta__nav">
                <button
                  type="button"
                  className="lp-icon-btn"
                  aria-label="Previous capture"
                  onClick={() => setActiveIndex((idx) => (idx - 1 + PRODUCT_SCREENS.length) % PRODUCT_SCREENS.length)}
                >
                  <ArrowIcon size={15} direction="left" />
                </button>
                <span className="lp-mono lp-win-count">
                  {activeIndex + 1} / {PRODUCT_SCREENS.length}
                </span>
                <button
                  type="button"
                  className="lp-icon-btn"
                  aria-label="Next capture"
                  onClick={() => setActiveIndex((idx) => (idx + 1) % PRODUCT_SCREENS.length)}
                >
                  <ArrowIcon size={15} direction="right" />
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
