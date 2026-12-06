import { useState } from 'react';
import { platforms } from '../data/content';
import { Icon, SornioMark } from './Brand';
import { MaskedHeading } from './MaskedHeading';

function DeviceWindow({ platform }) {
  return (
    <figure className={`device ${platform.className}`} data-platform-device={platform.id}>
      <div className="device-screen">
        <div className="device-ui-top"><SornioMark size={13}/><span>SORNIO / CONCEPT</span><i/></div>
        {platform.id === 'windows' || platform.id === 'macos' ? (
          <div className="device-ui-wide">
            <div className="device-ui-side"><span/><span/><span/><span/><span/></div>
            <div className="device-ui-content"><small>THE WORKING DAY · SAMPLE</small><b>A little more in view.</b><div className="device-ui-metrics"><i/><i/><i/></div><div className="device-ui-ledger"><span/><span/><span/><span/></div></div>
          </div>
        ) : (
          <div className="device-ui-tall"><small>HELLO, AGAIN</small><b>Good to see<br/>your day.</b><span className="device-ui-ring"/><div className="device-ui-lines"><i/><i/><i/></div></div>
        )}
      </div>
      {platform.id === 'windows' || platform.id === 'macos' ? <div className="device-base"/> : <div className="device-chin"/>}
      <figcaption className="device-label"><b>{platform.name}</b><span>{platform.status}</span></figcaption>
    </figure>
  );
}

export function PlatformExperience() {
  const [activeId, setActiveId] = useState('windows');
  const selected = platforms.find((item) => item.id === activeId) ?? platforms[0];
  const onPointerMove = (event) => {
    if (event.pointerType !== 'mouse') return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    event.currentTarget.style.setProperty('--ecosystem-x', `${(x * 2.2).toFixed(2)}deg`);
    event.currentTarget.style.setProperty('--ecosystem-y', `${(-y * 1.6).toFixed(2)}deg`);
  };
  const onPointerLeave = (event) => {
    event.currentTarget.style.setProperty('--ecosystem-x', '0deg');
    event.currentTarget.style.setProperty('--ecosystem-y', '0deg');
  };

  return (
    <section id="platforms" className="platform-chapter chapter-space" data-reveal>
      <div className="chapter-shell">
        <div className="chapter-index" data-chapter-index><span>09</span><span>A connected future</span><span className="chapter-rule" /></div>
        <div className="platform-heading">
          <div><p className="micro-label">ONE IDEA · MORE THAN ONE SCREEN</p><MaskedHeading as="h2" lines={[<span key="a">Start with Windows.</span>, <em key="b">Leave room for more.</em>]} /></div>
          <p className="section-lead">Windows is the first planned commercial platform. Android, iPhone, iPad and macOS are future possibilities—not available apps.</p>
        </div>

        <div className="device-exhibit" data-parallax="0.06" onPointerMove={onPointerMove} onPointerLeave={onPointerLeave}>
          <div className="device-orbit orbit-a"/><div className="device-orbit orbit-b"/><div className="device-light"/>
          {platforms.map((platform) => <DeviceWindow platform={platform} key={platform.id}/>)}
          <span className="device-exhibit-caption">CONCEPTUAL DEVICE STUDIES · NO APPLICATIONS ARE AVAILABLE</span>
        </div>
        <div className="platform-selection" role="group" aria-label="Planned platform timeline">
          {platforms.map((platform, index) => (
            <button type="button" key={platform.id} className={activeId === platform.id ? 'platform-choice active' : 'platform-choice'} aria-pressed={activeId === platform.id} onClick={() => setActiveId(platform.id)}>
              <span className="platform-number">0{index + 1}</span><span className="platform-choice-name">{platform.name}</span><span className="platform-choice-status">{index === 0 ? 'FIRST PLANNED' : 'FUTURE'}</span>
            </button>
          ))}
        </div>
        <div className="platform-selected" aria-live="polite"><span className="selected-status"><i/>{selected.status}</span><p>{selected.id === 'windows' ? 'The first planned home for Sornio.' : `${selected.name} is a future platform possibility; availability and timing are not yet confirmed.`}</p></div>

        <div className="download-state" id="downloads">
          <div><span className="micro-label">DOWNLOADS</span><h3>Not just yet.</h3><p>The Windows experience is being developed. There is no installer available for download today.</p></div>
          <span className="download-badge"><Icon name="crosshair" size={17}/> PRE-RELEASE · NO DOWNLOAD</span>
        </div>
      </div>
    </section>
  );
}
