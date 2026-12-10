import { chromium as pw } from '@playwright/test';
import chromium,{inflate} from '@sparticuz/chromium';
import {writeFile} from 'node:fs/promises';
await inflate('node_modules/@sparticuz/chromium/bin/al2023.tar.br');
const browser=await pw.launch({executablePath:await chromium.executablePath(),args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'],env:{...process.env,LD_LIBRARY_PATH:'/tmp/al2023/lib'}});
const runs=[];
for(const profile of [{name:'desktop',width:1440,height:900,cpu:1},{name:'mobile-emulation',width:390,height:844,cpu:4}]) for(let i=0;i<3;i++){
 const ctx=await browser.newContext({viewport:{width:profile.width,height:profile.height},deviceScaleFactor:1,isMobile:profile.name==='mobile-emulation',hasTouch:profile.name==='mobile-emulation'});
 const page=await ctx.newPage(); const cdp=await ctx.newCDPSession(page);await cdp.send('Emulation.setCPUThrottlingRate',{rate:profile.cpu});
 if(profile.cpu>1)await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:1.6*1024*1024/8,uploadThroughput:750*1024/8});
 await page.addInitScript(()=>{window.__q={lcp:null,cls:0,events:[]};new PerformanceObserver(l=>l.getEntries().forEach(e=>window.__q.lcp=e.startTime)).observe({type:'largest-contentful-paint',buffered:true});new PerformanceObserver(l=>l.getEntries().forEach(e=>{if(!e.hadRecentInput)window.__q.cls+=e.value})).observe({type:'layout-shift',buffered:true});try{new PerformanceObserver(l=>l.getEntries().forEach(e=>window.__q.events.push({name:e.name,duration:e.duration}))).observe({type:'event',durationThreshold:16,buffered:true})}catch{}});
 const response=await page.goto('http://127.0.0.1:4181/',{waitUntil:'networkidle'});await page.waitForTimeout(1000);
 const before=await page.evaluate(()=>({...window.__q}));await page.locator('.w11-arc').scrollIntoViewIfNeeded();await page.getByRole('button',{name:'Next business category'}).click();await page.waitForTimeout(300);const after=await page.evaluate(()=>window.__q);
 runs.push({profile:profile.name,iteration:i+1,status:response.status(),lcpMs:before.lcp,clsInitial:before.cls,eventSamples:after.events});await ctx.close();
}
await writeFile('artifacts/w11-qualification/performance.json',JSON.stringify({conditions:'Local Vite production preview; headless Chromium '+browser.version()+', software WebGL, DPR 1, 3 fresh contexts per profile. Desktop unthrottled; mobile emulation CPU 4x, 150ms RTT, 1.6Mbps down/750kbps up (CDP). LCP and CLS initial load; event timing from one scripted carousel click, not INP or field data.',runs},null,2));console.log(JSON.stringify(runs));await browser.close();
