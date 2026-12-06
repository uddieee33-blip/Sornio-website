import { SornioMark } from './Brand';
import { MaskedHeading } from './MaskedHeading';

const principles = [
  ['01', 'Keep the day moving', 'Offline-first operation is a design aim. Exact workflows and limits will be clear before release.'],
  ['02', 'Know where work lives', 'Local storage is part of the product direction; retention and sync behaviour are still being defined.'],
  ['03', 'Make recovery thoughtful', 'Backup and recovery belong in the design from the start. They are not yet a released capability.'],
];

export function ConfidenceStory() {
  return (
    <section id="about" className="confidence-chapter" data-reveal>
      <div className="chapter-shell confidence-shell">
        <div className="chapter-index chapter-index-light" data-chapter-index><span>05</span><span>Confidence by design</span><span className="chapter-rule" /></div>
        <div className="confidence-intro">
          <p className="micro-label">ABOUT THE WAY WE’RE BUILDING</p>
          <MaskedHeading as="h2" lines={[<span key="a">Let the technology</span>, <em key="b">hold the detail.</em>]} />
          <p className="confidence-lead">So the person running the business can stay with the work, the customer and the next good decision.</p>
        </div>

        <div className="confidence-composition">
          <div className="confidence-map" data-parallax="0.08" role="img" aria-label="Conceptual diagram showing day-to-day business work, locally considered data, and a planned recovery path">
            <svg className="confidence-drawing" viewBox="0 0 700 520" aria-hidden="true">
              <path className="confidence-path path-a" d="M99 230C122 91 254 40 365 85s183 150 133 268c-51 119-210 144-322 80C101 384 78 314 99 230Z"/>
              <path className="confidence-path path-b" d="M166 230c17-90 108-137 190-108 75 26 123 107 91 181-34 79-128 109-211 65-54-29-80-77-70-138Z"/>
              <path className="confidence-path path-c" d="M201 244c0-80 64-139 144-139 74 0 132 59 132 131"/>
              <path className="confidence-dash" d="M109 229c0-66 27-120 76-160"/>
              <circle className="confidence-origin" cx="352" cy="240" r="16"/><circle className="confidence-origin-small" cx="352" cy="240" r="5"/>
              <path className="confidence-bridge" d="M352 256v89m0 0h-97m97 0h100"/>
              <circle className="confidence-node" cx="255" cy="345" r="7"/><circle className="confidence-node" cx="452" cy="345" r="7"/>
              <text x="350" y="400" textAnchor="middle">A CONCEPTUAL DATA HOME</text>
              <text x="114" y="86">LOCAL BY DESIGN</text><text x="495" y="470">RECOVERY, CONSIDERED</text>
            </svg>
            <div className="confidence-center"><span className="center-coordinate">THE WORKING DAY</span><strong>Here, when<br/>you need it.</strong><i/></div>
            <div className="confidence-callout callout-local"><span className="callout-index">A</span><b>Everyday work</b><small>Designed to work offline</small></div>
            <div className="confidence-callout callout-data"><span className="callout-index">B</span><b>Business data</b><small>Local-first direction</small></div>
            <div className="confidence-callout callout-recovery"><span className="callout-index">C</span><b>Recovery path</b><small>In development</small></div>
          </div>
          <div className="confidence-principles">
            {principles.map(([number, title, copy]) => (
              <article className="confidence-principle" key={number}>
                <span className="principle-index">{number} / THE INTENTION</span>
                <h3>{title}</h3><p>{copy}</p>
                <span className="building-label"><i/>BEING DESIGNED</span>
              </article>
            ))}
          </div>
        </div>
        <div className="confidence-footnote"><SornioMark size={15}/><span>Trust is earned in the details—and in saying clearly what is still being built.</span></div>
      </div>
    </section>
  );
}
