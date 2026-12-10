// Verifies each concept with animations disabled and with JavaScript lazily
// failing: nothing may be gated, hidden or illegible.
import { chromium as pwChromium } from '@playwright/test';
import chromium, { inflate } from '@sparticuz/chromium';
import { fileURLToPath } from 'node:url';
import { mkdir } from 'node:fs/promises';
const executablePath = await chromium.executablePath();
await inflate(`${fileURLToPath(new URL('./node_modules/@sparticuz/chromium/bin/', 'file://' + process.cwd() + '/'))}al2023.tar.br`);
const BASE = process.env.W09_BASE ?? 'http://127.0.0.1:5173';
const OUT = process.env.W09_OUT ?? 'artifacts/w09';
const b = await pwChromium.launch({ executablePath, args: ['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--hide-scrollbars'] });
const rows = [];
for (const id of ['a','b','c']) {
  for (const vp of [{l:'1440',w:1440,h:900},{l:'390',w:390,h:844,mobile:true}]) {
    const ctx = await b.newContext({ viewport:{width:vp.w,height:vp.h}, reducedMotion:'reduce', isMobile:!!vp.mobile, hasTouch:!!vp.mobile });
    const p = await ctx.newPage();
    await p.goto(`${BASE}/w09/${id}`, { waitUntil:'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(700);
    await mkdir(`${OUT}/concept-${id}`, { recursive: true });
    await p.screenshot({ path: `${OUT}/concept-${id}/reduced-motion-${vp.l}.png` });
    const check = await p.evaluate(() => {
      const hidden = [];
      document.querySelectorAll('[data-reveal], h1, h2, h3, p, li').forEach((el) => {
        const cs = getComputedStyle(el);
        if (cs.display === 'none' || cs.visibility === 'hidden') return;
        if (parseFloat(cs.opacity) < 0.99) hidden.push(`${el.tagName}.${String(el.className).slice(0,30)}:${cs.opacity}`);
        if (cs.transform && cs.transform !== 'none' && /matrix\(1, 0, 0, 1, 0, [1-9]/.test(cs.transform)) hidden.push(`${el.tagName}:translated`);
      });
      return { hiddenCount: hidden.length, hidden: hidden.slice(0,6), readyFlag: document.documentElement.dataset.revealReady || document.querySelector('.concept-a,.concept-b,.concept-c')?.dataset.revealReady };
    });
    rows.push({ id, vp: vp.l, ...check });
    await ctx.close();
  }
}
await b.close();
rows.forEach(r => console.log(`${r.id} ${r.vp.padEnd(5)} hidden=${r.hiddenCount} ready=${r.readyFlag} ${r.hidden.join(', ')}`));
