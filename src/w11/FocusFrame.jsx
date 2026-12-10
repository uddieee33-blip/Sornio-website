import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
const frames = [
  { name: 'Find an item', detail: 'Search the catalog from the counter.', src: '/product/captures/counter-dark.png', position: '30% 20%', origin: '30% 20%', scale: 1.36 },
  { name: 'See stock', detail: 'Review the inventory workspace.', src: '/product/captures/stock-dark.png', position: '53% 42%', origin: '53% 42%', scale: 1.26 },
  { name: 'Review the records', detail: 'Explore the finance workspace.', src: '/product/captures/finance-dark.png', position: '60% 40%', origin: '60% 40%', scale: 1.22 },
];
export default function FocusFrame({ reducedMotion }) {
  const [active, setActive] = useState(0);
  const ref = useRef(null);
  /* Once the visitor picks a work area by hand, the scroll controller stops
     choosing for them: two controllers writing one piece of state is what made
     a click appear to revert a moment later. Scrolling resumes control only
     after the section has left the viewport entirely. */
  const chosen = useRef(false);
  useEffect(() => {
    if (reducedMotion || window.matchMedia('(max-width: 768px)').matches) return undefined;
    const trigger = ScrollTrigger.create({
      trigger: ref.current,
      start: 'top 70%',
      end: 'bottom 40%',
      onUpdate: (self) => {
        if (chosen.current) return;
        setActive(Math.min(2, Math.floor(self.progress * 3)));
      },
      onLeave: () => {
        chosen.current = false;
      },
      onLeaveBack: () => {
        chosen.current = false;
      },
    });
    return () => trigger.kill();
  }, [reducedMotion]);
  const select = (index) => {
    chosen.current = true;
    setActive(index);
  };
  const frame = frames[active];
  return <section className="w11-focus w11-wrap" ref={ref} aria-labelledby="w11-focus-heading">
    <div className="w11-focus__heading"><div><p className="w11-kicker">In focus</p><h2 id="w11-focus-heading">A closer look at<br/><em>the everyday.</em></h2></div><p>Move between meaningful parts of the workspace. These are R27 preview captures with synthetic test data.</p></div>
    <div className="w11-focus__layout"><div className="w11-focus__controls" aria-label="Interface focus areas">{frames.map((f,i) => <button key={f.name} type="button" aria-pressed={active === i} onClick={() => select(i)}><span>0{i+1}</span><strong>{f.name}</strong><small>{f.detail}</small></button>)}</div>
    <div className="w11-focus__frame" aria-live="polite"><div className="w11-focus__viewport">{frames.map((item, i) => <img key={item.src} src={item.src} alt={i === active ? `Sornio ${item.name.toLowerCase()} workspace, illustrative R27 preview` : ''} aria-hidden={i !== active} loading="lazy" width="1365" height="1000" style={{ objectPosition: item.position, transformOrigin: item.origin, transform: `scale(${i === active ? item.scale : 1})`, opacity: i === active ? 1 : 0 }} />)}</div><div className="w11-focus__caption"><span>{frame.name}</span><span>R27 · Capture preview</span></div></div></div>
  </section>;
}
