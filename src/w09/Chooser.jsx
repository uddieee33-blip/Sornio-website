import { useEffect, useLayoutEffect, useRef } from 'react';
import './chooser.css';

/**
 * /w09 — the review index for the three creative directions.
 * Deliberately neutral in design so it does not influence the comparison.
 */

const DIRECTIONS = [
  {
    id: 'a',
    name: 'Luminous Precision',
    line: 'Dark, lit, product-first.',
    note: 'The hero is a real bill total drawn to scale. Light is justified by the figure, not added for atmosphere.',
    palette: ['#07090B', '#101418', '#E9EFF4', '#3FD6C4'],
  },
  {
    id: 'b',
    name: 'Industrial Minimalism',
    line: 'Light, graphite, engineering-led.',
    note: 'A datasheet rather than a landing page. Hairline rules, tabular figures, stated limits set as a register.',
    palette: ['#F4F4F1', '#16181A', '#6B7075', '#1C46E0'],
  },
  {
    id: 'c',
    name: 'Cinematic Editorial',
    line: 'Warm, human, artefact-led.',
    note: 'The shop at closing time. An editorial serif carries the human voice; a real receipt is the proof.',
    palette: ['#12100E', '#F2EDE4', '#C9C1B5', '#E4472B'],
  },
];

/**
 * A device preview that is honest about what it shows: the iframe is laid out
 * at its true device width (1280 or 390 CSS px) and then scaled down to fit the
 * card, so the composition inside is the real one, not a squashed approximation.
 */
function DeviceFrame({ id, label, width, height }) {
  const outer = useRef(null);
  const inner = useRef(null);

  useLayoutEffect(() => {
    const box = outer.current;
    const doc = inner.current;
    if (!box || !doc) return undefined;

    const apply = () => {
      const available = box.clientWidth;
      const k = Math.min(1, available / width);
      box.style.setProperty('--k', String(k));
      box.style.height = `${Math.round(height * k)}px`;
      doc.style.width = `${width}px`;
      doc.style.height = `${height}px`;
      doc.style.transform = `scale(${k})`;
    };

    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(box);
    return () => ro.disconnect();
  }, [width, height]);

  return (
    <div className="ch-device">
      <div className="ch-device__chrome" aria-hidden="true">
        <span>{label}</span>
        <span>{width} × {height}</span>
      </div>
      <div className="ch-device__box" ref={outer}>
        <div className="ch-device__doc" ref={inner}>
          <iframe
            src={`/w09/${id}?embed=1`}
            title={`${label} preview of this direction`}
            loading="lazy"
            tabIndex={-1}
            aria-hidden="true"
          />
        </div>
      </div>
    </div>
  );
}

export default function Chooser() {
  useEffect(() => {
    document.title = 'Sornio — W09 direction review';
  }, []);

  return (
    <div className="chooser">
      <header className="chooser__head">
        <div>
          <p className="chooser__eyebrow">W09 · Creative direction review</p>
          <h1 className="chooser__title">Three directions for Sornio.</h1>
        </div>
        <p className="chooser__lede">
          Each concept below is a real rendered prototype, not a mockup. Open one
          full-window to judge it the way a customer would, on a phone first.
          Nothing here replaces the current site until a direction is chosen.
        </p>
      </header>

      <ul className="chooser__grid">
        {DIRECTIONS.map((d) => (
          <li key={d.id} className="ch-card">
            <div className="ch-card__top">
              <span className="ch-card__key">{d.id.toUpperCase()}</span>
              <h2 className="ch-card__name">{d.name}</h2>
              <p className="ch-card__line">{d.line}</p>
              <p className="ch-card__note">{d.note}</p>
              <div className="ch-card__palette" aria-hidden="true">
                {d.palette.map((c) => (
                  <span key={c} style={{ background: c }} title={c} />
                ))}
              </div>
              <div className="ch-card__links">
                <a className="ch-card__open" href={`/w09/${d.id}`}>
                  Open full page
                </a>
                <a className="ch-card__quiet" href={`/w09/${d.id}#early-access`}>
                  Closing section
                </a>
              </div>
            </div>
            <div className="ch-card__frames">
              <DeviceFrame id={d.id} label="Desktop" width={1280} height={1320} />
              <DeviceFrame id={d.id} label="Phone" width={390} height={844} />
            </div>
          </li>
        ))}
      </ul>

      <footer className="chooser__foot">
        <p>
          Reviewed against the W08 candidate at commit <code>04e621a</code>.
          Concepts share one verified product model taken from the Sornio
          application repository, so differences are art direction, not content.
        </p>
        <a href="/">Return to the current site</a>
      </footer>
    </div>
  );
}
