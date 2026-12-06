export function SornioMark({ size = 28, className = '' }) {
  return (
    <svg className={`sornio-mark ${className}`} width={size} height={size} viewBox="0 0 28 28" fill="none" role="img" aria-label="Sornio temporary brand mark">
      <g transform="rotate(-27 14 14)" fill="currentColor">
        <rect x="5" y="7" width="4" height="14" rx="2" />
        <rect x="12" y="3" width="4" height="22" rx="2" />
        <rect x="19" y="10" width="4" height="11" rx="2" />
      </g>
    </svg>
  );
}

export function Wordmark({ inverse = false, className = '', href = '/' }) {
  return (
    <a className={`wordmark ${inverse ? 'wordmark-inverse' : ''} ${className}`} href={href} aria-label="Sornio home">
      <SornioMark size={25} />
      <span>sornio</span>
      <span className="temporary-mark-label">TEMPORARY WORDMARK</span>
    </a>
  );
}

export function Icon({ name, size = 20, className = '' }) {
  const paths = {
    arrow: <><path d="M4 12h15"/><path d="m13 5 7 7-7 7"/></>,
    down: <><path d="M12 4v15"/><path d="m5 13 7 7 7-7"/></>,
    menu: <><path d="M4 8h16"/><path d="M4 16h16"/></>,
    close: <><path d="m6 6 12 12"/><path d="M18 6 6 18"/></>,
    receipt: <><path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z"/><path d="M9 8h6M9 12h6M9 16h3"/></>,
    stock: <><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5"/><path d="m3 16 9 5 9-5"/></>,
    purchase: <><path d="M4 5h16M4 12h10M4 19h7"/><path d="m17 15 3 3-3 3"/><path d="M20 18h-6"/></>,
    customer: <><circle cx="9" cy="8" r="3"/><path d="M3 20c.5-3.1 2.5-5 6-5s5.5 1.9 6 5"/><path d="M16 5.5a3 3 0 0 1 0 5.8M17 15c2.3.4 3.5 2 4 4"/></>,
    finance: <><path d="M4 19V5M4 19h17"/><path d="m7 15 4-4 3 2 6-7"/><path d="M16 6h4v4"/></>,
    report: <><path d="M5 3h10l4 4v14H5V3Z"/><path d="M14 3v5h5M8 12h8M8 16h8"/></>,
    spark: <><path d="m12 3 1.8 5.4L19 10.5l-5.2 2.1L12 18l-1.8-5.4L5 10.5l5.2-2.1L12 3Z"/><path d="m19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z"/></>,
    caret: <path d="m7 10 5 5 5-5"/>,
    crosshair: <><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v2M22 12h-2M12 22v-2M2 12h2"/></>,
  };
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {paths[name]}
    </svg>
  );
}
