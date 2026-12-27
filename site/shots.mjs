import { chromium } from 'playwright';
import { serve } from './serve.mjs';
const srv=await serve(new URL('./dist',import.meta.url).pathname,'/museum-of-dead-startups',8765);
const base='http://localhost:8765/museum-of-dead-startups';
const pages=process.argv.slice(2).length?process.argv.slice(2):['/','/exhibit/quibi/','/causes/','/causes/fraud/','/about/','/?sort=burned'];
const out=process.env.OUT||'../shots';
const b=await chromium.launch();
for (const [name,vp,mobile] of [['desktop',{width:1440,height:900},false],['mobile',{width:390,height:844},true]]){
  const ctx=await b.newContext({viewport:vp,deviceScaleFactor:mobile?2:1,isMobile:mobile,hasTouch:mobile});
  const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
  for (const u of pages){ await p.goto(base+u,{waitUntil:'networkidle'}); const slug=(u.replace(/[^a-z0-9]+/gi,'-').replace(/^-|-$/g,'')||'home');
    await p.screenshot({path:`${out}/${name}-${slug}.png`,fullPage:false});
    await p.screenshot({path:`${out}/${name}-${slug}-full.png`,fullPage:true});
    const ov=await p.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth);
    console.log(name,u,'overflowX:',ov, errs.length?errs:''); }
  await ctx.close(); }
await b.close(); srv.close();
