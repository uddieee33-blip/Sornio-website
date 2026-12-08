/*
 * W12.4 — one motion owner for the `/w12/a` act.
 *
 * Everything scroll-linked on this route (scene camera progress, passage
 * transitions, the horizontal lane, reveals) is registered inside a single
 * gsap.context with one matchMedia tree. No component sets styles on another
 * component's element, and nothing writes an inline transform that another
 * controller also animates.
 *
 * The scene is told what to draw through one normalized 0..1 value. It is kept
 * in a module variable so a scene that mounts late (Three.js is a lazy chunk)
 * receives the current value as soon as it is ready, even if the visitor has
 * already scrolled.
 */
const PINNED_QUERY = '(min-width: 861px)';

let progress = 0;

const clamp01 = (v) => Math.min(1, Math.max(0, v));
/** Eased ramp between two thresholds. */
const between = (p, from, to) => {
  if (to === from) return p >= to ? 1 : 0;
  const t = clamp01((p - from) / (to - from));
  return t * t * (3 - 2 * t);
};

function broadcast(value) {
  progress = clamp01(value);
  document.querySelectorAll('.sp-sculpture').forEach((el) => el.__setSculptureProgress?.(progress));
  document.querySelector('.sp')?.style.setProperty('--act', progress.toFixed(4));
}

export async function initActMotion(root, { reducedMotion = false } = {}) {
  if (!root || typeof window === 'undefined') return () => {};
  if (reducedMotion) {
    // Static, complete experience: the poster is shot 0, so the value stays at
    // the crown and the scene is never downloaded at all.
    broadcast(0);
    return () => {};
  }

  const [{ gsap }, { ScrollTrigger }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')]);
  gsap.registerPlugin(ScrollTrigger);
  /*
   * No Lenis on this route, deliberately. The narrative is a scrubbed act in
   * which the camera, the passages and the typography must agree on one value;
   * a scroll smoother adds a second source of truth (its own eased position)
   * and the three drift apart during fast input. Native scroll + scrub gives
   * an exact, reversible 1:1 mapping, keeps touch behaviour native, and leaves
   * the scrollbar honest. `/w10` routes keep the shared Lenis module.
   */
  document.documentElement.dataset.scrollMode = 'native';

  const onSceneReady = () => broadcast(progress);
  window.addEventListener('sornio:sculpture-ready', onSceneReady);

  // The header only gains a surface once the artwork passes behind it, and
  // keeps it for the rest of the page: from Discovery onward the page content
  // is bright enough (product captures, cream panels) that white nav links
  // over it would be unreadable without a ground.
  const header = root.querySelector('.sp-header');
  const onScroll = () => header?.classList.toggle('is-scrolled', window.scrollY > window.innerHeight * 0.6);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  const mm = gsap.matchMedia();
  const ctx = gsap.context(() => {
    const act = root.querySelector('.sp-act');
    const frame = root.querySelector('[data-stage]');
    const passages = Array.from(root.querySelectorAll('[data-passage]'));
    const lane = root.querySelector('[data-lane]');
    const laneSection = root.querySelector('.sp-possibility');
    const head = root.querySelector('.sp-possibility__head');

    /* ---------------------------------------------------------------
       Desktop / tablet landscape: a sticky stage with three passages.
       Progress is a pure function of the scroll position, so reversing,
       scrubbing fast or reloading mid-page all land on the same frame.
       --------------------------------------------------------------- */
    mm.add(PINNED_QUERY, () => {
      const setFrameX = gsap.quickSetter(frame, 'xPercent');
      const setFrameScale = gsap.quickSetter(frame, 'scale');

      const applyPassages = (p) => {
        const windows = [
          // arrival: on screen from the start, gone before the turn begins
          { el: passages[0], inA: -1, inB: 0, outA: 0.1, outB: 0.2, rise: 1 },
          // awakening: rises through the turn
          { el: passages[1], inA: 0.26, inB: 0.37, outA: 0.5, outB: 0.6, rise: 1 },
          // exploration: holds while the camera closes in
          { el: passages[2], inA: 0.66, inB: 0.77, outA: 2, outB: 3, rise: 0 },
        ];
        for (const w of windows) {
          if (!w.el) continue;
          const visible = between(p, w.inA, w.inB) * (1 - between(p, w.outA, w.outB));
          const lift = (1 - between(p, w.inA, w.inB)) * 26 - (between(p, w.outA, w.outB) * 22);
          w.el.style.opacity = visible.toFixed(3);
          w.el.style.transform = `translate3d(0, ${lift.toFixed(2)}px, 0)`;
          // `inert` keeps faded passages out of the tab order and the
          // accessibility tree without unmounting (their transition survives).
          const hidden = visible < 0.35;
          if (w.el.inert !== hidden) w.el.inert = hidden;
        }
        // The object gives the text room, then returns to the centre of the
        // frame for the close-up. Two directed perspective changes, no more.
        const shift = between(p, 0.56, 0.76) * (1 - between(p, 0.94, 1));
        setFrameX(shift * 16);
        setFrameScale(1 + between(p, 0.6, 0.8) * 0.06);

        // Masked line reveal, tied to the same clock as the camera: each line
        // is lifted out of its window as the camera turns, and drops back if the
        // visitor scrolls up.
        root.querySelectorAll('.sp-passage--awakening .sp-mask > span').forEach((line, i) => {
          const t = between(p, 0.24 + i * 0.035, 0.36 + i * 0.035);
          line.style.transform = `translate3d(0, ${((1 - t) * 108).toFixed(2)}%, 0)`;
        });

        // The inscribed word rises out of the baseline while the object turns
        // behind it, then holds whole. One clip, no scale, no blur.
        const fieldWord = root.querySelector('.sp-field__word');
        if (fieldWord) {
          const t = between(p, 0.27, 0.46);
          fieldWord.style.clipPath = `inset(${(1 - t) * 104}% -4% -6% -4%)`;
          fieldWord.style.transform = `translate3d(0, ${((1 - t) * 8).toFixed(2)}px, 0)`;
        }

        // Seven fragments share one clock and a short stagger: the day lands
        // in order, then the note beneath it.
        root.querySelectorAll('.sp-fragment').forEach((frag, i) => {
          const t = between(p, 0.3 + i * 0.012, 0.4 + i * 0.012);
          frag.style.opacity = (0.25 + t * 0.75).toFixed(3);
          frag.style.transform = `translate3d(0, ${((1 - t) * 10).toFixed(2)}px, 0)`;
        });
        const fieldNote = root.querySelector('.sp-field__note');
        if (fieldNote) {
          const t = between(p, 0.36, 0.5);
          fieldNote.style.opacity = (0.2 + t * 0.8).toFixed(3);
          fieldNote.style.transform = `translate3d(0, ${((1 - t) * 14).toFixed(2)}px, 0)`;
        }

        // The inscription tracks the scene too: a shallow parallax so the words
        // sit in the same space as the object instead of over a still image.
        const title = root.querySelector('.sp-title');
        if (title) {
          const t = between(p, 0, 0.3);
          title.style.transform = `translate3d(0, ${(t * -18).toFixed(2)}px, 0)`;
          title.style.letterSpacing = `${(-0.028 - t * 0.012).toFixed(4)}em`;
        }
      };

      ScrollTrigger.create({
        trigger: act,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => {
          broadcast(self.progress);
          applyPassages(self.progress);
        },
        onRefresh: (self) => {
          broadcast(self.progress);
          applyPassages(self.progress);
        },
      });

      // Possibility: a sticky composition outside the act, with one scrub
      // driving the rail, the plan's rotation and the drawn mark's outline.
      if (lane && laneSection) {
        const plan = root.querySelector('[data-plan] svg');
        const arcs = gsap.utils.toArray('.sp-plan__arc', root);
        const radials = root.querySelector('.sp-plan__radials');
        const setPlan = gsap.quickSetter(plan, 'rotate', 'deg');
        const setRadials = gsap.quickSetter(radials, 'rotate', 'deg');
        const setArc = gsap.quickSetter(arcs, 'strokeDashoffset');

        const statements = gsap.utils.toArray('.sp-lane__item', root);
        // Each statement holds for most of its slot and hands over in a short
        // window, so two lines are never read at once.
        const paintStatements = (p) => {
          const n = statements.length;
          const f = p * (n - 1);
          statements.forEach((el, i) => {
            const d = f - i;
            const fade = Math.min(1, Math.max(0, (Math.abs(d) - 0.14) / 0.26));
            const visible = 1 - fade;
            el.style.opacity = visible.toFixed(3);
            el.style.transform = `translate3d(0, ${(Math.max(-1, Math.min(1, d)) * -16).toFixed(2)}px, 0)`;
            const hidden = visible < 0.15;
            if (el.inert !== hidden) el.inert = hidden;
          });
        };

        const paint = (p) => {
          paintStatements(p);
          // The head leaves with the section rather than sliding under the
          // header bar as the sticky frame releases.
          if (head) head.style.opacity = (1 - Math.min(1, Math.max(0, (p - 0.86) / 0.14))).toFixed(3);
          // The plan turns by a fraction of the same scrub as the statements,
          // so the two read as one gesture; the ring arcs uncover as it goes.
          setPlan(p * 14);
          setRadials(-p * 8);
          setArc(1 - p);
        };

        ScrollTrigger.create({
          trigger: laneSection,
          start: 'top top',
          end: 'bottom bottom',
          onUpdate: (self) => paint(self.progress),
          onRefresh: (self) => paint(self.progress),
        });

        // The mark draws itself as the section arrives, then holds.
        const planes = gsap.utils.toArray('.sp-drawn path', root);
        gsap.set(planes, { fillOpacity: 0, strokeDasharray: '1 1', strokeDashoffset: 1 });
        gsap
          .timeline({
            scrollTrigger: { trigger: laneSection, start: 'top 78%', end: 'top 26%', scrub: 0.6 },
          })
          .to(planes, { strokeDashoffset: 0, stagger: 0.14, duration: 1, ease: 'none' })
          .to(planes, { fillOpacity: 1, duration: 0.6, ease: 'none' }, '-=0.3');
      }

      ScrollTrigger.refresh();
      return () => {
        passages.forEach((el) => {
          el.style.removeProperty('opacity');
          el.style.removeProperty('transform');
          el.inert = false;
        });
        root.querySelectorAll('.sp-mask > span').forEach((el) => el.style.removeProperty('transform'));
        root.querySelectorAll('.sp-field__word').forEach((el) => {
          el.style.removeProperty('clip-path');
          el.style.removeProperty('transform');
        });
        root.querySelectorAll('.sp-fragment, .sp-field__note').forEach((el) => {
          el.style.removeProperty('opacity');
          el.style.removeProperty('transform');
        });
        const title = root.querySelector('.sp-title');
        if (title) {
          title.style.removeProperty('transform');
          title.style.removeProperty('letter-spacing');
        }
        gsap.set(frame, { clearProps: 'all' });
        if (head) head.style.removeProperty('opacity');
        root.querySelectorAll('.sp-lane__item').forEach((el) => {
          el.style.removeProperty('opacity');
          el.style.removeProperty('transform');
          el.inert = false;
        });
      };
    });

    /* ---------------------------------------------------------------
       Narrow screens: the act becomes a calm vertical edit. Same copy,
       same artwork, no sticky trap; only once-only reveals.
       --------------------------------------------------------------- */
    mm.add(`(max-width: 860px)`, () => {
      // The arrival is never faded: its inscription is the opening frame and
      // the LCP element. Only what comes after it is revealed as it arrives.
      const targets = gsap.utils.toArray(
        '.sp-passage--awakening, .sp-passage--exploration, .sp-lane__item, .sp-discovery [data-reveal], .sp-field__word, .sp-field__note, .sp-fragment',
        root,
      );
      targets.forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 22 },
          {
            opacity: 1,
            y: 0,
            duration: 0.9,
            ease: 'power2.out',
            scrollTrigger: { trigger: el, start: 'top 88%', once: true },
          },
        );
      });
      // The inscribed word is whole on phones: the clip reveal is a desktop
      // gesture that depends on the camera turn around it.
      root.querySelectorAll('.sp-field__word').forEach((el) => el.style.removeProperty('clip-path'));

      // On phones the sculpture answers the scroll of its own passage only.
      ScrollTrigger.create({
        trigger: act,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => broadcast(self.progress),
      });
      ScrollTrigger.refresh();
      return () => {
        targets.forEach((el) => gsap.set(el, { clearProps: 'all' }));
      };
    });

    // Reveals below the act (company note) at every width. The evidence
    // plates are deliberately not gated: they are the page's proof, and proof
    // should not wait for a scroll handler.
    gsap.utils.toArray('.sp-discovery [data-reveal]').forEach((el) => {
      gsap.fromTo(
        el,
        { opacity: 0, y: 28 },
        {
          opacity: 1,
          y: 0,
          duration: 1,
          ease: 'power2.out',
          scrollTrigger: { trigger: el, start: 'top 86%', once: true },
        },
      );
    });
  }, root);

  // Fonts and the capture image change layout; refresh once they have settled.
  document.fonts?.ready.then(() => ScrollTrigger.refresh()).catch(() => {});
  const onResize = () => ScrollTrigger.refresh();
  window.addEventListener('sornio:layout', onResize);

  return () => {
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('sornio:sculpture-ready', onSceneReady);
    window.removeEventListener('sornio:layout', onResize);
    ctx.revert();
    mm.revert();
    clearTimeout(onResize.timer);
  };
}
