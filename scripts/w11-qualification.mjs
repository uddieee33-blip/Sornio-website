import { chromium as playwright } from '@playwright/test';
import chromium, { inflate } from '@sparticuz/chromium';
import { writeFile, mkdir } from 'node:fs/promises';
await inflate('node_modules/@sparticuz/chromium/bin/al2023.tar.br');
const browser = await playwright.launch({executablePath:await chromium.executablePath(),args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'],env:{...process.env,LD_LIBRARY_PATH:'/tmp/al2023/lib'}});
const dir='artifacts/w11-qualification'; await mkdir(dir,{recursive:true});
for (const width of [1440,768,390]) {
 const page=await browser.newPage({viewport:{width,height:900},deviceScaleFactor:1}); const errors=[]; page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:4181/',{waitUntil:'networkidle'});
 const points=[['arrival','.w11-hero'],['editorial','.w11-editorial'],['model','.w11-connected'],['zoom','.w11-product-intro'],['focus','.w11-focus'],['workflow','.lp-flow'],['industry','.w11-industry'],['stack','.w11-workflows'],['closing','.w11-finale']];
 for (const [name,selector] of points) {const loc=page.locator(selector);await loc.scrollIntoViewIfNeeded();await page.waitForTimeout(600);await page.screenshot({path:`${dir}/${name}-${width}.png`});}
 if(width===1440){for(let i=0;i<6;i++){const step=page.locator('.lp-flow__step').nth(i);await step.scrollIntoViewIfNeeded();await page.waitForTimeout(700);await page.screenshot({path:`${dir}/flow-scroll-${i+1}.png`});} for(const [name,selector] of [['parallax','.w11-hero'],['line-reveal','.w11-editorial'],['sideways','.w11-industry'],['stack-transition','.w11-stack']]){const loc=page.locator(selector);const rect=await loc.boundingBox();await page.evaluate(y=>window.scrollTo(0,y),Math.max(0,rect.y+await page.evaluate(()=>scrollY)-450));await page.waitForTimeout(500);await page.screenshot({path:`${dir}/${name}-transition.png`});}}
 await writeFile(`${dir}/errors-${width}.json`,JSON.stringify(errors)); await page.close();
}
await browser.close();
