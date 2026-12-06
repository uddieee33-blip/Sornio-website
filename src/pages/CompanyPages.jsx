import releaseManifest from '../data/releases.json';
import { Icon, SornioMark } from '../components/Brand';
import { MaskedHeading } from '../components/MaskedHeading';

const platformDetails = releaseManifest.platforms;

function PageIntro({ number, eyebrow, lines, description }) {
  return <header className="editorial-intro chapter-shell"><p className="page-index"><span>{number}</span> / {eyebrow}</p><MaskedHeading as="h1" lines={lines} /><p className="editorial-lede">{description}</p></header>;
}

function PageLink({ href, children }) {
  return <a className="text-link" href={href}>{children}<Icon name="arrow" size={17}/></a>;
}

export function ProductPage() {
  const verified = [
    ['Checkout & receipts', 'Billing is a central product direction; receipt and checkout details remain under development.'],
    ['Stock & suppliers', 'The product story brings inventory, replenishment and supplier operations into one connected view.'],
    ['Credit & customer context', 'Customer relationships and credit are real small-business needs the product is being shaped around. Exact workflows are not yet published.'],
    ['GST & financial records', 'GST-related workflows and financial clarity are part of the intended scope. No compliance outcome is claimed before implementation and review.'],
    ['Reports & daily close', 'Reporting and end-of-day clarity are being explored. Illustrations on this site are fictional concepts, not released screens.'],
    ['Offline-first by design', 'Offline-first is a design aim for the Windows-first product. The exact behavior, sync model and limits will be described before release.'],
  ];
  return <main id="content" className="company-page product-page">
    <PageIntro number="01" eyebrow="THE PRODUCT" lines={[<span key="a">A clearer view</span>, <em key="b">of the working day.</em>]} description="Sornio is building a Windows-first retail operating system for Indian small businesses. Billing, stock, supplier work and the numbers around them belong to one business—and should feel that way."/>
    <section className="editorial-product-scene chapter-shell" aria-label="Conceptual product illustration">
      <div className="scene-orbit-mark" aria-hidden="true"><span/><span/><span/><SornioMark size={32}/></div>
      <div><p className="micro-label">A PRODUCT IN DEVELOPMENT</p><h2>One business.<br/><em>More in view.</em></h2><p>This is a conceptual illustration, not an application capture. Real product imagery will replace concept work only after it is approved.</p></div>
      <span className="concept-stamp-page">CONCEPTUAL VISUAL<br/>NO RELEASED PRODUCT SHOWN</span>
    </section>
    <section className="editorial-section chapter-shell"><div className="section-heading-line"><p className="micro-label">CAPABILITIES IN DEVELOPMENT</p><span>01 — 06</span></div><div className="capability-editorial-list">{verified.map(([title, text], index) => <article className="capability-editorial" key={title}><span className="capability-editorial-number">0{index + 1}</span><h2>{title}</h2><p>{text}</p><span className="status-word">IN DEVELOPMENT</span></article>)}</div><p className="scope-note">All capabilities described here are product direction, not a claim of released functionality. Final workflows and availability may change as Sornio is built.</p></section>
    <section className="editorial-callout"><div className="chapter-shell"><p className="micro-label">THE PROMISE WE ARE WORKING TOWARD</p><blockquote>Thoughtful software should make the business feel more understandable—not ask the business to become more complicated.</blockquote><PageLink href="/our-story">Read the story behind the work</PageLink></div></section>
  </main>;
}

export function StoryPage() {
  const chapters = [
    ['01', 'Where it began', 'Sornio comes from a family familiar with bicycle retail in Punjab, India. That is a world of useful things, careful relationships and many small decisions that make a day work.'],
    ['02', 'What we noticed', 'Billing, stock, customer credit, payments and supplier details do not happen in separate lives. They meet at the counter, in the stockroom and in the close of a working day.'],
    ['03', 'Why build differently', 'Small businesses should not have to accept software that feels distant from their work. We are building toward a clearer, more connected operating system—with care for the practical details.'],
    ['04', 'What Sornio is becoming', 'A considered retail operating system: Windows-first, with offline-first operation as a design aim. It is still being built; the final workflows and release details are not yet announced.'],
    ['05', 'What small businesses deserve', 'Reliability is respect. Simplicity is not a lack of capability; it is the work of making capability easier to live with. Owners deserve clarity and control over their own business.'],
    ['06', 'Where we intend to go', 'We want Sornio to grow into a connected business software ecosystem over time. That is an ambition—not a description of products or functionality available today.'],

  ];
  return <main id="content" className="company-page story-page">
    <PageIntro number="02" eyebrow="OUR STORY" lines={[<span key="a">Built close</span>, <em key="b">to the work.</em>]} description="Sornio did not begin with a category to fill. It began with a respect for the businesses that keep everyday life moving—and the software they deserve."/>
    <section className="story-origin chapter-shell"><div className="story-origin-visual" aria-hidden="true"><span className="origin-wheel origin-wheel-one"/><span className="origin-wheel origin-wheel-two"/><i className="origin-spoke"/><b>PUNJAB<br/>INDIA</b></div><div className="story-origin-caption"><p className="micro-label">A PLACE IN THE STORY</p><p>Bicycle retail · family roots · a practical starting point</p></div></section>
    <section className="story-chapters chapter-shell">{chapters.map(([number, title, text]) => <article key={number} className="story-chapter"><span>{number}</span><h2>{title}</h2><p>{text}</p></article>)}</section>
    <section className="story-principle"><div className="chapter-shell"><p className="micro-label">OUR PHILOSOPHY</p><MaskedHeading as="h2" lines={[<span key="a">Small business,</span>, <em key="b">big numbers.</em>]} /><p>Set the standard.</p><span className="philosophy-footnote">A standard measured by how well the software respects the work.</span></div></section>
  </main>;
}

export function DownloadsPage() {
  return <main id="content" className="company-page downloads-page">
    <PageIntro number="03" eyebrow="OFFICIAL DOWNLOADS" lines={[<span key="a">A considered release.</span>, <em key="b">When it is ready.</em>]} description="Sornio is not available to install yet. This is the official home for future release information; no unverified installers or store listings are linked."/>
    <section className="release-status chapter-shell"><div className="release-status-symbol"><span/><SornioMark size={29}/></div><div><p className="micro-label">CURRENT DISTRIBUTION STATUS</p><h2>Nothing to download today.</h2><p>We will publish signed, verified release information here when an approved build is ready. Until then, please do not install files claiming to be Sornio.</p></div><span className="release-pill">PRE-RELEASE</span></section>
    <section className="platform-release-list chapter-shell" aria-label="Platform availability">{platformDetails.map((platform, index) => <article className="platform-release" key={platform.id}><span className="release-number">0{index + 1}</span><div className="release-platform-name"><h2>{platform.name}</h2><p>{platform.architectures.join(' · ')}</p></div><div className="release-metadata"><span>VERSION <b>{platform.version ?? 'Not published'}</b></span><span>RELEASE DATE <b>{platform.releaseDate ?? 'Not announced'}</b></span><span>PACKAGE <b>{platform.packageType}</b></span></div><div className="release-action"><span className="availability-indicator"><i/>{platform.status}</span><button type="button" disabled aria-label={`${platform.name} download unavailable`}>Unavailable</button></div></article>)}</section>
    <div className="chapter-shell release-integrity"><p><strong>Release integrity comes first.</strong> Approved releases will include platform and architecture, system requirements, file size, signing status, checksum and release notes where applicable. No links are activated in this pre-release manifest.</p><a href="/releases.json">View the public release manifest <Icon name="arrow" size={15}/></a></div>
    <section className="editorial-callout"><div className="chapter-shell"><p className="micro-label">FIRST PLANNED PLATFORM · WINDOWS</p><blockquote>Windows is where the first commercial release is planned. The timing and final requirements have not been announced.</blockquote><PageLink href="/product">Explore product direction</PageLink></div></section>
  </main>;
}

export function UpdatesPage() {
  return <main id="content" className="company-page updates-page">
    <PageIntro number="04" eyebrow="WHAT’S NEW" lines={[<span key="a">An honest record</span>, <em key="b">of what changes.</em>]} description="A small, carefully kept log—so product direction, development status and released software never blur together."/>
    <section className="updates-notice chapter-shell"><span className="release-pill">NO PRODUCT RELEASES</span><h2>We have not published a software release yet.</h2><p>As Sornio moves through development, this page will distinguish product releases from design notes and company updates. There are no fabricated version numbers or dates here.</p></section>
    <section className="updates-entry chapter-shell"><span className="update-index">CURRENT STATE / 2026</span><div><p className="micro-label">PRODUCT DIRECTION</p><h2>Building with the day in mind.</h2><p>Windows-first. Offline-first as a design aim. Grounded in the practical rhythms of independent retail. All listed workflows remain in development, and no installer is available.</p></div><span className="status-word">IN DEVELOPMENT</span></section>
    <section className="updates-footer chapter-shell"><p>For future releases, version, release date, compatibility and release notes will be published with the official download information.</p><PageLink href="/downloads">Visit the download center</PageLink></section>
  </main>;
}

export function SupportPage() {
  return <main id="content" className="company-page support-page">
    <PageIntro number="05" eyebrow="SUPPORT" lines={[<span key="a">Good help begins</span>, <em key="b">with good answers.</em>]} description="We want support to be useful, clear and available when the product is. Sornio is still in development, so a customer support channel is not open yet."/>
    <section className="support-state chapter-shell"><div className="support-index"><SornioMark size={24}/><span>HELP DESK<br/>NOT YET OPEN</span></div><div><p className="micro-label">SUPPORT STATUS</p><h2>No public support channel yet.</h2><p>Installation guides, troubleshooting and contact options will be published alongside the first release. We do not collect support requests or personal information on this preview.</p></div></section>
    <section className="support-topics chapter-shell"><h2>What help will cover</h2><ul><li>Installation and system requirements</li><li>Getting started with everyday workflows</li><li>Data handling and offline behavior</li><li>Release notes and known issues</li></ul><p>These are planned support topics, not a promise that a help center already exists.</p></section>
    <section className="editorial-callout"><div className="chapter-shell"><p className="micro-label">A SIMPLE STANDARD</p><blockquote>Support should meet the real question, in the language and context of the person asking it.</blockquote><PageLink href="/our-story">More about what we believe</PageLink></div></section>
  </main>;
}

export function getPage(pathname) {
  if (pathname === '/product') return <ProductPage/>;
  if (pathname === '/our-story') return <StoryPage/>;
  if (pathname === '/downloads') return <DownloadsPage/>;
  if (pathname === '/whats-new') return <UpdatesPage/>;
  if (pathname === '/support') return <SupportPage/>;
  return null;
}
