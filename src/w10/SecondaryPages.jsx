import { useEffect, useRef, useState } from 'react';
import {
  CAPABILITY_REGISTRY,
  ENGINEERING_MILESTONES,
  PRODUCT_LINEAGE,
  STATUS_TIERS,
  W09_CORRECTIONS,
} from '../data/productCapabilities';
import {
  MEDIA_PROVENANCE,
  PRODUCT_SCREENS,
  REQUIRED_PRODUCTION_CAPTURES,
  SECONDARY_SCREENS,
} from '../data/productMedia';
import { AppLink, ArrowIcon } from './chrome';
import fallbackReleases from '../data/releases.json';

/**
 * PageHero — the opening frame of every inner route.
 *
 * W12.5 replaced one shared template with three registers, because a legal
 * notice, a product index and a company essay should not open the same way:
 *
 *   'spread'  — title in the left measure, the argument set as a second
 *               column on the same baseline. Used where the page makes a
 *               case (About, Reliability).
 *   'index'   — title in the left measure, a numbered contents list on the
 *               right that doubles as the page's navigation. Used where the
 *               page is a directory of real product areas (Product).
 *   'compact' — a shorter frame for utility pages (Support, Downloads,
 *               Legal, 404) so the content itself starts higher.
 *
 * Everything else keeps the default stacked frame.
 */
function PageHero({ eyebrow, title, softTitle, lede, meta, variant = 'default', aside, spoors }) {
  const cls = `lp-page-hero lp-page-hero--${variant}`;
  return (
    <section className={cls}>
      <div className="lp-wrap lp-page-hero__grid">
        <div className="lp-page-hero__main">
          <span className="lp-eyebrow" data-lp-hero>{eyebrow}</span>
          <h1 className="lp-page-hero__title" data-lp-hero>
            {title}
            {softTitle ? <span className="lp-h2__soft"> {softTitle}</span> : null}
          </h1>
        </div>
        <div className="lp-page-hero__side">
          <p className="lp-page-hero__lede" data-lp-hero>{lede}</p>
          {aside}
          {meta ? <div className="lp-page-hero__meta" data-lp-hero>{meta}</div> : null}
        </div>
      </div>
      {spoors ? <div className="lp-wrap lp-page-hero__spoors" data-lp-hero>{spoors}</div> : null}
    </section>
  );
}

/* ============================================================================
   /product — Product deep-dive (all 8 real desktop work areas)
   ============================================================================ */
const ALL_WORK_AREAS = [
  ...PRODUCT_SCREENS,
  SECONDARY_SCREENS.customers,
  SECONDARY_SCREENS.settings,
];

const SHORTCUTS = [
  ['F2', 'Jump straight to item search or barcode input'],
  ['F3', 'Edit quantity on the active cart line'],
  ['Enter', 'Add an exact barcode or SKU match to the bill'],
  ['F4', 'Review quote, tax snapshot and payment split'],
  ['Alt + Enter', 'Confirm and post the reviewed sale'],
  ['F8', 'Recover a pending sale after interruption'],
];

export function ProductPage({ onNavigate }) {
  const [selectedId, setSelectedId] = useState(ALL_WORK_AREAS[0].id);
  const railRef = useRef(null);
  const current = ALL_WORK_AREAS.find((item) => item.id === selectedId) ?? ALL_WORK_AREAS[0];
  /*
   * W12.6: /product is now the only place on the site with a full-resolution
   * viewer. The homepage used to carry one inside its tabbed showcase; the
   * section was removed as part of the reduction (four presentations of the
   * same four captures), but the capability it offered — read a capture at
   * 1:1, close with Escape, get focus back — is real and belongs here, beside
   * the evidence it magnifies.
   */
  const [expanded, setExpanded] = useState(false);
  const expandRef = useRef(null);
  const closeRef = useRef(null);

  useEffect(() => {
    if (!expanded) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const timer = window.setTimeout(() => closeRef.current?.focus(), 30);
    const onKey = (event) => {
      if (event.key === 'Escape') {
        setExpanded(false);
        expandRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [expanded]);

  return (
    <main id="content">
      <PageHero
        eyebrow="Product"
        title="Eight work areas."
        softTitle="One encrypted workspace."
        lede="Sornio brings billing, stock, customer credit, suppliers, closing and financial journals into a single offline-first Windows desktop application."
        variant="index"
        aside={
          <ol className="lp-hero-index">
            {ALL_WORK_AREAS.map((item, i) => (
              <li key={item.id}>
                <button
                  type="button"
                  className={`lp-hero-index__row ${selectedId === item.id ? 'is-active' : ''}`}
                  onClick={() => setSelectedId(item.id)}
                >
                  <span className="lp-mono lp-hero-index__num">{String(i + 1).padStart(2, '0')}</span>
                  <span className="lp-hero-index__name">{item.label}</span>
                </button>
              </li>
            ))}
          </ol>
        }
        meta={
          <>
            <span className="lp-status">
              <i aria-hidden="true" />
              {PRODUCT_LINEAGE.appVersion} · Schema v{PRODUCT_LINEAGE.schemaVersion}
            </span>
            <span className="lp-page-hero__hint">Select an area to open its capture below.</span>
          </>
        }
      />

      <section className="lp-section">
        <div className="lp-wrap">
          <div className="lp-dir-layout">
            <aside className="lp-dir-rail" aria-label="Workspace directory" ref={railRef}>
              <span className="lp-mono lp-dir-rail__head">DESKTOP SCREENS ({ALL_WORK_AREAS.length})</span>
              {ALL_WORK_AREAS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`lp-dir-btn ${selectedId === item.id ? 'is-active' : ''}`}
                  aria-pressed={selectedId === item.id}
                  onClick={(event) => {
                    setSelectedId(item.id);
                    // On a phone the rail is a horizontal strip that overflows;
                    // choosing a workspace further along it must bring the
                    // button into view. `block: 'nearest'` keeps the page where
                    // it is, so the capture underneath does not jump.
                    event.currentTarget.scrollIntoView({ inline: 'nearest', block: 'nearest' });
                  }}
                >
                  <strong>{item.label}</strong>
                  <span>{item.windowTitle.replace('Sornio · ', '')}</span>
                </button>
              ))}
            </aside>

            <div className="lp-dir-viewer">
              <div
                className="lp-stage-frame"
                data-product-media={current.slot}
                data-media-status={current.mode}
                data-media-frame={current.frame}
              >
                <div className="lp-win-bar">
                  <span className="lp-win-dots" aria-hidden="true"><i /><i /><i /></span>
                  <span className="lp-mono lp-win-title">{current.windowTitle}</span>
                  <button
                    type="button"
                    ref={expandRef}
                    className="lp-win-expand"
                    onClick={() => setExpanded(true)}
                  >
                    Full resolution
                  </button>
                </div>
                <div className={`lp-win-viewport ${current.frame === 'paper' ? 'is-paper-inset' : ''}`}>
                  <button
                    type="button"
                    className="lp-win-open"
                    onClick={() => setExpanded(true)}
                    aria-label={`Open the ${current.label} capture at full resolution`}
                  >
                    <img
                      src={current.src}
                      width={current.width}
                      height={current.height}
                      alt={current.alt}
                      className="lp-win-img"
                    />
                  </button>
                </div>
                <div className="lp-win-meta">
                  <div className="lp-win-meta__copy">
                    <h2 className="lp-win-meta__title">{current.label}</h2>
                    <p className="lp-win-meta__desc">{current.summary}</p>
                  </div>
                </div>
              </div>
              <p className="lp-provenance">
                <span className="lp-mono lp-provenance__tag">PROVENANCE</span>
                <span>{MEDIA_PROVENANCE.shortDisclosure}. Replacement target: {current.replaceWith}</span>
              </p>
              {expanded ? (
                <div className="lp-lightbox" role="dialog" aria-modal="true" aria-label={`${current.label} capture at full resolution`}>
                  <div className="lp-lightbox__box">
                    <div className="lp-lightbox__head">
                      <span className="lp-mono">{current.windowTitle}</span>
                      <button type="button" ref={closeRef} className="lp-lightbox__close" onClick={() => setExpanded(false)}>
                        Close
                      </button>
                    </div>
                    <img src={current.src} width={current.width} height={current.height} alt={current.alt} />
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      <section className="lp-section lp-section--tinted">
        <div className="lp-wrap lp-two-col">
          <div data-lp-reveal>
            <span className="lp-eyebrow">Counter speed</span>
            <h2 className="lp-h2">Built for hands on the keyboard.</h2>
            <p className="lp-lede">
              When six customers are waiting, reaching for a mouse slows everything down. Every
              checkout action maps to consistent keyboard shortcuts alongside USB barcode scanning.
            </p>
          </div>
          <dl className="lp-kv-list" data-lp-reveal>
            {SHORTCUTS.map(([key, desc]) => (
              <div key={key}>
                <dt><kbd className="lp-kbd">{key}</kbd></dt>
                <dd>{desc}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="lp-section">
        <div className="lp-wrap lp-two-col">
          <div data-lp-reveal>
            <span className="lp-eyebrow">Centralized media plan</span>
            <h2 className="lp-h2">Captures queued before launch.</h2>
            <p className="lp-lede">
              Because Sornio’s desktop UI is still evolving, the preview captures shown above are
              loaded from a single swap-in registry (<code>src/data/productMedia.js</code>). Before
              public launch, they will be replaced with approved native Windows captures.
            </p>
            <div className="lp-inline-link">
              <AppLink className="lp-text-link" href="/reliability" onNavigate={onNavigate}>
                Inspect verified capabilities <ArrowIcon size={15} />
              </AppLink>
            </div>
          </div>
          <ul className="lp-plain-list" data-lp-reveal>
            {REQUIRED_PRODUCTION_CAPTURES.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}

/* ============================================================================
   /reliability — Evidence-backed product capability registry & W09 correction
   ============================================================================ */
const TIER_FILTERS = [
  { id: 'all', label: 'All entries' },
  { id: 'installed_windows_verified', label: 'Windows CI verified' },
  { id: 'technically_verified', label: 'Technically verified' },
  { id: 'implemented', label: 'Implemented' },
  { id: 'pending_qualification', label: 'Pending qualification' },
  { id: 'planned', label: 'Planned' },
  { id: 'publicly_released', label: 'Publicly released' },
];

/**
 * TierLedger — the hero's aside on /reliability.
 *
 * The page's argument is arithmetic, so the argument is shown as arithmetic:
 * how many capabilities sit in each verification tier, before the filterable
 * registry below repeats it in detail. Pure CSS bars, no chart library.
 */
function TierLedger() {
  const counts = CAPABILITY_REGISTRY.reduce((acc, entry) => {
    acc[entry.tier] = (acc[entry.tier] ?? 0) + 1;
    return acc;
  }, {});
  const total = CAPABILITY_REGISTRY.length;
  const LEDGER_LABEL = {
    installed_windows_verified: 'Windows CI verified',
    technically_verified: 'Technically verified',
    implemented: 'Implemented',
    pending_qualification: 'Pending bench QA',
    planned: 'Planned',
    publicly_released: 'Public release',
  };
  const rows = TIER_FILTERS.filter((item) => item.id !== 'all' && counts[item.id]);
  return (
    <div className="lp-tier-ledger">
      <p className="lp-mono lp-tier-ledger__head">
        {total} capabilities · six tiers · audited {PRODUCT_LINEAGE.auditedOn}
      </p>
      <ul>
        {rows.map((item) => (
          <li key={item.id}>
            <span className="lp-tier-ledger__label">{LEDGER_LABEL[item.id] ?? item.label}</span>
            <span className="lp-tier-ledger__bar" aria-hidden="true">
              <i style={{ width: `${(counts[item.id] / total) * 100}%` }} data-tier={item.id} />
            </span>
            <span className="lp-tier-ledger__count">{counts[item.id]}</span>
          </li>
        ))}
      </ul>
      <p className="lp-tier-ledger__note">
        Counts are computed from the same registry rendered below. A tier is a statement about
        evidence, not about readiness to sell.
      </p>
    </div>
  );
}

export function ReliabilityPage() {
  const [filter, setFilter] = useState('all');
  const counts = CAPABILITY_REGISTRY.reduce((acc, entry) => {
    acc[entry.tier] = (acc[entry.tier] ?? 0) + 1;
    return acc;
  }, {});
  const visibleRows =
    filter === 'all'
      ? CAPABILITY_REGISTRY
      : CAPABILITY_REGISTRY.filter((entry) => entry.tier === filter);

  return (
    <main id="content">
      <PageHero
        eyebrow="Reliability & Verification"
        title="Plain facts about what works"
        softTitle="and what is still pending."
        variant="spread"
        lede="Every statement below is traced directly to the Sornio product repository. Engineering verification is never presented as physical bench approval, statutory tax certification, or commercial launch."
        aside={<TierLedger />}
        meta={
          <span className="lp-mono lp-page-hero__code">
            Audited {PRODUCT_LINEAGE.auditedOn} · main {PRODUCT_LINEAGE.main.shortSha} ·{' '}
            {PRODUCT_LINEAGE.sqlcipherVersion}
          </span>
        }
      />

      {/*
        * W12.6 · The registry, rebuilt as a verifiable record rather than a list
        * of cards.
        *
        * W12.5 rendered fifteen identical bordered boxes, each with a heading,
        * a paragraph, a boundary sentence, a file list and a run list at the
        * same weight. Read top to bottom, nothing was more important than
        * anything else, and the page read as a transcript. The composition now
        * is a table with one visible spine: a running index, the claim, the
        * tier, the summary, then the boundary and the proof as indented
        * appendix lines. The boundary keeps its own label because a claim
        * without its limit is the thing this page exists to prevent.
        */}
      <section className="lp-section" id="registry" aria-labelledby="lp-reg-heading">
        <div className="lp-wrap">
          <div className="lp-head lp-head--tight">
            <span className="lp-eyebrow">Capability registry</span>
            <h2 id="lp-reg-heading" className="lp-h2">Six verification tiers.</h2>
            <p className="lp-lede">
              Every row states what has been verified, in which tier, and where the evidence stops.
              Nothing appears in a higher tier than its proof.
            </p>
          </div>

          <div className="lp-filter-bar" role="group" aria-label="Filter capabilities by verification tier">
            {TIER_FILTERS.map((item) => {
              const count = item.id === 'all' ? CAPABILITY_REGISTRY.length : counts[item.id] ?? 0;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={filter === item.id}
                  className={`lp-filter-btn ${filter === item.id ? 'is-active' : ''}`}
                  onClick={() => setFilter(item.id)}
                >
                  {item.label}
                  <span className="lp-filter-btn__count">{count}</span>
                </button>
              );
            })}
          </div>

          <ol className="lp-register">
            {visibleRows.map((entry, index) => {
              const tier = STATUS_TIERS[entry.tier];
              return (
                <li
                  key={entry.id}
                  className={`lp-register__row ${entry.noneYet ? 'is-empty-tier' : ''}`}
                  data-tier={entry.tier}
                >
                  <span className="lp-register__index" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div className="lp-register__body">
                    <div className="lp-register__claim">
                      <h3>{entry.area}</h3>
                      <span className={`lp-mono lp-register__tier is-${entry.tier}`}>
                        {entry.noneYet ? 'None publicly released' : tier.shortLabel}
                      </span>
                    </div>
                    <p className="lp-register__summary">{entry.summary}</p>
                    {/* W12.9 · Progressive disclosure for the proof trail only.
                        What decides whether a claim can be trusted stays visible
                        on the page: the claim, its verification tier, the
                        summary, and the material limitation in full. What
                        collapses is the file-and-run appendix — the thing a
                        reader opens when they want to check us, not when they
                        are scanning for what is real.
                        Nothing is removed or shortened. The appendix is in the
                        document and in the accessibility tree either way, and a
                        native <details> is keyboard operable and announced as a
                        disclosure with no JavaScript of ours. No content is put
                        behind a control that a visitor is required to open. */}
                    <p className="lp-register__boundary">
                      <span className="lp-mono lp-register__label">Boundary</span>
                      {entry.boundary}
                    </p>
                    <details className="lp-register__appendix">
                      <summary>
                        <span className="lp-mono lp-register__appendix-label">
                          Sources &amp; evidence runs
                        </span>
                        <span className="lp-register__appendix-cue" aria-hidden="true" />
                      </summary>
                      <div className="lp-register__proof">
                        <span className="lp-mono lp-register__label">Sources</span>
                        <span className="lp-register__sources">{entry.sources.join('  ·  ')}</span>
                        <span className="lp-mono lp-register__label">Evidence</span>
                        <span className="lp-register__evidence">{entry.evidence}</span>
                      </div>
                    </details>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* Transparent W09 -> W10 Correction Record */}
      <section className="lp-section lp-section--tinted" aria-labelledby="lp-corr-heading">
        <div className="lp-wrap">
          <div className="lp-head lp-head--tight">
            <span className="lp-eyebrow">Accuracy correction</span>
            <h2 id="lp-corr-heading" className="lp-h2">
              Updated from live native code,
              <span className="lp-h2__soft"> not legacy web docs.</span>
            </h2>
            <p className="lp-lede">
              Earlier W09 prototypes cited legacy documentation for the older hosted preview and
              mistakenly listed three implemented native features as absent. Auditing the active
              Rust and Tauri source corrected the record below.
            </p>
          </div>

          <div className="lp-corr-list">
            {W09_CORRECTIONS.map((row) => (
              <div key={row.topic} className="lp-corr-row">
                <h3>{row.topic}</h3>
                <div>
                  <span className="lp-mono lp-corr-tag">Previous W09 note</span>
                  <p>{row.w09Claim}</p>
                </div>
                <div>
                  <span className="lp-mono lp-corr-tag is-verified">Live repository evidence</span>
                  <p>{row.verifiedTruth}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Authoritative Lineage SHAs */}
      <section className="lp-section" aria-labelledby="lp-lin-heading">
        <div className="lp-wrap">
          <div className="lp-head lp-head--tight">
            <span className="lp-eyebrow">Inspected commits</span>
            <h2 id="lp-lin-heading" className="lp-h2">Repository lineage.</h2>
          </div>
          <dl className="lp-lineage-list">
            <div>
              <dt>
                <strong>{PRODUCT_LINEAGE.main.label}</strong>
                <span className="lp-mono">{PRODUCT_LINEAGE.main.shortSha} · Merged {PRODUCT_LINEAGE.main.mergedAt}</span>
              </dt>
              <dd>
                Windows installed-app workflow run <code>{PRODUCT_LINEAGE.main.windowsRunId}</code>{' '}
                (commit <code>{PRODUCT_LINEAGE.main.windowsRunSha.slice(0, 8)}</code>) passed all
                three jobs: offline app & recovery, 0.3.0→0.4.0 upgrade & 10k/50k scale, and
                installed nonzero GST audit.
              </dd>
            </div>
            {PRODUCT_LINEAGE.references.map((ref) => (
              <div key={ref.sha}>
                <dt>
                  <strong>{ref.label}</strong>
                  <span className="lp-mono">{ref.shortSha} · {ref.state}</span>
                </dt>
                <dd>{ref.note}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </main>
  );
}

/* ============================================================================
   /about (and /our-story) — About Sornio
   ============================================================================ */
const PRINCIPLES = [
  {
    title: 'Your shop records belong on your counter',
    body: 'A local store should never stop selling because a broadband cable snapped outside. Sornio puts the encrypted database inside your own Windows PC first.',
  },
  {
    title: 'Plain arithmetic over glossy estimates',
    body: 'Rounding errors of ten paise multiply across thousands of bills. Every line item, tax split and ledger balance stays in exact integer paise inside native code.',
  },
  {
    title: 'Honesty about digital settlement',
    body: 'Recording a UPI screenshot is not the same as money landing in your bank account. Sornio keeps unverified digital tenders visibly separate until you check your statement.',
  },
  {
    title: 'Calm screens for long workdays',
    body: 'Shopkeepers stare at their counter monitor for ten hours a day. We avoid clutter, pop-ups and flashing banners so totals and stock counts remain unmistakable.',
  },
];

export function AboutPage({ onNavigate }) {
  return (
    <main id="content">
      <PageHero
        eyebrow="About Sornio"
        title="Software that respects"
        softTitle="the work behind the counter."
        variant="spread"
        lede="Small businesses run on real cash, real stock, and real customer relationships. Sornio is being built to give independent Indian retailers software with the precision usually reserved for large enterprises, without the noise."
        aside={
          <p className="lp-pull">
            A shopkeeper should be able to close the drawer at nine at night and trust every figure
            in front of them.
          </p>
        }
      />

      <section className="lp-section">
        <div className="lp-wrap lp-essay">
          <p className="lp-essay__lead">
            Most retail tools force a frustrating choice: stay on paper notebooks where closing the
            day takes an hour, or adopt bloated cloud software that slows down the counter and
            breaks when the connection drops.
          </p>
          <p>
            Sornio started with a narrower goal. Make one dependable Windows application that does
            the core work properly: ringing up a bill fast, splitting cash, UPI, card and udhaar on
            one invoice, updating stock in the exact same save, keeping historical tax snapshots
            untouched, and closing the drawer honestly every night.
          </p>
          <p>
            We are deliberately still in pre-release. Before offering a public installer, every
            piece of accounting, encryption, upgrade and hardware behaviour is being tested in the
            open and reviewed against real shop workflows.
          </p>
        </div>
      </section>

      <section className="lp-section lp-section--tinted">
        <div className="lp-wrap">
          <div className="lp-head lp-head--tight">
            <span className="lp-eyebrow">Principles</span>
            <h2 className="lp-h2">Four rules we build by.</h2>
          </div>
          <ol className="lp-principles">
            {PRINCIPLES.map((item, index) => (
              <li key={item.title} className="lp-principle">
                <span className="lp-principle__num" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="lp-section">
        <div className="lp-wrap lp-callout-row">
          <div>
            <span className="lp-mono lp-provenance__tag">PENDING FOUNDER APPROVAL</span>
            <p>
              The folded-plane symbol and constructed wordmark used across this site are
              temporary explorations while final brand artwork is under founder review.
            </p>
          </div>
          <AppLink className="lp-btn lp-btn--light" href="/downloads" onNavigate={onNavigate}>
            Request an introduction <ArrowIcon size={15} />
          </AppLink>
        </div>
      </section>
    </main>
  );
}

/* ============================================================================
   /support — Honest pre-release support & hardware guidance
   ============================================================================ */
const HARDWARE_ROWS = [
  ['Computer', 'Windows 10 (64-bit, 21H2+) or Windows 11 (64-bit), 4 GB+ RAM (8 GB recommended), 2 GB free disk space. No admin elevation required for per-user install.'],
  ['Receipt printer', 'Any Windows 10/11 printer with an installed Windows spooler driver (58 mm roll, 80 mm roll, or A4). Direct raw ESC/POS port bypass is not used.'],
  ['Barcode scanner', 'USB HID keyboard-wedge 1D/2D scanner set to Enter, Tab or CR+LF suffix.'],
  ['Cash drawer', 'RJ11 drawer triggered through a thermal printer driver, or manual key-opened / no-drawer mode.'],
  ['Backup drive', 'Standard FAT32, exFAT or NTFS removable USB flash drive assigned a Windows drive letter.'],
];

export function SupportPage({ onNavigate }) {
  return (
    <main id="content">
      <PageHero
        eyebrow="Support"
        variant="compact"
        title="When Sornio launches,"
        softTitle="support launches with it."
        lede="Sornio is still in development and no public installer has shipped yet. Dedicated support channels, phone numbers and onboarding guides will be published alongside our supervised pilot."
        meta={
          <span className="lp-status">
            <i aria-hidden="true" />
            No public support queue open yet
          </span>
        }
      />

      <section className="lp-section">
        <div className="lp-wrap lp-two-col">
          <div>
            <span className="lp-eyebrow">Planned target setup</span>
            <h2 className="lp-h2">Expected counter hardware.</h2>
            <p className="lp-lede">
              Taken directly from Sornio’s Windows physical acceptance checklist. Physical bench
              verification on real shop peripherals has not yet been signed off.
            </p>
          </div>
          <dl className="lp-kv-list">
            {HARDWARE_ROWS.map(([name, detail]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{detail}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="lp-section lp-section--tinted">
        <div className="lp-wrap lp-callout-row">
          <div>
            <span className="lp-mono lp-provenance__tag">CONTACT DETAILS PENDING</span>
            <p>
              An official support email address, phone line and operating hours are awaiting
              founder publication before launch. No placeholder address is invented as active
              support.
            </p>
          </div>
          <AppLink className="lp-text-link" href="/downloads" onNavigate={onNavigate}>
            Go to early access status <ArrowIcon size={15} />
          </AppLink>
        </div>
      </section>
    </main>
  );
}

/* ============================================================================
   /whats-new — Verified engineering timeline (merged vs open draft PRs)
   ============================================================================ */
export function WhatsNewPage() {
  const merged = ENGINEERING_MILESTONES.filter((item) => item.merged).length;
  const inReview = ENGINEERING_MILESTONES.length - merged;

  return (
    <main id="content">
      <PageHero
        eyebrow="What’s New"
        title="Steady progress,"
        softTitle="recorded without spin."
        lede="Key engineering milestones from the Sornio product repository, separated cleanly between code already merged to main and active review candidates."
      />

      <section className="lp-section">
        <div className="lp-wrap">
          {/*
            * W12.6 · A log needs a schema before it needs cards. The count line
            * says how much has actually landed versus how much is only proposed,
            * which is the distinction a changelog usually blurs.
            */}
          <div className="lp-log-head">
            <div className="lp-log-head__count">
              <span className="lp-log-head__figure">{merged}</span>
              <span className="lp-log-head__label">merged to main</span>
            </div>
            <div className="lp-log-head__count">
              <span className="lp-log-head__figure">{inReview}</span>
              <span className="lp-log-head__label">in review, not merged</span>
            </div>
            <p className="lp-log-head__note">
              Entries are listed newest first. A commit hash is shown so any claim can be checked
              against the product repository directly.
            </p>
          </div>
          <ol className="lp-timeline">
            {ENGINEERING_MILESTONES.map((item) => (
              <li
                key={item.id}
                className={`lp-timeline__item ${item.merged ? 'is-merged' : 'is-review'}`}
              >
                <div className="lp-timeline__date">
                  <span>{item.date}</span>
                  <span className={`lp-mono lp-tier-pill ${item.merged ? 'is-installed_windows_verified' : 'is-implemented'}`}>
                    {item.merged ? 'Merged to main' : 'In review'}
                  </span>
                </div>
                <div className="lp-timeline__body">
                  <span className="lp-mono lp-timeline__tag">
                    {item.tag} · {item.commit}
                  </span>
                  <h2>{item.title}</h2>
                  <p>{item.summary}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </main>
  );
}

/* ============================================================================
   /downloads (and /early-access) — Pre-release status & honest introduction form
   ============================================================================ */
export function DownloadsPage() {
  const [releases, setReleases] = useState(fallbackReleases);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/releases.json')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.platforms) setReleases(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = (event) => {
    event.preventDefault();
    setSubmitted(true);
  };

  return (
    <main id="content">
      <PageHero
        variant="compact"
        eyebrow="Early Access & Downloads"
        title="No installer is published yet."
        softTitle="Windows comes first."
        lede="Sornio builds unsigned engineering review packages in CI for internal verification, not public download. A signed Windows installer and SHA-256 checksum will appear here only after physical bench and founder sign-off."
        meta={
          <span className="lp-status">
            <i aria-hidden="true" />
            Release status: {releases.status} · 0 public downloads
          </span>
        }
      />

      <section className="lp-section">
        <div className="lp-wrap lp-two-col">
          <div>
            <span className="lp-eyebrow">Platform status</span>
            <h2 className="lp-h2">Where each platform stands.</h2>
            <ul className="lp-platform-list">
              {releases.platforms.map((platform) => {
                const isWin = platform.id === 'windows';
                return (
                  <li key={platform.id} data-platform={platform.id} className={isWin ? 'is-primary' : undefined}>
                    <div className="lp-platform-list__top">
                      <h3>{platform.name}</h3>
                      <span className={`lp-mono lp-tier-pill ${isWin ? 'is-installed_windows_verified' : 'is-planned'}`}>
                        {platform.status}
                      </span>
                    </div>
                    <p>
                      {isWin
                        ? 'Windows 10/11 (64-bit) offline NSIS setup planned first. No public download link or price has been announced.'
                        : 'Future possibility only. No release date or installer is promised.'}
                    </p>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="lp-access-card">
            <span className="lp-mono lp-provenance__tag">PREVIEW FORM · LOCAL ONLY</span>
            <h2 className="lp-access-card__title">Request an introduction</h2>
            <p className="lp-access-card__desc">
              We are speaking with a small number of independent Indian shopkeepers and accountants
              ahead of our supervised pilot.
            </p>

            {submitted ? (
              <div className="lp-form-status" role="status">
                <strong>Recorded nowhere — preview only.</strong>
                <p>
                  This development preview does not transmit, email or store what you typed. An
                  approved founder introduction address will be connected before launch.
                </p>
              </div>
            ) : (
              <form className="lp-form" onSubmit={handleSubmit}>
                <div className="lp-field-group">
                  <label htmlFor="ea-name">Your name</label>
                  <input id="ea-name" name="name" type="text" autoComplete="name" placeholder="e.g. Rajesh Sharma" required />
                </div>
                <div className="lp-field-group">
                  <label htmlFor="ea-email">Email address</label>
                  <input id="ea-email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required />
                </div>
                <div className="lp-field-group">
                  <label htmlFor="ea-shop">Type of shop (optional)</label>
                  <input id="ea-shop" name="shop" type="text" placeholder="e.g. Kirana, hardware, pharmacy" />
                </div>
                <button type="submit" className="lp-btn lp-btn--teal lp-btn--full">
                  Preview request
                  <ArrowIcon size={16} />
                </button>
                <p className="lp-form__note">
                  Nothing is sent or saved by this preview. Official contact endpoint awaiting
                  founder approval.
                </p>
              </form>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}

/* ============================================================================
   /privacy & /terms — Honest "Awaiting legal review" (zero fabricated clauses)

   W12.7 · These two routes were the last pages still rendering as a bare column
   of prose: no eyebrow line, no numbered structure, no monospace labels. That
   read as unfinished next to /reliability and /whats-new, which is the wrong
   impression for the pages that carry the site's honesty commitments.

   The layout is now the site's register: a numbered rail of monospace clauses
   with the statement itself in the serif. The clause text is unchanged — every
   sentence still says only what is true today, and the third clause of each page
   is still a list of what legal counsel must supply before launch.
   ============================================================================ */

function LegalNotice({ clauses, closing }) {
  return (
    <>
      <section className="lp-section">
        <div className="lp-wrap lp-notice">
          {clauses.map((clause, index) => (
            <article key={clause.title} className="lp-notice__clause">
              <div className="lp-notice__rail">
                <span className="lp-mono lp-notice__index">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="lp-mono lp-notice__tag">{clause.tag}</span>
              </div>
              <div className="lp-notice__body">
                <h2>{clause.title}</h2>
                {clause.body ? <p>{clause.body}</p> : null}
                {clause.items ? (
                  <ul className="lp-plain-list">
                    {clause.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="lp-section lp-section--tinted">
        <div className="lp-wrap lp-callout-row">
          <div>
            <span className="lp-mono lp-provenance__tag">{closing.tag}</span>
            <p>{closing.body}</p>
          </div>
          <AppLink className="lp-text-link" href={closing.href} onNavigate={closing.onNavigate}>
            {closing.label} <ArrowIcon size={15} />
          </AppLink>
        </div>
      </section>
    </>
  );
}

export function PrivacyPage({ onNavigate }) {
  return (
    <main id="content">
      <PageHero
        variant="compact"
        eyebrow="Legal · Pending review"
        title="Privacy Policy"
        lede="No official Privacy Policy has been published yet. Rather than printing placeholder or AI-generated legal clauses, this page states exactly what is true today."
        meta={
          <span className="lp-mono lp-tier-pill is-pending_qualification">
            Awaiting legal counsel &amp; founder approval
          </span>
        }
      />

      <LegalNotice
        clauses={[
          {
            tag: 'This website',
            title: 'What this preview website does',
            body: 'This static development preview sets no advertising cookies, loads no third-party analytics or tracking scripts, and uses self-hosted fonts bundled with the site. The early-access form on the Downloads page does not send or store any submission.',
          },
          {
            tag: 'Desktop app',
            title: 'What the desktop software does (engineering design)',
            body: 'The in-development Sornio Windows application stores shop records locally inside a SQLCipher-encrypted database on the user’s computer and works offline without sending invoices to a remote server.',
          },
          {
            tag: 'Not yet supplied',
            title: 'Required before commercial launch',
            items: [
              'Legal entity name, registered Indian business address and grievance officer details',
              'Review under the Digital Personal Data Protection Act (India) before collecting emails or support inquiries',
              'Explicit policy covering any future optional cloud backup or multi-device sync features',
            ],
          },
        ]}
        closing={{
          tag: 'NO POLICY IS IN FORCE',
          body: 'This page is a statement of current status, not a privacy policy. Nothing above should be read as a commitment we have not yet been able to have reviewed by counsel. The reviewed policy will replace this page before any email address is collected.',
          href: '/support',
          label: 'Where to raise a question',
          onNavigate,
        }}
      />
    </main>
  );
}

export function TermsPage({ onNavigate }) {
  return (
    <main id="content">
      <PageHero
        variant="compact"
        eyebrow="Legal · Pending review"
        title="Terms of Use"
        lede="Official Terms of Use and desktop software licensing terms are not yet published. They will be reviewed by qualified legal counsel and approved by the founder before public release."
        meta={
          <span className="lp-mono lp-tier-pill is-pending_qualification">
            Awaiting legal counsel &amp; founder approval
          </span>
        }
      />

      <LegalNotice
        clauses={[
          {
            tag: 'Status',
            title: 'Current website status',
            body: 'This website is a pre-release development preview of Sornio. Nothing on this site constitutes a commercial offer, pricing commitment, download release, warranty, or statutory tax-compliance certification.',
          },
          {
            tag: 'Evidence',
            title: 'Illustrative content notice',
            body: 'Sample bill figures (such as ₹1,129.80), shop names and customer accounts are illustrative. Desktop captures reflect running development software backed by synthetic test data.',
          },
          {
            tag: 'Not yet supplied',
            title: 'Required before commercial launch',
            items: [
              'Approved desktop software license agreement and support terms',
              'Statutory GST invoice liability and accounting responsibility disclosures',
              'Refund, billing and subscription terms if commercial pricing is introduced',
              'Governing law and jurisdiction approved by legal counsel',
            ],
          },
        ]}
        closing={{
          tag: 'NO TERMS ARE IN FORCE',
          body: 'No licence, warranty or service commitment exists today because no software has been released. These terms will be published here, with a revision date, only after counsel review and founder approval.',
          href: '/product',
          label: 'What Sornio actually is today',
          onNavigate,
        }}
      />
    </main>
  );
}

export function NotFoundPage({ onNavigate }) {
  return (
    <main id="content">
      <PageHero
        eyebrow="404"
        title="Page not found."
        lede="The address you opened does not match a page in this preview."
      />
      <section className="lp-section">
        <div className="lp-wrap">
          <AppLink className="lp-btn lp-btn--teal" href="/" onNavigate={onNavigate}>
            Return to Sornio home <ArrowIcon size={16} />
          </AppLink>
        </div>
      </section>
    </main>
  );
}
