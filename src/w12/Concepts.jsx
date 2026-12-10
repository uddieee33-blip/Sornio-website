import { useEffect } from 'react';
import './concepts.css';

const choices = {
  a: { name: 'Sculptural Precision', index: '01', lead: 'Built with intention.', note: 'A quiet architectural study in structure, care and possibility.' },
  b: { name: 'Powering Possibilities', index: '02', lead: 'Where ideas find momentum.', note: 'A study of distinct paths coming together and opening outward.' },
  c: { name: 'Editorial Modernism', index: '03', lead: 'Space to make more possible.', note: 'A typographic study in confidence, clarity and breathing room.' },
};
function Mark() { return <svg viewBox="0 0 48 48" aria-hidden="true"><path d="M16 7H40L44 15H20Z M4 20H28L32 28H8Z M16 33H40L44 41H20Z" fill="currentColor"/></svg>; }
function Artwork({ id }) {
  if (id === 'a') return <div className="w12-structure" aria-hidden="true"><i/><i/><i/><span/></div>;
  if (id === 'b') return <svg className="w12-paths" viewBox="0 0 700 560" aria-hidden="true"><path d="M-80 478 C140 478 175 301 365 301 S570 144 780 144"/><path d="M-80 530 C162 530 196 345 377 345 S595 202 780 202"/><path d="M-80 426 C118 426 155 257 353 257 S547 86 780 86"/><path className="w12-paths__light" d="M-80 478 C140 478 175 301 365 301 S570 144 780 144"/></svg>;
  return <div className="w12-editorial-art" aria-hidden="true"><span>S</span><div><i>01—03</i><p>Technology<br/>in service of<br/>what comes next.</p></div></div>;
}
export default function Concepts({ id }) {
  const c = choices[id];
  useEffect(() => { document.title = c ? `${c.name} — Sornio W12 study` : 'Sornio — W12 direction studies'; }, [c]);
  if (!c) return <main className="w12-index"><header><a href="/" className="w12-wordmark">sornio</a><span>CREATIVE FOUNDATION / W12</span></header><div className="w12-index__intro"><p>THREE STUDIES. ONE OPEN QUESTION.</p><h1>What should<br/><em>Sornio feel like?</em></h1><p>Three independent starting points for a brand in the making. Each is a proposal, awaiting founder review.</p></div><nav aria-label="Creative directions">{Object.entries(choices).map(([key, x]) => <a key={key} href={`/w12/${key}`}><span>{x.index}</span><strong>{x.name}</strong><span aria-hidden="true">→</span></a>)}</nav><footer>Concepts in review · Powering possibilities.</footer></main>;
  return <main className={`w12 w12--${id}`}><header className="w12-header"><a className="w12-logo" href="/w12" aria-label="Sornio W12 directions"><Mark/><span>sornio</span></a><span className="w12-header__label">BRAND STUDY / {c.index}</span><a className="w12-header__back" href="/w12">All directions</a></header><section className="w12-hero"><div className="w12-copy"><p className="w12-eyebrow">SORNIO / {c.name.toUpperCase()}</p><h1>{c.lead}</h1><p className="w12-description">{c.note}</p><a className="w12-cta" href="/product">Discover the product</a></div><Artwork id={id}/><div className="w12-bottom"><span>POWERING POSSIBILITIES.</span><span>CONCEPT {c.index} / 03</span></div></section><section className="w12-context"><p>THE IDEA</p><h2>Thoughtful technology for the work ahead.</h2><p>Sornio is building tools for businesses, with care for the people behind them. Our first desktop product is in development.</p><a href="/w12">Explore the other directions</a></section></main>;
}
