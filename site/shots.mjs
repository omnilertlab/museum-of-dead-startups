import { chromium } from 'playwright';
import { serve } from './serve.mjs';
const srv=await serve(new URL('./dist',import.meta.url).pathname,'/museum-of-dead-startups',8765);
const base='http://localhost:8765/museum-of-dead-startups';
const pages=process.argv.slice(2).length?process.argv.slice(2):['/','/exhibit/quibi/','/exhibit/friendster/','/wall/','/causes/','/causes/fraud/','/about/','/?sort=burned','/404'];
const out=process.env.OUT||'../shots';
const vps=(process.env.VP||'desktop,mobile').split(',');
const b=await chromium.launch();
for (const [name,vp,mobile] of [['desktop',{width:1440,height:900},false],['mobile',{width:390,height:844},true]].filter(v=>vps.includes(v[0]))){
  const ctx=await b.newContext({viewport:vp,deviceScaleFactor:mobile?2:1,isMobile:mobile,hasTouch:mobile});
  const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
  for (const u of pages){ errs.length=0; await p.goto(base+u,{waitUntil:'networkidle'}); const slug=(u.replace(/[^a-z0-9]+/gi,'-').replace(/^-|-$/g,'')||'home');
    await p.waitForTimeout(2600);
    await p.screenshot({path:`${out}/${name}-${slug}.png`,fullPage:false});
    // scroll through to trigger reveals, then full page
    await p.evaluate(async()=>{for(let y=0;y<document.body.scrollHeight;y+=400){scrollTo(0,y);await new Promise(r=>setTimeout(r,40))}scrollTo(0,0)});
    await p.waitForTimeout(1200);
    await p.screenshot({path:`${out}/${name}-${slug}-full.png`,fullPage:true});
    const ov=await p.evaluate(()=>{const w=innerWidth;const bad=[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return r.right>w+1&&getComputedStyle(e).position!=='fixed'}).slice(0,5).map(e=>e.tagName+'.'+e.className);return {sw:document.documentElement.scrollWidth>w,bad}});
    console.log(name,u,'overflow:',JSON.stringify(ov), errs.length?errs:''); }
  await ctx.close(); }
await b.close(); srv.close();
