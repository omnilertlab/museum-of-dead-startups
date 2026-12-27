import { serve } from './serve.mjs';
import lighthouse from 'lighthouse';
import * as chromeLauncher from 'chrome-launcher';
import fs from 'node:fs';
const srv=await serve(new URL('./dist',import.meta.url).pathname,'/museum-of-dead-startups',8766);
const chrome=await chromeLauncher.launch({chromePath:process.env.HOME+'/.cache/ms-playwright/chromium-1260/chrome-linux-arm64/chrome',chromeFlags:['--headless=new','--no-sandbox','--disable-gpu']});
const res={};
for (const [u,ff] of (process.argv.slice(2).length?process.argv.slice(2):['/','/exhibit/quibi/','/wall/','/causes/fraud/']).flatMap(u=>[[u,'mobile'],[u,'desktop']])){
  const r=await lighthouse('http://localhost:8766/museum-of-dead-startups'+u,{port:chrome.port,output:'json',logLevel:'error',formFactor:ff,screenEmulation:ff==='desktop'?{mobile:false,width:1350,height:940,deviceScaleFactor:1,disabled:false}:undefined,throttlingMethod:'simulate'},ff==='desktop'?(await import('lighthouse/core/config/desktop-config.js')).default:undefined);
  const c=r.lhr.categories; res[u+' '+ff]=Object.fromEntries(Object.entries(c).map(([k,v])=>[k,Math.round(v.score*100)]));
  const fails=Object.values(r.lhr.audits).filter(a=>a.score!==null&&a.score<0.9&&a.scoreDisplayMode!=='informative'&&a.scoreDisplayMode!=='notApplicable').map(a=>a.id+':'+a.score);
  console.log(u,ff,JSON.stringify(res[u+' '+ff]),fails.join(' '));
}
fs.writeFileSync('../shots/lighthouse.json',JSON.stringify(res,null,1));
await chrome.kill(); srv.close();
