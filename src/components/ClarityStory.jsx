import { useEffect, useRef } from 'react';
import { Icon, SornioMark } from './Brand';

const scatter = [
  { x: -125, y: -62, r: -9 }, { x: 130, y: -68, r: 8 },
  { x: -108, y: 64, r: 7 }, { x: 104, y: 52, r: -8 },
  { x: 62, y: -132, r: 5 },
];

export function ClarityStory({ motionReduced = false }) {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const compactViewport = window.matchMedia('(max-width: 720px)');
    if (!section || !stage || motionReduced || compactViewport.matches) return undefined;
    const nodes = [...stage.querySelectorAll('[data-assembly-node]')];
    const paths = [...stage.querySelectorAll('.assembly-path')];
    let frame = 0;
    const paint = () => {
      if (compactViewport.matches) {
        nodes.forEach((node) => node.style.removeProperty('transform'));
        paths.forEach((path) => path.style.removeProperty('stroke-dashoffset'));
        stage.dataset.progress = '0';
        frame = 0;
        return;
      }
      const box = section.getBoundingClientRect();
      const sticky = section.querySelector('.clarity-sticky');
      const stickyTop = Number.parseFloat(getComputedStyle(sticky).top) || 0;
      const travel = Math.max(1, section.offsetHeight - sticky.offsetHeight);
      const progress = Math.max(0, Math.min(1, (stickyTop - box.top) / travel));
      stage.dataset.progress = progress.toFixed(2);
      nodes.forEach((node) => {
        const i = Number(node.dataset.assemblyNode);
        const from = scatter[i];
        const remaining = 1 - progress;
        node.style.transform = `translate3d(${from.x * remaining}px, ${from.y * remaining}px, 0) rotate(${from.r * remaining}deg)`;
      });
      paths.forEach((path) => {
        path.style.strokeDashoffset = `${Math.max(0, 440 * (1 - progress))}`;
      });
      frame = 0;
    };
    const requestPaint = () => {
      if (!compactViewport.matches && !frame) frame = window.requestAnimationFrame(paint);
    };
    paint();
    window.addEventListener('scroll', requestPaint, { passive: true });
    window.addEventListener('resize', requestPaint, { passive: true });
    return () => {
      window.removeEventListener('scroll', requestPaint);
      window.removeEventListener('resize', requestPaint);
      if (frame) window.cancelAnimationFrame(frame);
      nodes.forEach((node) => node.style.removeProperty('transform'));
      paths.forEach((path) => path.style.removeProperty('stroke-dashoffset'));
      stage.dataset.progress = '0';
    };
  }, [motionReduced]);

  return (
    <section id="capabilities" className="clarity-chapter" ref={sectionRef}>
      <div className="clarity-sticky">
        <div className="chapter-shell clarity-shell">
          <div className="chapter-index"><span>02</span><span>From complexity to clarity</span><span className="chapter-rule" /></div>
          <div className="clarity-intro">
            <div><p className="micro-label">THE ARCHITECTURE OF POSSIBILITY</p><h2>Separate pieces.<br/><em>One clearer picture.</em></h2></div>
            <p>Billing. Stock. Buying. Customer relationships. They are different parts of a day that still belong to one business.</p>
          </div>
          <div className="clarity-stage" ref={stageRef} data-progress="0" aria-label="A conceptual motion story: separate business operations gather into one connected system">
            <svg className="clarity-lines" viewBox="0 0 1000 460" preserveAspectRatio="none" aria-hidden="true">
              <path className="assembly-path" d="M500 60Q500 150 500 230"/><path className="assembly-path" d="M870 230Q690 230 500 230"/>
              <path className="assembly-path" d="M120 230Q310 230 500 230"/><path className="assembly-path" d="M500 410Q500 325 500 230"/>
              <path className="assembly-path" d="M830 380Q690 320 500 230"/>
            </svg>
            <div className="assembly-core"><span className="core-ring ring-outer"/><span className="core-ring ring-inner"/><span className="core-logo"><SornioMark size={27}/></span><strong>sornio</strong><small>ONE OPERATING IDEA</small></div>
            <div className="clarity-node node-billing" data-assembly-node="0"><span className="node-icon"><Icon name="receipt" size={16}/></span><span><small>01 / EXCHANGE</small><b>Billing</b></span><i className="node-signal"/></div>
            <div className="clarity-node node-inventory" data-assembly-node="1"><span className="node-icon"><Icon name="stock" size={16}/></span><span><small>02 / STOCK</small><b>Inventory</b></span><i className="node-signal"/></div>
            <div className="clarity-node node-purchasing" data-assembly-node="2"><span className="node-icon"><Icon name="purchase" size={16}/></span><span><small>03 / SUPPLY</small><b>Purchasing</b></span><i className="node-signal"/></div>
            <div className="clarity-node node-relationships" data-assembly-node="3"><span className="node-icon"><Icon name="customer" size={16}/></span><span><small>04 / PEOPLE</small><b>Customers</b></span><i className="node-signal"/></div>
            <div className="clarity-node node-insight" data-assembly-node="4"><span className="node-icon"><Icon name="finance" size={16}/></span><span><small>05 / PICTURE</small><b>Insights</b></span><i className="node-signal"/></div>
            <div className="clarity-corner">A CONNECTED BUSINESS / IN DEVELOPMENT</div>
          </div>
          <div className="clarity-afterword"><span>Less time keeping the pieces apart.</span><span>More attention for the business itself. <b>↗</b></span></div>
        </div>
      </div>
    </section>
  );
}
