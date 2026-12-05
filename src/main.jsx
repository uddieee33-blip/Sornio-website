import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

const icon = (name, size = 18) => {
  const paths = {
    arrow: <><path d="M4 12h15"/><path d="m13 5 7 7-7 7"/></>,
    chevron: <path d="m7 10 5 5 5-5"/>,
    spark: <><path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-2-5.8L4 11l6-2.2L12 3Z"/><path d="m19 14 .9 2.1L22 17l-2.1.9L19 20l-.9-2.1L16 17l2.1-.9L19 14Z"/></>,
    check: <path d="m5 12 4 4L19 6"/>,
    menu: <><path d="M4 7h16"/><path d="M4 17h16"/></>,
    close: <><path d="m6 6 12 12"/><path d="M18 6 6 18"/></>,
    wifi: <><path d="M5 9a11 11 0 0 1 14 0"/><path d="M8 12a6.5 6.5 0 0 1 8 0"/><path d="M11 15a2 2 0 0 1 2 0"/><path d="M12 19h.01"/></>,
    shield: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/></>,
    layers: <><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5"/><path d="m3 16 9 5 9-5"/></>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
};

const demoContent = {
  Billing: { title: 'A better kind of checkout.', desc: 'Move from a considered sale to a clear receipt, without losing the human moment.', metric: '₹ 8,450', label: 'TODAY’S SALES', rows: [['01','Canvas tote','₹ 1,200'],['02','Everyday bottle','₹ 2,250'],['03','Studio notebook','₹ 5,000']] },
  Inventory: { title: 'Know what’s moving.', desc: 'A more thoughtful view of stock, so the next decision comes naturally.', metric: '248', label: 'ITEMS IN VIEW', rows: [['01','Canvas tote','In stock · 18'],['02','Everyday bottle','Running low · 4'],['03','Studio notebook','In stock · 36']] },
  Insights: { title: 'See the shape of your business.', desc: 'Bring everyday activity into focus with a view that makes sense at a glance.', metric: '↑ 12.8%', label: 'WEEKLY MOMENTUM', rows: [['01','Sales','₹ 84,500'],['02','Returning customers','38%'],['03','Average order','₹ 1,420']] },
};

const industries = [
  { name: 'Retail', label: 'General retail', copy: 'One calm view of products, sales and the people who keep coming back.', icon: '◌', color: 'retail' },
  { name: 'Cycle & auto', label: 'Cycle & automotive', copy: 'Make room for parts, service and every moving piece in between.', icon: '◎', color: 'cycle' },
  { name: 'Apparel', label: 'Apparel & lifestyle', copy: 'Keep a changing collection in step with the way people shop.', icon: '⌁', color: 'apparel' },
  { name: 'Electronics', label: 'Electronics', copy: 'Bring detailed product ranges and everyday selling into one rhythm.', icon: '⌗', color: 'electronics' },
];

function App() {
  const [activeDemo, setActiveDemo] = useState('Billing');
  const [industry, setIndustry] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const demo = demoContent[activeDemo];
  const selectedIndustry = industries[industry];

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const targets = document.querySelectorAll('[data-reveal]');
    if (!('IntersectionObserver' in window)) {
      targets.forEach((target) => target.classList.add('is-visible'));
      return undefined;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -36px 0px' });
    document.documentElement.classList.add('motion-ready');
    targets.forEach((target) => observer.observe(target));
    return () => {
      observer.disconnect();
      document.documentElement.classList.remove('motion-ready');
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        document.querySelector('.menu-toggle')?.focus();
      }
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [menuOpen]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const art = document.querySelector('.hero-art');
    if (!art) return undefined;
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        art.style.setProperty('--hero-depth', `${Math.min(window.scrollY * 0.035, 24)}px`);
        frame = 0;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  function submitInterest(e) {
    e.preventDefault();
    if (email.trim()) setSubmitted(true);
  }

  return <>
    <header className="site-header">
      <a className="wordmark" href="#top" aria-label="Sornio home"><span className="brand-mark"><i/><i/><i/></span><span>sornio</span></a>
      <nav id="primary-navigation" className={menuOpen ? 'main-nav nav-open' : 'main-nav'} aria-label="Main navigation">
        <a href="#approach" onClick={() => setMenuOpen(false)}>The approach</a>
        <a href="#product" onClick={() => setMenuOpen(false)}>Product</a>
        <a href="#businesses" onClick={() => setMenuOpen(false)}>For business</a>
        <a href="#platforms" onClick={() => setMenuOpen(false)}>Platforms</a>
      </nav>
      <a className="header-cta" href="#early-access">Follow the build <span>{icon('arrow', 15)}</span></a>
      <button className="menu-toggle" aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} aria-controls="primary-navigation" onClick={() => setMenuOpen(!menuOpen)}>{icon(menuOpen ? 'close' : 'menu', 22)}</button>
    </header>

    <main id="top">
      <section className="hero section-wrap">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-dot"/>A new operating system for business</div>
          <h1>Powering<br/><em>Possibilities.</em></h1>
          <div className="hero-bottom">
            <p className="hero-description">Meet Sornio. A more considered way to bring the moving parts of business together—and make room for what’s next.</p>
            <a className="text-link" href="#product">Get to know Sornio <span>{icon('arrow', 16)}</span></a>
          </div>
        </div>
        <div className="hero-visual" role="img" aria-label="Conceptual illustration of billing, stock, people and insight connected in one business system">
          <div className="hero-art">
            <div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/><div className="art-orbit orbit-three"/>
            <div className="art-center"><div className="brand-mark large"><i/><i/><i/></div><span>One system.<br/>More possibility.</span></div>
            <div className="orbit-node node-1"><span className="node-icon">↗</span><span>Sales</span></div>
            <div className="orbit-node node-2"><span className="node-icon">▦</span><span>Stock</span></div>
            <div className="orbit-node node-3"><span className="node-icon">⌁</span><span>Buying</span></div>
            <div className="orbit-node node-4"><span className="node-icon">◷</span><span>Insight</span></div>
            <div className="art-caption"><span className="caption-line"/>A clearer picture, from every angle</div>
            <span className="art-index">01 / A CONNECTED WAY OF WORKING</span>
          </div>
          <div className="hero-note"><span className="note-dot"/>Designed for the work behind every business</div>
        </div>
        <div className="hero-scroll"><span>SCROLL TO EXPLORE</span><i/></div>
      </section>

      <section id="approach" className="approach section-wrap" data-reveal>
        <div className="section-kicker"><span>01</span><span>The Sornio approach</span></div>
        <div className="approach-content">
          <h2>Business is complex.<br/><span>It doesn’t have to feel that way.</span></h2>
          <div className="approach-aside"><p>Too many tools. Too much to keep track of. Sornio brings everyday operations into one thoughtful system—so you can spend less energy managing the details, and more on what matters.</p><a href="#product" className="round-link" aria-label="Explore the product">{icon('arrow', 19)}</a></div>
        </div>
        <div className="flow-illustration" aria-label="Conceptual illustration showing separate business tasks coming together in one system">
          <div className="flow-label label-left">THE WAY IT OFTEN FEELS</div><div className="flow-label label-right">A MORE CONNECTED WAY</div>
          <div className="fragment fragment-a">SALES <span>↗</span></div><div className="fragment fragment-b">STOCK <span>▦</span></div><div className="fragment fragment-c">BUYING <span>⌁</span></div><div className="fragment fragment-d">CUSTOMERS <span>◷</span></div>
          <div className="flow-dashes"><i/><i/><i/><i/></div>
          <div className="flow-core"><span className="brand-mark"><i/><i/><i/></span><strong>sornio</strong><small>ONE THOUGHTFUL SYSTEM</small></div>
        </div>
        <div className="approach-foot"><span>Less friction in the everyday.</span><span>More room for what’s possible. <b>↗</b></span></div>
      </section>

      <section id="product" className="product-section" data-reveal>
        <div className="product-intro section-wrap">
          <div className="section-kicker light"><span>02</span><span>A closer look</span></div>
          <div className="product-heading"><h2>Made to make<br/><em>more possible.</em></h2><p>Consider the daily details, then bring them together in a way that simply makes sense.</p></div>
        </div>
        <div className="product-stage section-wrap">
          <div className="demo-copy">
            <div className="demo-label"><span className="demo-label-dot"/>CONCEPTUAL PRODUCT DEMONSTRATION</div>
            <h3 key={demo.title}>{demo.title}</h3><p key={demo.desc}>{demo.desc}</p>
            <div className="demo-tabs" role="group" aria-label="Choose a conceptual product view">
              {Object.keys(demoContent).map(item => <button type="button" aria-pressed={activeDemo === item} className={activeDemo === item ? 'demo-tab selected' : 'demo-tab'} key={item} onClick={() => setActiveDemo(item)}>{item}<span>{icon('arrow', 14)}</span></button>)}
            </div>
            <p className="demo-disclaimer">Illustrative experience · Sample data</p>
          </div>
          <div className="app-window" role="region" aria-label={`${activeDemo} conceptual product interface` }>
            <div className="app-topbar"><div className="window-controls"><i/><i/><i/></div><span>THE SORNIO WORKSPACE <b>·</b> CONCEPT</span><div className="app-avatar">S</div></div>
            <div className="app-layout"><aside className="app-sidebar"><div className="sidebar-brand"><span className="brand-mark mini"><i/><i/><i/></span><b>sornio</b></div><div className="sidebar-caption">WORKSPACE</div>{[['◫','Overview'],['↗','Sales'],['▦','Inventory'],['⌁','Customers'],['◷','Insights']].map(([ic, label])=><div className={'side-link '+(label === activeDemo ? 'side-active' : '')} key={label}><span>{ic}</span>{label}</div>)}<div className="sidebar-bottom"><span className="online-indicator"/>Working offline-ready</div></aside>
              <div className="app-main"><div className="app-greeting"><div><span>MONDAY, 21 OCTOBER</span><h4>A good day to make progress.</h4></div><button className="app-add">+ &nbsp;New sale</button></div>
                <div className="app-cards"><div className="metric-card"><span>{demo.label}</span><strong>{demo.metric}</strong><small><b>+ 8.2%</b> from last week</small><div className="sparkline"><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/></div></div><div className="metric-card secondary-metric"><span>OPEN CUSTOMER ACCOUNTS</span><strong>12</strong><small>3 need a follow-up</small><div className="account-dots"><i/><i/><i/><i/><i/></div></div></div>
                <div className="table-head"><strong>At a glance</strong><span>View all &nbsp; ↗</span></div><div className="data-table">{demo.rows.map(([n, label, value])=><div className="data-row" key={n}><span className="row-number">{n}</span><span className="row-label">{label}</span><span className="row-value">{value}</span></div>)}</div>
                <div className="app-footnote"><span className="online-indicator"/>Your workspace, ready when you are <span>SECURE LOCAL DATA</span></div>
              </div>
            </div>
          </div>
        </div>
        <div className="product-base section-wrap"><span>One considered experience.</span><span>Everyday business, in better balance. <b>↗</b></span></div>
        <div id="platforms" className="product-meta section-wrap"><div><span className="meta-label">BEING DEVELOPED FOR</span><strong>Windows first</strong><small>Android, iOS, iPadOS and macOS are future platforms.</small></div><div><span className="meta-label">ALSO IN DEVELOPMENT</span><small>Purchasing · suppliers · customer accounts · GST-aware operations · staff access · backup &amp; recovery · multilingual access</small></div></div>
      </section>

      <section id="businesses" className="businesses section-wrap" data-reveal>
        <div className="section-kicker"><span>03</span><span>Room to be yourself</span></div>
        <div className="business-heading"><h2>Different businesses.<br/><em>One bright idea.</em></h2><p>Sornio is designed to flex around the way you work. Start with your world; make the system your own.</p></div>
        <div className="industry-explorer">
          <div className="industry-list" role="group" aria-label="Explore business types">{industries.map((item, i)=><button type="button" key={item.name} aria-pressed={industry === i} className={industry === i ? 'industry-choice chosen' : 'industry-choice'} onClick={() => setIndustry(i)}><span className="industry-number">0{i+1}</span><span>{item.name}</span><span className="industry-arrow">{icon('arrow', 17)}</span></button>)}</div>
          <div className={`industry-card ${selectedIndustry.color}`} key={selectedIndustry.name} role="region" aria-label={`${selectedIndustry.label} concept`} aria-live="polite"><div className="industry-art"><div className="industry-ring ring-a"/><div className="industry-ring ring-b"/><span className="industry-symbol">{selectedIndustry.icon}</span><span className="industry-art-word">{selectedIndustry.name.toUpperCase()}</span><span className="industry-art-note">A CONCEPTUAL SCENARIO</span></div><div className="industry-copy"><span>BUILT AROUND YOUR BUSINESS</span><h3>{selectedIndustry.label}</h3><p>{selectedIndustry.copy}</p><a href="#early-access">Find your flow <span>{icon('arrow', 15)}</span></a></div></div>
        </div>
        <div className="industry-disclaimer">Every business is different. Sornio is being developed as a flexible operating system—not a one-size-fits-all playbook.</div>
      </section>

      <section id="about" className="principles" data-reveal>
        <div className="principles-inner section-wrap"><div className="section-kicker light"><span>04</span><span>Quietly capable</span></div><div className="principle-heading"><h2>Steady by design.<br/><em>Ready for possibility.</em></h2><p>Good technology should feel dependable—not demanding. Sornio is being built around the realities of running a business, and the trust it takes to do it.</p></div>
          <div className="principle-grid"><article className="principle"><span className="principle-icon">{icon('wifi', 22)}</span><span className="principle-index">01 / KEEP GOING</span><h3>Offline-first thinking</h3><p>Designed to help keep everyday work moving, even when your connection doesn’t.</p><small>IN DEVELOPMENT</small></article><article className="principle"><span className="principle-icon">{icon('shield', 22)}</span><span className="principle-index">02 / YOUR BUSINESS, YOURS</span><h3>Data with a home</h3><p>A considered approach to local data, privacy and the confidence that comes with it.</p><small>IN DEVELOPMENT</small></article><article className="principle"><span className="principle-icon">{icon('layers', 22)}</span><span className="principle-index">03 / ROOM TO GROW</span><h3>Built to adapt</h3><p>Business has no single shape. Sornio is being developed with flexibility at its heart.</p><small>IN DEVELOPMENT</small></article></div>
        </div>
      </section>

      <section id="early-access" className="closing section-wrap" data-reveal><div className="closing-top"><span className="eyebrow"><span className="eyebrow-dot"/>The next chapter starts here</span><span className="closing-index">SORNIO / IN THE MAKING</span></div><h2>Your business.<br/><em>Your possibilities.</em></h2><div className="closing-bottom"><p>Sornio. Powering Possibilities. A more thoughtful operating system for the work, people and plans that make your business yours.</p><form onSubmit={submitInterest} className="interest-form">{submitted ? <div className="form-success" role="status"><span>{icon('check', 17)}</span>Thanks for your interest. Email capture isn’t connected in this preview.</div> : <><label className="sr-only" htmlFor="email">Your email address</label><input id="email" type="email" placeholder="Your email address" value={email} onChange={e => setEmail(e.target.value)} required/><button type="submit" aria-label="Register your interest">{icon('arrow', 19)}</button></>}<span className="form-note">Preview only · This form doesn’t send or store your email.</span></form></div><div className="closing-sigil"><span className="brand-mark large"><i/><i/><i/></span></div></section>
    </main>

    <footer className="site-footer"><a className="wordmark footer-wordmark" href="#top"><span className="brand-mark"><i/><i/><i/></span><span>sornio</span></a><span className="footer-tagline">Powering Possibilities.</span><nav className="footer-nav" aria-label="Footer navigation"><a href="#product">Product</a><a href="#businesses">Industries</a><a href="#platforms">Platform plans</a><a href="#early-access">Pre-launch updates</a></nav><a href="#top" className="back-top">BACK TO TOP ↑</a><div className="footer-bottom"><span>© 2026 Sornio. All possibilities reserved.</span><span>Conceptual product illustrations. Capabilities shown are in development.</span><span>MADE FOR WHAT’S NEXT</span></div></footer>
  </>;
}

createRoot(document.getElementById('root')).render(<App />);
