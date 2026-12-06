import { lazy, Suspense } from 'react';
import { Icon, SornioMark } from './Brand';
import { MaskedHeading } from './MaskedHeading';
import { ProductMedia } from './ProductMedia';

const OrbitScene = lazy(() => import('./OrbitScene'));

function setTilt(event, strength = 1) {
  if (event.pointerType !== 'mouse') return;
  const box = event.currentTarget.getBoundingClientRect();
  const x = (event.clientX - box.left) / box.width - 0.5;
  const y = (event.clientY - box.top) / box.height - 0.5;
  event.currentTarget.style.setProperty('--tilt-x', `${(-y * 3.2 * strength).toFixed(2)}deg`);
  event.currentTarget.style.setProperty('--tilt-y', `${(x * 4.5 * strength).toFixed(2)}deg`);
}

function resetTilt(event) {
  event.currentTarget.style.setProperty('--tilt-x', '0deg');
  event.currentTarget.style.setProperty('--tilt-y', '0deg');
}

export function Hero({ reducedMotion = false }) {
  return (
    <section className="hero" id="top" data-reveal>
      <div className="hero-copy">
        <p className="hero-eyebrow hero-enter hero-enter-1"><span className="eyebrow-mark"/>A BUSINESS OPERATING SYSTEM · IN THE MAKING</p>
        <MaskedHeading
          as="h1"
          lines={[<span key="a">Small business,</span>, <em key="b">big numbers.</em>]}
        />
        <div className="hero-support hero-enter hero-enter-3">
          <p className="hero-promise">A clearer operating system for independent retail.</p>
          <p className="hero-detail">Sornio is being built for the everyday work behind a sale: billing, stock, supplier details and the numbers that help a business move forward.</p>
          <a className="quiet-link" href="#capabilities">See how the pieces fit <Icon name="arrow" size={17}/></a>
        </div>
        <div className="hero-edition hero-enter hero-enter-4"><span>01</span><span>HUMAN-CENTERED PRECISION</span><span>INDIA · DESIGNED FOR WHAT’S NEXT</span></div>
      </div>

      <figure className="hero-stage hero-enter hero-enter-5" onPointerMove={(event) => setTilt(event, 1)} onPointerLeave={resetTilt} aria-label="Conceptual Sornio workspace illustration using fictional sample data">
        <div className="stage-coordinate coordinate-one" data-hero-depth="0.18">GRID / 04—12<br/>SYSTEM STUDY</div>
        <div className="stage-coordinate coordinate-two" data-hero-depth="0.18">S / 001</div>
        <svg className="stage-drawing" viewBox="0 0 720 680" aria-hidden="true">
          <circle cx="365" cy="337" r="269"/><circle cx="365" cy="337" r="227"/><circle cx="365" cy="337" r="177"/>
          <path d="M62 338h604M365 35v600M151 124l430 430M580 124 150 554"/>
          <path className="stage-drawing-accent" d="M365 74a263 263 0 0 1 247 172M109 411a263 263 0 0 0 189 185"/>
          <circle cx="365" cy="337" r="7" className="stage-pin"/>
        </svg>
        <Suspense fallback={null}><OrbitScene reducedMotion={reducedMotion}/></Suspense>
        <div className="hero-satellite satellite-top"><span className="satellite-coordinate">01 / SALE</span><b>₹ 1,280</b><span>sample total</span></div>
        <div className="hero-satellite satellite-side"><span className="satellite-glyph"><Icon name="stock" size={17}/></span><b>Stock</b><span>in the picture</span></div>
        <div className="hero-satellite satellite-bottom"><span className="satellite-glyph"><Icon name="purchase" size={17}/></span><b>Replenish</b><span>when it makes sense</span></div>
        <div className="hero-laptop" aria-hidden="true">
          <ProductMedia slot="heroWorkspace" className="laptop-screen">
            <div className="laptop-top"><SornioMark size={16}/><span>THE SORNIO WORKSPACE</span><i/></div>
            <div className="laptop-welcome"><span>CONCEPT · SAMPLE STORE</span><b>Good afternoon.</b><small>Here’s the shape of today.</small></div>
            <div className="laptop-stat"><span>SALES / SAMPLE</span><b>₹ 4,280</b><div className="laptop-bars"><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/></div></div>
            <div className="laptop-rows"><span><i/> Billing <b>in view</b></span><span><i/> Inventory <b>in view</b></span><span><i/> Purchasing <b>in view</b></span></div>
            <div className="laptop-window-mark"><SornioMark size={25}/></div>
          </ProductMedia>
          <div className="laptop-base"/>
        </div>
        <figcaption className="hero-caption" data-hero-depth="0.12"><span className="caption-pip"/>Conceptual interface · fictional sample figures · not an application screenshot</figcaption>
        <span className="stage-index" data-hero-depth="0.14">A CLEARER OPERATIONAL PICTURE / 2026</span>
      </figure>
      <a href="#capabilities" className="hero-scroll hero-enter hero-enter-6" aria-label="Scroll to explore the story"><span>SCROLL TO EXPLORE</span><Icon name="down" size={15}/></a>
    </section>
  );
}
