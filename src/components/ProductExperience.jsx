import { useState } from 'react';
import { capabilities } from '../data/content';
import { Icon } from './Brand';
import { MaskedHeading } from './MaskedHeading';
import { ProductMedia } from './ProductMedia';

const sectionIcons = {
  billing: 'receipt', inventory: 'stock', purchasing: 'purchase',
  customers: 'customer', finance: 'finance', reports: 'report',
};

function pointerTilt(event) {
  if (event.pointerType !== 'mouse') return;
  const bounds = event.currentTarget.getBoundingClientRect();
  const x = (event.clientX - bounds.left) / bounds.width - 0.5;
  const y = (event.clientY - bounds.top) / bounds.height - 0.5;
  event.currentTarget.style.setProperty('--tilt-x', `${(-y * 2.8).toFixed(2)}deg`);
  event.currentTarget.style.setProperty('--tilt-y', `${(x * 3.5).toFixed(2)}deg`);
}

function resetTilt(event) {
  event.currentTarget.style.setProperty('--tilt-x', '0deg');
  event.currentTarget.style.setProperty('--tilt-y', '0deg');
}

export function ProductExperience() {
  const [activeId, setActiveId] = useState('billing');
  const current = capabilities.find((item) => item.id === activeId) ?? capabilities[0];
  const selectedIndex = capabilities.findIndex((item) => item.id === activeId);

  return (
    <section id="product" className="product-chapter chapter-space" data-reveal>
      <div className="chapter-shell">
        <div className="chapter-index" data-chapter-index><span>03</span><span>Step inside the idea</span><span className="chapter-rule" /></div>
        <div className="product-intro">
          <div>
            <p className="micro-label">A BUSINESS, IN BETTER FOCUS</p>
            <MaskedHeading as="h2" lines={[<span key="a">Useful details.</span>, <em key="b">One bigger picture.</em>]} />
          </div>
          <p className="section-lead">Choose a moment from the working day. Each view is a product concept, shaped around a different part of running a business.</p>
        </div>

        <div className="product-lab">
          <div className="capability-selector" role="group" aria-label="Choose a conceptual business workflow">
            <p className="selector-heading">A SYSTEM WITH ROOM FOR</p>
            {capabilities.map((item) => (
              <button
                className={`capability-option ${activeId === item.id ? 'is-active' : ''}`}
                type="button"
                key={item.id}
                data-capability={item.id}
                aria-pressed={activeId === item.id}
                onClick={() => setActiveId(item.id)}
              >
                <span className="capability-number">{item.number}</span>
                <Icon name={sectionIcons[item.id]} size={18} />
                <span className="capability-name">{item.label}</span>
                <span className="capability-arrow"><Icon name="arrow" size={15} /></span>
              </button>
            ))}
            <p className="selector-note">A considered system, not a stack of separate tools.</p>
          </div>

          <div className="product-focus" data-parallax="0.05" onPointerMove={pointerTilt} onPointerLeave={resetTilt}>
            <div className="focus-glint" aria-hidden="true" />
            <div className="focus-copy" key={current.id}>
              <p className="micro-label">{current.eyebrow}</p>
              <h3>{current.headline}</h3>
              <p>{current.description}</p>
              <span className="concept-stamp">CONCEPT · SAMPLE FIGURES · NOT RELEASED SOFTWARE</span>
            </div>
            <ProductMedia slot="workflowWorkspace" className="concept-window" key={`window-${current.id}`} role="region" aria-label={`${current.label} conceptual interface`} aria-live="polite">
              <div className="concept-titlebar">
                <span className="titlebar-mark"><i/><i/><i/></span>
                <span>SORNIO / WORKSPACE CONCEPT</span>
                <span className="titlebar-status"><i/> SAMPLE</span>
              </div>
              <div className="concept-layout">
                <aside className="concept-sidebar" aria-label="Conceptual workspace sections">
                  <div className="concept-wordmark"><span className="tiny-mark">S</span><b>sornio</b></div>
                  <span className="side-caption">SAMPLE STORE</span>
                  {capabilities.map((item) => (
                    <div className={`concept-side-link ${item.id === current.id ? 'current' : ''}`} key={item.id}>
                      <Icon name={sectionIcons[item.id]} size={13} /><span>{item.label}</span>
                    </div>
                  ))}
                  <span className="sidebar-foot">CONCEPT ONLY</span>
                </aside>
                <div className="concept-dashboard">
                  <div className="dashboard-heading">
                    <div><span className="dashboard-date">SAMPLE WORKSPACE · INDIA</span><h4>{current.label}, at a glance.</h4></div>
                    <div className="dashboard-date-pill">21 OCT · SAMPLE</div>
                  </div>
                  <div className="dashboard-summary">
                    <div className="summary-metric">
                      <span>{current.metricLabel}</span>
                      <strong>{current.metric}</strong>
                      <small>Fictional sample data</small>
                      <svg className="summary-chart" viewBox="0 0 320 100" preserveAspectRatio="none" aria-hidden="true">
                        <defs><linearGradient id="chart-wash" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#d56a4b" stopOpacity=".24"/><stop offset="1" stopColor="#d56a4b" stopOpacity="0"/></linearGradient></defs>
                        <path className="chart-area" d={selectedIndex % 2 ? 'M0 76 C32 66 40 72 66 53 S113 70 139 43 S190 51 212 27 S270 50 320 12 V100 H0Z' : 'M0 82 C30 67 44 73 70 55 S118 57 142 41 S185 53 212 31 S266 34 320 15 V100 H0Z'} />
                        <path className="chart-line" d={selectedIndex % 2 ? 'M0 76 C32 66 40 72 66 53 S113 70 139 43 S190 51 212 27 S270 50 320 12' : 'M0 82 C30 67 44 73 70 55 S118 57 142 41 S185 53 212 31 S266 34 320 15'} />
                      </svg>
                    </div>
                    <div className="summary-note"><span className="note-orbit"><Icon name={sectionIcons[current.id]} size={17}/></span><span className="summary-note-label">A SMALLER MOMENT, MADE CLEAR</span><strong>{current.label}</strong><span>One view in a wider operational picture.</span></div>
                  </div>
                  <div className="table-label"><strong>In the picture</strong><span>ILLUSTRATIVE EXAMPLE</span></div>
                  <div className="concept-table">
                    {current.rows.map(([label, value], index) => (
                      <div className="concept-row" key={`${current.id}-${label}`}>
                        <span className="table-index">0{index + 1}</span><span className="table-name">{label}</span><span className="table-value">{value}</span>
                      </div>
                    ))}
                  </div>
                  <div className="concept-foot"><span>{current.stamp}</span><span>FICTIONAL SCENARIO</span></div>
                </div>
              </div>
            </ProductMedia>
            <span className="focus-edge-note">A WORKING CONCEPT, NOT AN APPLICATION SCREENSHOT</span>
          </div>
        </div>
        <div className="product-afterword"><span>From the first exchange to the end-of-day view.</span><span>Still in the making. <b>↗</b></span></div>
      </div>
    </section>
  );
}
