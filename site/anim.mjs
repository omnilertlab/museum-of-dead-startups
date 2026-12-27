import { chromium } from 'playwright';
import { serve } from './serve.mjs';
const srv=await serve(new URL('./dist',import.meta.url).pathname,'/museum-of-dead-startups',8767);
const base='http://localhost:8767/museum-of-dead-startups';const out='../shots/anim';
const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:1440,height:900}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(base+'/',{waitUntil:'commit'});
for (const t of [120,450,900,1600,3000]){await p.waitForTimeout(t-(t>120?[120,450,900,1600,3000][[120,450,900,1600,3000].indexOf(t)-1]:0));await p.screenshot({path:`${out}/hero-${t}ms.png`,clip:{x:0,y:0,width:1440,height:900}});console.log('counter@',t,await p.locator('[data-count]').innerText())}
// scroll to chart, capture during bar growth
await p.evaluate(()=>document.getElementById('cod-h').scrollIntoView());await p.waitForTimeout(250);await p.screenshot({path:`${out}/bars-250ms.png`});await p.waitForTimeout(1500);await p.screenshot({path:`${out}/bars-done.png`});
await p.evaluate(()=>document.getElementById('yr-h').scrollIntoView());await p.waitForTimeout(300);await p.screenshot({path:`${out}/years-300ms.png`});
// hover placard
await p.evaluate(()=>document.getElementById('grid').scrollIntoView());await p.waitForTimeout(900);await p.hover('#grid li:nth-child(2) .placard');await p.waitForTimeout(600);await p.screenshot({path:`${out}/placard-hover.png`});
// filters
await p.selectOption('#f-cause','fraud');console.log('fraud:',await p.locator('#count').innerText(),p.url());
await p.fill('#f-q','ft');await p.waitForTimeout(100);console.log('q=ft:',await p.locator('#count').innerText());
await p.click('#clear');await p.selectOption('#f-sort','burned');console.log('sort:',await p.locator('#count').innerText(),await p.locator('#grid li:not(.hidden) .pl-name').first().innerText());
await p.fill('#f-q','zzzz');console.log('empty visible:',await p.locator('#empty').isVisible());await p.click('#clear');
// keyboard focus
await p.focus('#grid li:nth-child(3) .placard');await p.keyboard.press('Shift+Tab');await p.keyboard.press('Tab');await p.waitForTimeout(500);await p.screenshot({path:`${out}/placard-focus.png`});
// view transition click
await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(300);
const t0=Date.now();await p.click('.ledger li:nth-child(3) a');await p.waitForTimeout(180);await p.screenshot({path:`${out}/vt-mid.png`});await p.waitForLoadState('networkidle');console.log('navigated to',p.url(),'in',Date.now()-t0,'ms');await p.waitForTimeout(1200);await p.screenshot({path:`${out}/vt-end.png`});
// skip link
await p.keyboard.press('Tab');await p.screenshot({path:`${out}/skip-link.png`,clip:{x:0,y:0,width:700,height:200}});
// reduced motion
const c2=await b.newContext({viewport:{width:390,height:844},reducedMotion:'reduce',isMobile:true,deviceScaleFactor:2});const q=await c2.newPage();await q.goto(base+'/');await q.waitForTimeout(150);console.log('reduced counter:',await q.locator('[data-count]').innerText());await q.screenshot({path:`${out}/reduced-mobile.png`});
// mobile filter disclosure
await q.evaluate(()=>document.getElementById('grid').scrollIntoView({block:'center'}));await q.evaluate(()=>document.getElementById('filters').scrollIntoView());await q.waitForTimeout(200);await q.screenshot({path:`${out}/mobile-filters-closed.png`});await q.click('#fd summary');await q.selectOption('#f-cause','fraud');await q.waitForTimeout(200);await q.screenshot({path:`${out}/mobile-filters-open.png`});console.log('mobile fraud:',await q.locator('#count').innerText());
console.log('errors',errs);await b.close();srv.close();
