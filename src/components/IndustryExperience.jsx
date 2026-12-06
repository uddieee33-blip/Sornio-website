import { useState } from 'react';
import { industries } from '../data/content';
import { Icon } from './Brand';
import { MaskedHeading } from './MaskedHeading';

function ShopDetails({ id, accent }) {
  if (id === 'cycle') return <g className="scene-objects"><circle cx="218" cy="415" r="69"/><circle cx="407" cy="415" r="69"/><path d="m218 415 69-108 70 108H218l60-108 47 0m-47 0h61m-7-18 24 0m-145 18h-35m67-21 19 0"/><path d="M326 267c0-19 13-32 31-32m-168 15 28-12 17 30"/><rect x="490" y="280" width="94" height="153" rx="2"/><path d="M502 300h67m-67 21h67m-67 21h67m-67 21h67m-67 21h67m-67 21h67"/></g>;
  if (id === 'apparel') return <g className="scene-objects"><path d="M153 238h420m-385 0v207m350-207v207"/><path d="m224 261 13-11 14 11-9 16-6-4-6 4-10-16Zm78-4 14 0 10 19-12-3-7 9-8-9-11 3 14-19Zm79 6 11-11 17 11-8 17-8-5-8 5-8-17Zm79-6 14 0 10 19-12-3-7 9-8-9-11 3 14-19Z"/><path d="M219 283v101h58V283m18 0v101h62V283m18 0v101h60V283m18 0v101h61V283" fill={accent} fillOpacity=".1"/><path d="M175 404h310"/></g>;
  if (id === 'electronics') return <g className="scene-objects"><rect x="215" y="246" width="232" height="157" rx="5"/><path d="M243 276h174m-174 16h120m-120 16h149m-149 16h94"/><path d="M285 403v34m91-34v34m-126 0h160"/><rect x="470" y="289" width="88" height="145" rx="3"/><circle cx="514" cy="418" r="4"/><path d="M480 310h68m-68 12h68"/></g>;
  if (id === 'hardware') return <g className="scene-objects"><path d="M193 235v214m325-214v214m-325-159h325m-325 74h325"/><rect x="212" y="268" width="66" height="48"/><rect x="296" y="268" width="80" height="48"/><rect x="394" y="268" width="104" height="48"/><rect x="212" y="352" width="97" height="45"/><rect x="328" y="352" width="74" height="45"/><rect x="422" y="352" width="76" height="45"/><path d="M229 282h31m-31 11h31m49-7h46m-46 12h46m65-13h70m-70 13h70m-281 66h62m-62 12h62m45-10h43m-43 12h43m35-12h43m-43 12h43"/></g>;
  if (id === 'grocery') return <g className="scene-objects"><path d="M170 299h343v143H170z"/><path d="M170 350h343m-343 44h343m-281-95v143m126-143v143m95-143v143"/><circle cx="205" cy="325" r="17" fill={accent}/><circle cx="240" cy="326" r="16" fill="#b9a369"/><circle cx="279" cy="325" r="18" fill="#a86e51"/><path d="m200 305 5-12m29 17 9-13m35 14 4-13"/><path d="M317 326c-8-21 16-32 29-13 13-19 37-8 29 13-7 17-29 29-29 29s-22-12-29-29Z" fill="#7d8a70"/><circle cx="430" cy="324" r="19" fill="#d8c698"/><circle cx="471" cy="326" r="17" fill="#a66a51"/><path d="m431 305-1-11m40 14 8-12"/></g>;
  if (id === 'hospitality') return <g className="scene-objects"><path d="M208 353h253m-220 0v86m186-86v86m-210-86 23-41h209l22 41"/><path d="M263 312h143m-72-94v35m-52 0h104m-86 0v31m68-31v31"/><path d="M475 284h83m-71 0v154m60-154v154m-60-99h60m-60 50h60"/><path d="M241 326c0-14 13-20 22-8v29h-22v-21Zm166-8c9-12 22-6 22 8v21h-22v-29Z" fill={accent} fillOpacity=".15"/></g>;
  return <g className="scene-objects"><path d="M165 245h374v201H165z"/><path d="M165 294h374m-374 55h374m-374 51h374m-313-155v201m121-201v201m116-201v201"/><rect x="189" y="261" width="30" height="25" rx="4"/><rect x="235" y="258" width="23" height="30" rx="4"/><rect x="292" y="260" width="37" height="27" rx="4"/><rect x="360" y="258" width="28" height="30" rx="4"/><rect x="423" y="261" width="41" height="25" rx="4"/><rect x="478" y="259" width="37" height="29" rx="4"/></g>;
}

function ShopkeeperIllustration({ industry }) {
  const accent = industry.id === 'grocery' ? '#c37a51' : industry.id === 'apparel' ? '#a9827e' : industry.id === 'cycle' ? '#718a80' : '#d46b4c';
  return (
    <svg className="shop-art" viewBox="0 0 740 540" role="img" aria-label={`Original conceptual vector scene for ${industry.label}`}>
      <defs><pattern id="scene-grid" width="42" height="42" patternUnits="userSpaceOnUse"><path d="M42 0H0V42" fill="none" stroke="#343833" strokeOpacity=".08" strokeWidth="1"/></pattern></defs>
      <rect width="740" height="540" fill="#e8e5dc"/><rect width="740" height="540" fill="url(#scene-grid)"/>
      <circle cx="560" cy="110" r="175" fill="#f2eee5"/><circle cx="560" cy="110" r="141" fill="none" stroke="#d9d5cb"/>
      <path d="M72 454h596" stroke="#333732" strokeOpacity=".5"/>
      <path d="M110 178h520v276H110z" fill="#f1efe8" fillOpacity=".7" stroke="#343833" strokeOpacity=".7"/>
      <ShopDetails id={industry.id} accent={accent}/>
      <g className="scene-person" stroke="#343833" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="581" cy="240" r="27" fill="#bd8e72" strokeWidth="1.6"/>
        <path d="M557 232c3-23 44-33 51 0m-45 18c9 11 26 12 37 0" fill="#3b403b" strokeWidth="2"/>
        <path d="m552 272 56 2 20 118-100 0 24-120Z" fill="#899184" strokeWidth="2"/>
        <path d="m556 283-43 73m83-72 37 70m-104 36-2 61m78-60 12 60" fill="none" strokeWidth="11"/>
        <path d="m512 357-14 12m137-14 13 14m-73-88 14 37-16 9" fill="none" strokeWidth="4"/>
        <path d="M524 456h-22m126 0h22" strokeWidth="6"/>
      </g>
      <g className="scene-accent" fill={accent} fillOpacity=".9">
        <circle cx="115" cy="124" r="5"/><circle cx="129" cy="124" r="2"/><path d="M128 118h51" stroke={accent} strokeWidth="1"/>
      </g>
      <text x="72" y="494" className="scene-caption">A CONCEPTUAL BUSINESS SCENE · NO REAL CUSTOMER DEPICTED</text>
      <text x="570" y="504" className="scene-number">S / {industry.marker}</text>
    </svg>
  );
}

export function IndustryExperience() {
  const [activeId, setActiveId] = useState('retail');
  const active = industries.find((item) => item.id === activeId) ?? industries[0];

  return (
    <section id="industries" className="industry-chapter chapter-space" data-reveal>
      <div className="chapter-shell">
        <div className="chapter-index" data-chapter-index><span>04</span><span>Built for ambition</span><span className="chapter-rule" /></div>
        <div className="industry-intro">
          <MaskedHeading as="h2" lines={[<span key="a">Every business</span>, <em key="b">begins with a possibility.</em>]} />
          <p className="section-lead">The details change from one business to the next. The ambition behind them has a lot in common.</p>
        </div>
        <div className="industry-exhibit">
          <div className="industry-picker" role="group" aria-label="Choose a business scene">
            <span className="micro-label">A FEW DIFFERENT WORLDS</span>
            {industries.map((item) => (
              <button type="button" key={item.id} className={item.id === activeId ? 'industry-pick selected' : 'industry-pick'} aria-pressed={item.id === activeId} onClick={() => setActiveId(item.id)}>
                <span className="industry-pick-number">{item.marker}</span><span>{item.short}</span><span className="pick-arrow"><Icon name="arrow" size={15}/></span>
              </button>
            ))}
          </div>
          <div className="scene-panel" data-parallax="0.06" key={active.id} aria-live="polite">
            <ShopkeeperIllustration industry={active}/>
            <div className="scene-caption-row"><span>{active.label}</span><p>{active.scene}</p><span className="concept-label">ORIGINAL VECTOR CONCEPT</span></div>
          </div>
        </div>
        <p className="industry-footnote">Different working days. Different rhythms. Sornio is being developed to make room for the shape of each one.</p>
      </div>
    </section>
  );
}
