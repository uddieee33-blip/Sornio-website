import { chromium as pwChromium } from '@playwright/test';
import chromium, { inflate } from '@sparticuz/chromium';
import AxeBuilder from '@axe-core/playwright';
import { fileURLToPath } from 'node:url';
import { mkdir, writeFile } from 'node:fs/promises';
const executablePath = await chromium.executablePath();
await inflate(`${fileURLToPath(new URL('./node_modules/@sparticuz/chromium/bin/', 'file://' + process.cwd() + '/'))}al2023.tar.br`);
const BASE = process.env.W09_BASE ?? 'http://127.0.0.1:5173';
const OUT = 'artifacts/w09/accessibility';
await mkdir(OUT, { recursive: true });
const b = await pwChromium.launch({ executablePath, args: ['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'] });
const all = {};
for (const id of ['a','b','c']) {
  for (const vp of [{l:'1440',w:1440,h:900},{l:'390',w:390,h:844,mobile:true}]) {
    const ctx = await b.newContext({ viewport:{width:vp.w,height:vp.h}, isMobile:!!vp.mobile, hasTouch:!!vp.mobile });
    const p = await ctx.newPage();
    await p.goto(`${BASE}/w09/${id}`, { waitUntil:'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(500);
    const res = await new AxeBuilder({ page: p })
      .withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice'])
      .analyze();
    all[`${id}-${vp.l}`] = res.violations.map(v => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, help: v.help, targets: v.nodes.slice(0,3).map(n => n.target.join(' ')) }));
    console.log(`${id} ${vp.l}: ${res.violations.length} violations`);
    res.violations.forEach(v => console.log(`   [${v.impact}] ${v.id} x${v.nodes.length} — ${v.nodes[0]?.target.join(' ')}`));
    await ctx.close();
  }
}
await writeFile(`${OUT}/axe-w09.json`, JSON.stringify(all, null, 2));
await b.close();
