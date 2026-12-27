// Static site generator for The Museum of Dead Startups.
// Reads ../data/exhibits.json + ../content/causes.json + ./config.json and writes ./dist.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Resvg } from '@resvg/resvg-js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const OUT = path.join(HERE, 'dist');
const cfg = JSON.parse(fs.readFileSync(path.join(HERE, 'config.json'), 'utf8'));
if (process.env.SITE_URL) cfg.siteUrl = process.env.SITE_URL;
if (process.env.BASE_PATH !== undefined) cfg.basePath = process.env.BASE_PATH;
if (process.env.GUIDE_URL) cfg.guide.url = process.env.GUIDE_URL;
const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/exhibits.json'), 'utf8'));
const CAUSES = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/causes.json'), 'utf8'));
const EX = data.exhibits;
const B = cfg.basePath.replace(/\/$/, '');
const ABS = (p) => cfg.siteUrl.replace(/\/$/, '') + B + p;
const U = (p) => B + p;

// ---------- helpers ----------
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const SYM = { USD: '$', GBP: '£', EUR: '€' };
function money(amount, cur = 'USD') {
  const s = SYM[cur] || cur + ' ';
  if (amount >= 1e9) return s + (+(amount / 1e9).toFixed(2)).toString() + ' billion';
  if (amount >= 1e6) return s + (+(amount / 1e6).toFixed(1)).toString() + ' million';
  return s + amount.toLocaleString('en-US');
}
function moneyShort(amount, cur = 'USD') {
  const s = SYM[cur] || cur + ' ';
  if (amount >= 1e9) return s + (+(amount / 1e9).toFixed(2)) + 'B';
  if (amount >= 1e6) return s + Math.round(amount / 1e6) + 'M';
  return s + Math.round(amount / 1e3) + 'K';
}
const DASH = '\u2013';
const dates = (e) => (e.born ? e.born + DASH + e.died : 'd. ' + e.died);
const decade = (y) => Math.floor(y / 10) * 10 + 's';
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
function bucket(e) {
  if (!e.funding) return 'unknown';
  const v = e.funding.usd;
  if (v >= 1e9) return '1b';
  if (v >= 1e8) return '100m';
  if (v >= 1e7) return '10m';
  return 'small';
}
const BUCKETS = { '1b': '$1 billion or more', '100m': '$100M to $1B', '10m': '$10M to $100M', small: 'Under $10M', unknown: 'Not documented' };
const sectors = [...new Set(EX.map((e) => e.sector))].sort();
const decades = [...new Set(EX.map((e) => decade(e.died)))].sort();
const causeKeys = Object.keys(CAUSES);
const causeCount = Object.fromEntries(causeKeys.map((k) => [k, EX.filter((e) => e.causes.includes(k)).length]));
const causeOrder = [...causeKeys].sort((a, b) => causeCount[b] - causeCount[a]);
const primaryCount = Object.fromEntries(causeKeys.map((k) => [k, EX.filter((e) => e.causes[0] === k).length]));
const totalUSD = EX.reduce((a, e) => a + (e.funding ? e.funding.usd : 0), 0);
const withFunding = EX.filter((e) => e.funding).length;
const catNo = Object.fromEntries(EX.map((e, i) => [e.slug, String(i + 1).padStart(3, '0')]));
const usdFmt = (n) => '$' + Math.round(n).toLocaleString('en-US');
const years = EX.map((e) => e.died);
const Y0 = Math.min(...years), Y1 = Math.max(...years);
const deathsByYear = {};
for (let y = Y0; y <= Y1; y++) deathsByYear[y] = EX.filter((e) => e.died === y);
const peakYear = Object.keys(deathsByYear).sort((a, b) => deathsByYear[b].length - deathsByYear[a].length || b - a)[0];
const spanStart = Math.floor(Math.min(...EX.map((e) => e.born || e.died)) / 5) * 5;
const spanEnd = Math.ceil(Y1 / 5) * 5;
const median = (arr) => { const s = [...arr].sort((a, b) => a - b); const m = s.length >> 1; return s.length ? (s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2) : null; };
const heaviest = [...EX].filter((e) => e.funding).sort((a, b) => b.funding.usd - a.funding.usd);

// ---------- CSS ----------
const CSS = `@font-face{font-family:"Bodoni Moda";src:url(${U('/fonts/BodoniModa.woff2')}) format("woff2");font-weight:400 600;font-display:swap}
@font-face{font-family:"Bodoni Moda";font-style:italic;src:url(${U('/fonts/BodoniModa-Italic.woff2')}) format("woff2");font-weight:400 500;font-display:swap}
@font-face{font-family:"Schibsted Grotesk";src:url(${U('/fonts/SchibstedGrotesk.woff2')}) format("woff2");font-weight:400 700;font-display:swap}
:root{--paper:#f1ece2;--paper-2:#e8e1d3;--card:#f7f3ea;--ink:#17150f;--ink-2:#37332b;--muted:#5b554a;--rule:#cdc3af;--ox:#7b1e1a;--ox-2:#5c1411;--ox-tint:#e6d3ca;
--display:"Bodoni Moda","Bodoni 72",Didot,"Times New Roman",serif;--sans:"Schibsted Grotesk",-apple-system,BlinkMacSystemFont,"Segoe UI",Helvetica,Arial,sans-serif;
--gut:clamp(20px,4vw,48px);--ease:cubic-bezier(.2,.7,.1,1)}
*,*::before,*::after{box-sizing:border-box}
html{-webkit-text-size-adjust:100%;text-size-adjust:100%;scroll-padding-top:96px}
body{margin:0;background:var(--paper);color:var(--ink);font:400 17px/1.55 var(--sans);font-feature-settings:"kern";-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility}
::selection{background:var(--ox);color:var(--paper)}
a{color:inherit;text-decoration-thickness:1px;text-underline-offset:.2em}
a:hover{color:var(--ox)}
:focus-visible{outline:2px solid var(--ox);outline-offset:3px}
img,svg{display:block;max-width:100%}
h1,h2,h3{font-family:var(--display);font-weight:400;line-height:1;margin:0;font-optical-sizing:auto;text-wrap:balance}
p{margin:0}
.wrap{width:100%;max-width:1344px;margin:0 auto;padding:0 var(--gut)}
.vh{position:absolute!important;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap}
.skip{position:absolute;left:12px;top:-60px;background:var(--ink);color:var(--paper);padding:10px 14px;z-index:20;text-decoration:none}.skip:focus{top:12px;color:var(--paper)}
.label{font:600 11.5px/1.35 var(--sans);letter-spacing:.14em;text-transform:uppercase;color:var(--muted)}
.label.ox{color:var(--ox)}
.num{font-variant-numeric:tabular-nums lining-nums}
/* header */
.site-head{border-bottom:1px solid var(--ink)}
.site-head .wrap{display:flex;align-items:center;justify-content:space-between;gap:12px 24px;min-height:68px;flex-wrap:wrap}
.brand{display:flex;align-items:center;gap:12px;text-decoration:none;font:400 22px/1 var(--display);letter-spacing:-.005em;min-height:44px}
.brand svg{width:22px;height:28px;flex:none}
.brand:hover{color:var(--ink)}.brand:hover svg path{stroke:var(--ox)}
.nav{display:flex;gap:4px 26px;flex-wrap:wrap}
.nav a{font:500 15px/1 var(--sans);text-decoration:none;color:var(--ink-2);padding:14px 0;background:linear-gradient(var(--ox),var(--ox)) left calc(100% - 8px)/0 1px no-repeat;transition:background-size .35s var(--ease),color .2s}
.nav a:hover,.nav a[aria-current="page"]{color:var(--ink);background-size:100% 1px}
.nav a[aria-current="page"]{background-image:linear-gradient(var(--ink),var(--ink))}
/* buttons */
.btn{display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:48px;padding:12px 22px;border:1px solid var(--ink);background:var(--ink);color:var(--paper);font:600 14px/1 var(--sans);letter-spacing:.02em;text-decoration:none;cursor:pointer;border-radius:0;transition:background-color .2s,border-color .2s,color .2s}
.btn:hover{background:var(--ox);border-color:var(--ox);color:var(--paper)}
.btn.quiet{background:transparent;color:var(--ink)}.btn.quiet:hover{background:var(--ink);border-color:var(--ink);color:var(--paper)}
.btn .arr{transition:transform .3s var(--ease)}.btn:hover .arr{transform:translateX(3px)}
.btn.small{min-height:40px;padding:8px 14px;font-size:13px}
.textlink{font-weight:600;text-decoration:underline;text-decoration-color:var(--ox);text-underline-offset:.25em}
/* hero */
.hero{padding:clamp(28px,4vw,48px) 0 0}
.hero-top{display:flex;justify-content:space-between;gap:8px 24px;flex-wrap:wrap}
.hero-title{font-size:clamp(54px,15.6vw,212px);line-height:.88;letter-spacing:-.035em;margin:clamp(20px,3vw,40px) 0 clamp(28px,4vw,52px);font-weight:400}
.hero-title .ln{display:block;overflow:hidden;padding:0 .04em .14em 0;margin-bottom:-.14em}
.hero-title .ln>span{display:block}
@media (min-width:861px){.hero-title .ln:nth-child(2){text-align:right}}
.hero-title em{font-style:italic;color:var(--ox);letter-spacing:-.045em;padding-right:.03em}
.hero-grid{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:clamp(28px,5vw,80px);border-top:1px solid var(--ink);padding:28px 0 clamp(36px,5vw,64px)}
.lede{font:400 clamp(18px,1.7vw,23px)/1.45 var(--sans);color:var(--ink-2);max-width:40ch}
.actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:28px}
.burn{align-self:end;justify-self:end;text-align:right;max-width:100%}
.burn-n{font:400 clamp(38px,6.4vw,100px)/1 var(--display);letter-spacing:-.03em;margin:14px 0 14px;white-space:nowrap;font-variant-numeric:tabular-nums lining-nums}
.burn-n .cm{margin:0 -.07em 0 -.05em}
.burn .fine{font-size:14px;color:var(--muted);max-width:44ch;margin-left:auto}
.ledger{border-top:1px solid var(--ink);border-bottom:1px solid var(--ink)}
.ledger-head{display:flex;justify-content:space-between;align-items:baseline;gap:16px;padding:14px 0;border-bottom:1px solid var(--rule)}
.ledger ol{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(5,minmax(0,1fr))}
.ledger li+li{border-left:1px solid var(--rule)}
.ledger a{display:flex;flex-direction:column;gap:6px;padding:18px 18px 20px;text-decoration:none;height:100%;transition:background-color .25s}
.ledger li:first-child a{padding-left:0}
.ledger a:hover{background:var(--card);color:inherit}.ledger li:first-child a:hover{background:none}
.ledger .r{font:500 13px var(--sans);color:var(--muted)}
.ledger b{font:400 clamp(22px,2vw,30px)/1.05 var(--display);letter-spacing:-.01em}
.ledger a:hover b{color:var(--ox)}
.ledger .m{font:400 clamp(26px,2.4vw,36px)/1 var(--display);font-variant-numeric:tabular-nums lining-nums;margin-top:auto;padding-top:10px}
.ledger .c{font-size:13px;color:var(--muted)}
/* sections ("rooms") */
.room{padding:clamp(56px,8vw,112px) 0 0}
.room-head{display:grid;grid-template-columns:minmax(0,7fr) minmax(0,5fr);gap:16px clamp(28px,5vw,80px);align-items:end;padding-bottom:28px;margin-bottom:clamp(28px,3vw,40px);border-bottom:1px solid var(--ink)}
.room-head h2{font-size:clamp(40px,5.6vw,84px);letter-spacing:-.025em;line-height:.95;margin-top:10px}
.room-head .sub{color:var(--ink-2);max-width:52ch;font-size:17px}
.room-head .sub a{white-space:nowrap}
/* causes chart */
.bars{list-style:none;margin:0;padding:0}
.bars li{border-bottom:1px solid var(--rule)}
.bar{display:grid;grid-template-columns:2.2ch minmax(150px,250px) minmax(0,1fr) 11ch;align-items:center;gap:18px;padding:13px 0;text-decoration:none}
.bar .i{font:italic 400 15px var(--display);color:var(--muted)}
.bar .lbl{font-weight:500;font-size:16px}
.bar .track{height:10px;position:relative}
.bar .track::before{content:"";position:absolute;left:0;right:0;top:50%;border-top:1px dotted var(--rule)}
.bar .fill{position:absolute;inset:0 auto 0 0;background:var(--ox);transform-origin:left;transition:transform 1s var(--ease)}
.bar .n{text-align:right;font-weight:500;font-variant-numeric:tabular-nums;white-space:nowrap}
.bar .n small{font-weight:400;color:var(--muted);font-size:13px}
.bar:hover .lbl{color:var(--ox)}.bar:hover .fill{background:var(--ox-2)}
/* deaths by year */
.years{display:grid;grid-template-columns:repeat(var(--cols),minmax(0,1fr));align-items:end;gap:clamp(3px,.6vw,8px);height:clamp(180px,22vw,280px);border-bottom:1px solid var(--ink);margin-top:8px}
.years .y{position:relative;display:flex;flex-direction:column;justify-content:flex-end;height:100%;text-decoration:none}
.years .col{display:block;height:calc(var(--n) / var(--max) * 100%);min-height:2px;background:var(--ink);transform-origin:bottom;transition:transform .9s var(--ease),background-color .2s}
.years .y.peak .col{background:var(--ox)}
.years .y.has{cursor:pointer}.years .y.has:hover .col{background:var(--ox)}
.years .cnt{position:absolute;left:50%;bottom:calc(var(--n) / var(--max) * 100% + 6px);transform:translateX(-50%);font:500 12px var(--sans);font-variant-numeric:tabular-nums;color:var(--muted);opacity:0;transition:opacity .2s}
.years .y.has:hover .cnt,.years .peak .cnt{opacity:1}
.years .peak .cnt{color:var(--ox)}
.yaxis{display:grid;grid-template-columns:repeat(var(--cols),minmax(0,1fr));gap:clamp(3px,.6vw,8px);margin-top:8px;font:500 12px var(--sans);color:var(--muted);font-variant-numeric:tabular-nums}
.yaxis span{white-space:nowrap;overflow:visible}.yaxis span:last-child{direction:rtl}
.room-foot{display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap;margin-top:28px}
/* collection toolbar */
.toolbar{position:sticky;top:0;z-index:5;background:var(--paper);border-bottom:1px solid var(--rule);padding:14px 0;margin-bottom:0}
.toolbar form{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,5fr);gap:10px}
.fgrid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px}
.fd>summary{display:none}
.field label{display:block;margin-bottom:6px}
.field input,.field select{width:100%;min-height:44px;font:400 15px var(--sans);color:var(--ink);background:var(--card);border:1px solid var(--rule);border-radius:0;padding:10px 12px;appearance:none;-webkit-appearance:none;transition:border-color .2s}
.field select{padding-right:34px;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1.5l5 5 5-5' fill='none' stroke='%2317150f' stroke-width='1.5'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 12px center;text-overflow:ellipsis}
.field input:hover,.field select:hover{border-color:var(--ink)}
.field input:focus-visible,.field select:focus-visible{outline:2px solid var(--ox);outline-offset:0;border-color:var(--ox)}
.field input::placeholder{color:var(--muted);opacity:1}
.status{display:flex;justify-content:space-between;align-items:center;gap:12px 20px;flex-wrap:wrap;padding:16px 0}
.status .count{font-weight:500}
.status .tools{display:flex;gap:10px;flex-wrap:wrap}
.linkbtn{font:600 14px var(--sans);background:none;border:0;padding:12px 2px;cursor:pointer;color:var(--ink);text-decoration:underline;text-decoration-color:var(--ox);text-underline-offset:.25em;min-height:44px}
.linkbtn:hover{color:var(--ox)}
.empty{padding:48px 0;font:400 28px/1.25 var(--display);max-width:30ch}
/* placards */
.cat{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(276px,1fr));border-top:1px solid var(--rule);border-left:1px solid var(--rule)}
.cat>li{border-right:1px solid var(--rule);border-bottom:1px solid var(--rule);min-width:0}
.placard{position:relative;display:flex;flex-direction:column;height:100%;padding:20px 22px 20px;text-decoration:none;background:var(--paper);transition:background-color .3s}
.placard::before{content:"";position:absolute;left:-1px;right:-1px;top:-1px;height:3px;background:var(--ox);transform:scaleX(0);transform-origin:left;transition:transform .45s var(--ease)}
.placard:hover,.placard:focus-visible{background:var(--card);color:inherit}
.placard:hover::before,.placard:focus-visible::before{transform:scaleX(1)}
.placard:focus-visible{outline-offset:-3px}
.pl-top{display:flex;justify-content:space-between;gap:12px;font:500 13px/1.2 var(--sans);color:var(--muted)}
.pl-top .no{letter-spacing:.02em}
.pl-name{font-size:clamp(28px,2.3vw,34px);line-height:1.02;letter-spacing:-.015em;margin:26px 0 8px}
.pl-meta{font-size:14px;color:var(--muted)}
.pl-facts{margin:0;padding-top:12px;border-top:1px solid var(--rule);display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 16px}
.pl-body{flex:1;display:flex;flex-direction:column}
.pl-body .pl-facts{margin-top:auto}
.pl-body .pl-meta{margin-bottom:22px}
.pl-facts dt{font:600 10.5px/1.3 var(--sans);letter-spacing:.13em;text-transform:uppercase;color:var(--muted)}
.pl-facts dd{margin:0;font-size:15px;font-weight:500;line-height:1.3}
.pl-facts dd.cod{color:var(--ox)}
.pl-facts dt:nth-of-type(2),.pl-facts dd:nth-of-type(2){text-align:right}
.pl-go{position:absolute;right:22px;top:46px;font-size:18px;color:var(--ox);opacity:0;transform:translateX(-6px);transition:opacity .3s,transform .35s var(--ease)}
.placard:hover .pl-go,.placard:focus-visible .pl-go{opacity:1;transform:none}
.hidden{display:none!important}
/* shop */
.shop{margin-top:clamp(64px,9vw,128px);background:var(--ink);color:var(--paper)}
.shop .wrap{display:grid;grid-template-columns:minmax(0,4fr) minmax(0,7fr);gap:clamp(32px,6vw,96px);align-items:center;padding-top:clamp(48px,6vw,88px);padding-bottom:clamp(48px,6vw,88px)}
.book{aspect-ratio:3/4;max-width:300px;width:100%;background:var(--paper);color:var(--ink);padding:24px 22px;display:flex;flex-direction:column;justify-content:space-between;box-shadow:10px 10px 0 var(--ox);transform:rotate(-2deg);transition:transform .5s var(--ease)}
.shop .wrap:hover .book{transform:rotate(0)}
.shop .book .label{color:var(--ox);font-size:10px}
.book b{font:400 32px/1 var(--display);letter-spacing:-.02em;display:block;margin-top:14px}
.book b i{color:var(--ox)}
.book-mark{color:var(--ox);align-self:center}.book-mark svg{width:46px;height:58px}
.book small{font:500 11px/1.4 var(--sans);color:var(--muted);border-top:1px solid var(--ink);padding-top:10px}
.shop h2{font-size:clamp(36px,4.6vw,68px);letter-spacing:-.025em;line-height:.98;margin:12px 0 18px}
.shop .label{color:#bdb4a3}
.shop p.blurb{color:#d9d1c1;max-width:52ch;font-size:18px}
.shop .actions{align-items:center}
.shop .btn{background:var(--paper);color:var(--ink);border-color:var(--paper)}.shop .btn:hover{background:var(--ox);border-color:var(--ox);color:var(--paper)}
.shop .price{font-size:14px;color:#bdb4a3}
/* footer */
.site-foot{border-top:1px solid var(--ink);padding:48px 0 40px;font-size:15px}
.shop+.site-foot{border-top:0}
.foot-grid{display:grid;grid-template-columns:minmax(0,5fr) repeat(2,minmax(0,2fr));gap:32px}
.foot-grid .fb{font:400 30px/1.05 var(--display);letter-spacing:-.015em;max-width:14ch;color:var(--ink);margin:0}
.foot-grid p{color:var(--muted);margin-top:14px;max-width:44ch}
.foot-grid ul{list-style:none;margin:12px 0 0;padding:0}
.foot-grid li a{display:inline-block;padding:5px 0;text-decoration:none}
.foot-grid li a:hover{text-decoration:underline}
.fine-print{display:flex;justify-content:space-between;gap:12px 24px;flex-wrap:wrap;border-top:1px solid var(--rule);margin-top:40px;padding-top:18px;color:var(--muted);font-size:13px}
/* inner page heads */
.page-head{padding:clamp(28px,4vw,48px) 0 0}
.crumbs{font:500 14px var(--sans);color:var(--muted)}
.crumbs a{color:var(--ink-2);text-decoration:underline;text-decoration-color:var(--rule);text-underline-offset:.25em}.crumbs a:hover{color:var(--ox);text-decoration:underline}
.crumbs span[aria-hidden]{margin:0 8px;color:var(--rule)}
.page-title{font-size:clamp(54px,10vw,156px);letter-spacing:-.035em;line-height:.9;margin:clamp(24px,3.5vw,44px) 0 0}
.page-title em{font-style:italic;color:var(--ox)}
.page-dek{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:16px clamp(28px,5vw,80px);border-top:1px solid var(--ink);margin-top:clamp(28px,4vw,48px);padding:24px 0}
.page-dek p.big{font:italic 400 clamp(24px,2.4vw,34px)/1.25 var(--display);max-width:32ch}
.stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));border-top:1px solid var(--rule);border-bottom:1px solid var(--rule)}
.stats div{padding:16px 18px 18px;border-left:1px solid var(--rule)}.stats div:first-child{border-left:0;padding-left:0}
.stats b{display:block;font:400 clamp(28px,3vw,44px)/1 var(--display);font-variant-numeric:tabular-nums lining-nums;letter-spacing:-.02em;margin-top:10px}
/* exhibit */
.ex-title{font-size:clamp(54px,11vw,176px);letter-spacing:-.04em;line-height:.88;margin:clamp(20px,3vw,40px) 0 0;overflow-wrap:break-word}
.ex-life{display:flex;justify-content:space-between;align-items:baseline;gap:8px 24px;flex-wrap:wrap;margin-top:clamp(20px,2.5vw,32px)}
.ex-life .d{font:italic 400 clamp(28px,3.4vw,48px)/1 var(--display);font-variant-numeric:lining-nums}
.ex-life .d .dash{display:inline-block;width:.9em;height:2px;background:var(--ox);vertical-align:.32em;margin:0 .22em}.ex-life .d>span:not(.dash):not(.vh){color:var(--ox)}
.span{margin-top:28px;border-top:1px solid var(--ink);padding-top:18px}
.span-cap{margin-bottom:6px}.span-track{position:relative;height:30px}
.span-track::before{content:"";position:absolute;left:0;right:0;top:14px;border-top:1px dotted var(--muted)}
.span-life{position:absolute;top:9px;height:11px;min-width:11px;background:var(--ox);transform-origin:left;animation:grow 1.1s .25s var(--ease) both}
.span-life.dot{width:11px!important;border-radius:50%}
.span-ticks{position:relative;height:18px;font:500 12px var(--sans);color:var(--muted);font-variant-numeric:tabular-nums}
.span-ticks span{position:absolute;transform:translateX(-50%)}
.span-ticks span:first-child{transform:none}.span-ticks span:last-child{transform:translateX(-100%)}
@keyframes grow{from{transform:scaleX(0)}}
.ex-body{display:grid;grid-template-columns:minmax(0,7fr) minmax(0,5fr);gap:clamp(36px,6vw,96px);padding:clamp(40px,5vw,72px) 0}
.ex-body h2.label{font-family:var(--sans);margin-bottom:16px}
.obit{font:400 clamp(21px,1.9vw,26px)/1.5 var(--display);max-width:38ch;font-optical-sizing:auto}
.obit::first-letter{float:left;font-size:4.1em;line-height:.8;padding:.06em .08em 0 0;color:var(--ox)}
.lesson{margin:clamp(36px,4vw,56px) 0 0;padding:26px 0 0;border-top:1px solid var(--ink);max-width:40ch}
.lesson blockquote{margin:14px 0 0;font:italic 400 clamp(26px,2.6vw,38px)/1.2 var(--display);letter-spacing:-.01em}
.share{display:flex;gap:8px;flex-wrap:wrap;margin-top:40px}
.walllabel{background:var(--card);border:1px solid var(--rule);padding:clamp(20px,2.4vw,32px);align-self:start;position:sticky;top:24px}
.walllabel .wl-top{display:flex;justify-content:space-between;gap:12px;padding-bottom:16px;border-bottom:1px solid var(--ink)}
.facts{margin:0}
.facts>div{display:grid;grid-template-columns:128px minmax(0,1fr);gap:12px;padding:13px 0;border-bottom:1px solid var(--rule)}
.facts dt{padding-top:3px}
.facts dd{margin:0;font-size:16px}
.facts dd strong{font:400 26px/1.1 var(--display);font-variant-numeric:lining-nums;display:block}
.facts dd .note{display:block;font-size:14px;color:var(--muted);margin-top:4px}
.tag{display:inline-block;font:600 13px/1.2 var(--sans);color:var(--ox);border:1px solid var(--ox);padding:6px 10px;margin:0 6px 6px 0;text-decoration:none;transition:background-color .2s,color .2s}
.tag:hover{background:var(--ox);color:var(--paper)}
.quote{margin:12px 0 0;padding:0 0 0 14px;border-left:2px solid var(--ox-tint);font-size:14px;color:var(--ink-2);font-style:normal}
.quote::before{content:"In the source: ";font-weight:600;color:var(--muted)}
.sources{margin-top:22px}
.sources ol{margin:10px 0 0;padding-left:20px;font-size:14px}.sources li{margin-bottom:6px;overflow-wrap:anywhere}
.sources li::marker{color:var(--muted)}
.more{padding:clamp(40px,5vw,64px) 0 0}
.more h2{font-size:clamp(30px,3.6vw,48px);letter-spacing:-.02em;margin-bottom:24px}
.more h2 em{color:var(--ox)}
@media (min-width:861px){.more .cat{grid-template-columns:repeat(3,minmax(0,1fr))}}
.nextprev{display:grid;grid-template-columns:1fr 1fr;border-top:1px solid var(--ink);border-bottom:1px solid var(--ink);margin-top:clamp(48px,6vw,80px)}
.nextprev a{display:block;padding:22px 0;text-decoration:none;font:400 clamp(24px,3vw,40px)/1.05 var(--display);letter-spacing:-.015em}
.nextprev a+a{text-align:right;border-left:1px solid var(--rule);padding-left:16px}
.nextprev a:hover{color:var(--ox)}
.nextprev .label{display:block;margin-bottom:10px}
/* causes */
.signs{list-style:none;margin:0;padding:0;counter-reset:s}
.signs li{counter-increment:s;display:grid;grid-template-columns:3ch 1fr;gap:12px;padding:14px 0;border-bottom:1px solid var(--rule);font-size:17px}
.signs li:first-child{border-top:1px solid var(--rule)}
.signs li::before{content:counter(s,decimal-leading-zero);font:italic 400 18px var(--display);color:var(--ox)}
.toc{list-style:none;margin:0;padding:0}
.toc a{display:grid;grid-template-columns:4ch minmax(0,1fr) minmax(0,1.3fr) 9ch;gap:20px;align-items:baseline;padding:22px 0;border-bottom:1px solid var(--rule);text-decoration:none;transition:padding .35s var(--ease),background-color .3s}
.toc li:first-child a{border-top:1px solid var(--ink)}
.toc a:hover{padding-left:12px;background:var(--card);color:inherit}
.toc .i{font:italic 400 22px var(--display);color:var(--ox)}
.toc b{font:400 clamp(28px,3vw,42px)/1 var(--display);letter-spacing:-.015em}
.toc a:hover b{color:var(--ox)}
.toc p{color:var(--ink-2);font-size:16px}
.toc .n{text-align:right;font-weight:500;font-variant-numeric:tabular-nums}
.chips{display:flex;flex-wrap:wrap;gap:6px}
.chips a{font:500 14px/1 var(--sans);text-decoration:none;border:1px solid var(--rule);padding:12px 12px;min-height:44px;display:inline-flex;align-items:center;transition:border-color .2s,background-color .2s}
.chips a:hover{border-color:var(--ink);background:var(--card);color:inherit}
.chips a .c{color:var(--muted);margin-left:6px}
/* wall */
.yearrow{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,10fr);gap:clamp(20px,3vw,48px);padding:36px 0 0;border-top:1px solid var(--ink);margin-top:48px}
.yearrow:first-of-type{margin-top:0}
.yr-head{position:sticky;top:20px;align-self:start}
.yr-head h2{font-size:clamp(48px,6vw,96px);letter-spacing:-.04em;line-height:.85;font-variant-numeric:lining-nums}
.yr-head p{margin-top:12px;font-size:14px;color:var(--muted)}
.stones{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;align-items:flex-end;row-gap:22px}
.stones li{width:164px;padding:0 6px;border-bottom:2px solid var(--ink)}
.stone{display:flex;flex-direction:column;justify-content:flex-end;min-height:var(--h);padding:44px 14px 14px;border:1px solid var(--ink);border-bottom:0;border-radius:999px 999px 0 0;background:var(--card);text-align:center;text-decoration:none;transition:transform .35s var(--ease),background-color .3s,border-color .3s}
.stone:hover,.stone:focus-visible{transform:translateY(-4px);background:var(--paper);border-color:var(--ox);color:inherit}
.stone:focus-visible{outline-offset:2px}
.stone .no{font:500 11px var(--sans);letter-spacing:.12em;color:var(--muted)}
.stone b{display:block;font:400 22px/1.02 var(--display);letter-spacing:-.01em;margin:10px 0 8px;overflow-wrap:normal}
.stone b.l{font-size:19px}.stone b.xl{font-size:17px}.stone:hover b{color:var(--ox)}
.stone .d{font:italic 400 15px var(--display);font-variant-numeric:lining-nums}
.stone .c{display:block;font:600 10px/1.3 var(--sans);letter-spacing:.1em;text-transform:uppercase;color:var(--ox);margin-top:12px;padding-top:10px;border-top:1px solid var(--rule)}
.stone .m{display:block;font:500 12px var(--sans);color:var(--muted);margin-top:4px}
/* prose */
.prose{max-width:66ch;padding:clamp(36px,5vw,64px) 0 0}
.prose>p:first-child{font:400 clamp(22px,2.2vw,28px)/1.4 var(--display);margin-bottom:8px}
.prose h2{font-size:clamp(30px,3.2vw,42px);letter-spacing:-.02em;margin:48px 0 14px}
.prose p,.prose li{font-size:18px;line-height:1.65;color:var(--ink-2)}
.prose p+p{margin-top:16px}
.prose a{text-decoration-color:var(--ox)}
.prose code{font-size:.9em;background:var(--paper-2);padding:2px 6px}
/* motion */
.js .rv{opacity:0;transform:translateY(18px);transition:opacity .8s var(--ease),transform .9s var(--ease);transition-delay:var(--dl,0s)}
.js .rv.in{opacity:1;transform:none}
.js .bars:not(.in) .fill{transform:scaleX(0)}
.js .bars li:nth-child(n) .fill{transition-delay:calc(var(--i) * 55ms + .1s)}
.js .years:not(.in) .col{transform:scaleY(0)}
.js .years .col{transition-delay:calc(var(--i) * 22ms)}
@keyframes rise{from{transform:translateY(105%)}}
@keyframes fade{from{opacity:0}}
@keyframes lift{from{transform:translateY(14px)}}
@keyframes draw{from{transform:scaleX(0)}}
.js .hero-title .ln>span{animation:rise 1.1s var(--ease) both}
.js .hero-title .ln:nth-child(2)>span{animation-delay:.09s}
.js .hero-grid,.js .page-dek,.js .ledger{animation:lift 1s .2s var(--ease) both}
.js .hero-top{animation:fade .8s .1s both}
@media (prefers-reduced-motion:no-preference){@view-transition{navigation:auto}
::view-transition-old(root),::view-transition-new(root){animation-duration:.28s}
::view-transition-group(ex-title){animation-duration:.45s;animation-timing-function:cubic-bezier(.2,.7,.1,1)}}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}.js .rv{opacity:1;transform:none}.js .bars .fill,.js .years .col{transform:none}}
/* responsive */
@media (max-width:1100px){.toolbar form{grid-template-columns:1fr}.fgrid{grid-template-columns:repeat(5,minmax(0,1fr))}.ledger ol{grid-template-columns:repeat(3,minmax(0,1fr))}.ledger li:nth-child(n+4){display:none}.toc a{grid-template-columns:4ch minmax(0,1fr) 9ch}.toc p{grid-column:2/-1;grid-row:2}}
@media (max-width:860px){.fgrid{grid-template-columns:repeat(3,minmax(0,1fr))}.hero-grid,.room-head,.page-dek,.ex-body,.shop .wrap{grid-template-columns:1fr}.burn{justify-self:start;text-align:left;order:-1}.burn-n{margin:10px 0}.burn .fine{margin-left:0}
.ledger ol{grid-template-columns:1fr}.ledger li:nth-child(n+4){display:block}.ledger li+li{border-left:0;border-top:1px solid var(--rule)}.ledger a{display:grid;grid-template-columns:2.4ch minmax(0,1fr) auto;align-items:baseline;gap:2px 12px;padding:14px 0}.ledger .r{grid-row:1/3}.ledger .m{grid-column:3;grid-row:1/3;align-self:center;padding:0;margin:0;font-size:26px}.ledger .c{grid-column:2}.ledger a:hover{background:none}
.walllabel{position:static}.stats{grid-template-columns:1fr 1fr}.stats div:nth-child(3){border-left:0;padding-left:0}.stats div:nth-child(n+3){border-top:1px solid var(--rule)}
.yearrow{grid-template-columns:1fr;gap:18px;padding-top:24px}.yr-head{position:static;display:flex;align-items:baseline;gap:16px}.yr-head p{margin:0}
.foot-grid{grid-template-columns:1fr 1fr}.foot-grid>div:first-child{grid-column:1/-1}.book{max-width:220px}.toolbar{position:static}}
@media (max-width:600px){body{font-size:16px}.toolbar form{grid-template-columns:1fr;gap:4px}.fgrid{grid-template-columns:1fr 1fr;padding:4px 0 6px}.fd>summary{display:flex;align-items:center;gap:8px;list-style:none}.fd>summary::-webkit-details-marker{display:none}.fd>summary::after{content:"";width:7px;height:7px;border-right:1.5px solid currentColor;border-bottom:1.5px solid currentColor;transform:translateY(-2px) rotate(45deg);transition:transform .25s}.fd[open]>summary::after{transform:translateY(1px) rotate(-135deg)}#fcount{color:var(--ox)}
.bar{grid-template-columns:minmax(0,1fr) auto;gap:6px 12px;padding:12px 0}.bar .i{display:none}.bar .track{grid-column:1/-1;grid-row:2;height:8px}.bar .lbl{font-size:15px}
.cat{grid-template-columns:1fr}.placard{padding:16px 16px 14px}.pl-name{margin:10px 0 4px;font-size:28px}.pl-body .pl-meta{margin-bottom:12px}.pl-go{display:none}.pl-facts{padding-top:9px}.pl-facts dt{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}.pl-facts dd{font-size:14px}
.yaxis span:not(.k){visibility:hidden}.years .cnt{font-size:10px}
.stones{row-gap:14px}.stones li{width:calc(100% / 3);padding:0 3px}.stone{min-height:calc(var(--h) * .74);padding:26px 6px 10px}.stone b{font-size:16px;margin:6px 0}.stone b.l{font-size:15px}.stone b.xl{font-size:14px}.stone .d{font-size:13px}.stone .c{font-size:9px;letter-spacing:.06em;margin-top:8px;padding-top:7px}.stone .m{font-size:11px}.stone .no{font-size:10px}
.toc a{grid-template-columns:3ch minmax(0,1fr) auto;gap:6px 12px;padding:18px 0}.toc .n{font-size:14px}
.nextprev a{font-size:22px}.facts>div{grid-template-columns:92px minmax(0,1fr)}.nav{gap:4px 18px}.nav a{font-size:14px}.site-head .wrap{padding-top:6px;padding-bottom:4px;gap:0 16px}.brand{font-size:20px}
.ex-life{flex-direction:column}.span-ticks .odd{display:none}.share .btn{flex:1 1 auto}}
@media print{.toolbar,.share,.shop,.site-head nav{display:none}}`;

// ---------- layout ----------
const NAV = [['/#collection', 'Collection', 'collection'], ['/wall/', 'The Wall', 'wall'], ['/causes/', 'Causes', 'causes'], ['/about/', 'About', 'about']];
const MARK = `<svg viewBox="0 0 22 28" aria-hidden="true"><path d="M1.5 27V11a9.5 9.5 0 0 1 19 0v16" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M0 27.25h22" stroke="currentColor" stroke-width="1.5"/><path d="M11 9v10M7 12.5h8" stroke="currentColor" stroke-width="1.5"/></svg>`;
function layout({ title, desc, pathname, body, og, jsonld, extraHead = '', section = '', script = '' }) {
  const canonical = ABS(pathname);
  const ogImg = ABS(og || '/og/default.png');
  return `<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${canonical}">
<meta property="og:type" content="${pathname.startsWith('/exhibit/') ? 'article' : 'website'}"><meta property="og:site_name" content="${esc(cfg.siteName)}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${canonical}"><meta property="og:image" content="${ogImg}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${ogImg}">
<meta name="theme-color" content="#f1ece2"><link rel="icon" href="${U('/favicon.svg')}" type="image/svg+xml">
<link rel="preload" href="${U('/fonts/BodoniModa.woff2')}" as="font" type="font/woff2" crossorigin><link rel="preload" href="${U('/fonts/SchibstedGrotesk.woff2')}" as="font" type="font/woff2" crossorigin>
<script>document.documentElement.classList.add('js')</script>
<style>${CSS}</style>${extraHead}
${(jsonld || []).map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`).join('')}
</head><body><a class="skip" href="#main">Skip to content</a>
<header class="site-head"><div class="wrap"><a class="brand" href="${U('/')}">${MARK}<span>The Museum of Dead Startups</span></a><nav class="nav" aria-label="Main">${NAV.map(([h, l, k]) => `<a href="${U(h)}"${section === k ? ' aria-current="page"' : ''}>${l}</a>`).join('')}</nav></div></header>
<main id="main">${body}</main>
<footer class="site-foot"><div class="wrap"><div class="foot-grid"><div><p class="fb">The Museum of Dead Startups</p><p>${EX.length} companies that raised money and closed anyway, each with its years, its funding and its sources on the page. Admission is free.</p></div>
<div><h2 class="label">Visit</h2><ul><li><a href="${U('/#collection')}">The collection</a></li><li><a href="${U('/wall/')}">The wall</a></li><li><a href="${U('/causes/')}">Causes of death</a></li><li><a href="${U('/random/')}">A random exhibit</a></li></ul></div>
<div><h2 class="label">Records</h2><ul><li><a href="${U('/about/')}">Method &amp; sources</a></li><li><a href="${cfg.repoUrl}/blob/main/data/exhibits.json">The dataset</a></li><li><a href="${cfg.repoUrl}/issues">Report an error</a></li><li><a href="${U('/sitemap.xml')}">Sitemap</a></li></ul></div></div>
<div class="fine-print"><span>Summaries draw on Wikipedia text, used under CC BY-SA 4.0. Code under the MIT licence.</span><span>Set in Bodoni Moda and Schibsted Grotesk.</span></div></div></footer>
<script>${SHARED_JS}</script>${script}
</body></html>`;
}

// Shared client script: scroll reveal, counters, view-transition naming, copy buttons.
const SHARED_JS = `(()=>{const R=matchMedia('(prefers-reduced-motion: reduce)').matches;const els=document.querySelectorAll('.rv,.bars,.years,[data-count]');
const fmt=n=>'$'+Math.round(n).toLocaleString('en-US').replace(/,/g,'<span class="cm">,</span>');
function count(el){const to=+el.dataset.count,t0=performance.now(),d=2200;el.innerHTML=fmt(0);const s=t=>{const p=Math.min(1,(t-t0)/d),e=1-Math.pow(1-p,4);el.innerHTML=fmt(to*e);if(p<1)requestAnimationFrame(s);else el.innerHTML=fmt(to)};requestAnimationFrame(s)}
if(R||!('IntersectionObserver' in window)){els.forEach(e=>e.classList.add('in'))}else{const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){const t=x.target;t.classList.add('in');if(t.dataset.count)count(t);io.unobserve(t)}}),{rootMargin:'0px 0px -8% 0px',threshold:.01});els.forEach(e=>io.observe(e))}
document.addEventListener('click',e=>{const yb=e.target.closest('[data-href]');if(yb){location.href=yb.dataset.href;return}const a=e.target.closest('a[data-vt]');if(a&&!R){document.querySelectorAll('[style*="view-transition-name"]').forEach(x=>x.style.viewTransitionName='');const h=a.querySelector('.vt');if(h)h.style.viewTransitionName='ex-title'}});
addEventListener('pageshow',()=>document.querySelectorAll('.vt').forEach(x=>x.style.viewTransitionName=''));
document.querySelectorAll('[data-copy]').forEach(b=>b.addEventListener('click',()=>{const t=b.textContent;navigator.clipboard&&navigator.clipboard.writeText(b.dataset.copy).then(()=>{b.textContent='Link copied';setTimeout(()=>b.textContent=t,2000)})}))})();`;

const shop = () => `<section class="shop" aria-labelledby="shop-h"><div class="wrap"><div class="book rv" aria-hidden="true"><div><span class="label">Field guide</span><b>The Startup <i>Autopsy</i></b></div><span class="book-mark">${MARK}</span><small>12 causes of death, their warning signs and a pre-mortem you can run on Monday.</small></div>
<div class="rv" style="--dl:.1s"><p class="label">From the museum shop</p><h2 id="shop-h">${esc(cfg.guide.title)}</h2><p class="blurb">${esc(cfg.guide.blurb)}</p><div class="actions"><a class="btn" href="${esc(cfg.guide.url)}" rel="noopener">Buy the guide, ${esc(cfg.guide.price)} <span class="arr" aria-hidden="true">\u2192</span></a><span class="price">PDF, sent to your inbox straight away</span></div></div></div></section>`;

function placard(e, tag = 'h3') {
  const f = e.funding;
  return `<li data-cause="${e.causes.join(' ')}" data-sector="${esc(e.sector)}" data-decade="${decade(e.died)}" data-fund="${bucket(e)}" data-usd="${f ? f.usd : -1}" data-died="${e.died}" data-born="${e.born || ''}" data-name="${esc(e.name.toLowerCase())}"><a class="placard" data-vt href="${U('/exhibit/' + e.slug + '/')}"><span class="pl-top"><span class="no">No. ${catNo[e.slug]}</span><span>${dates(e)}</span></span><span class="pl-body"><${tag} class="pl-name vt">${esc(e.name)}</${tag}><span class="pl-meta">${esc(e.sector)}, ${esc(e.country)}</span><span class="pl-go" aria-hidden="true">\u2192</span><dl class="pl-facts"><dt>Cause of death</dt><dt>Raised</dt><dd class="cod">${esc(CAUSES[e.causes[0]].label)}</dd><dd>${f ? moneyShort(f.amount, f.currency) : '<span aria-label="not documented">\u2014</span>'}</dd></dl></span></a></li>`;
}

function chartHTML(linkBase) {
  const max = Math.max(...Object.values(causeCount));
  return `<ol class="bars">${causeOrder.map((k, i) => `<li style="--i:${i}"><a class="bar" href="${linkBase(k)}"><span class="i" aria-hidden="true">${ROMAN[i]}</span><span class="lbl">${esc(CAUSES[k].label)}</span><span class="track" aria-hidden="true"><span class="fill" style="width:${((causeCount[k] / max) * 100).toFixed(1)}%"></span></span><span class="n">${causeCount[k]} <small>exhibits</small></span></a></li>`).join('')}</ol>`;
}

function yearsHTML() {
  const ys = Object.keys(deathsByYear).map(Number);
  const max = Math.max(...ys.map((y) => deathsByYear[y].length));
  const keyYears = new Set([ys[0], ys[ys.length - 1], ...ys.filter((y) => y % 5 === 0)]);
  return `<figure style="margin:0"><figcaption class="vh">Closures per year: ${ys.map((y) => `${y}, ${deathsByYear[y].length}`).join('; ')}.</figcaption><div class="years" aria-hidden="true" style="--cols:${ys.length};--max:${max}">${ys.map((y, i) => { const n = deathsByYear[y].length; const cls = 'y' + (n ? ' has' : '') + (String(y) === peakYear ? ' peak' : ''); return n ? `<span class="${cls}" style="--n:${n};--i:${i}" data-href="${U('/wall/#y' + y)}" title="${y}: ${n} ${n === 1 ? 'closure' : 'closures'}"><span class="cnt">${n}</span><span class="col"></span></span>` : `<span class="y" style="--n:0;--i:${i}"><span class="col" style="min-height:0"></span></span>`; }).join('')}</div>
<div class="yaxis" style="--cols:${ys.length}" aria-hidden="true">${ys.map((y) => `<span${keyYears.has(y) ? ' class="k"' : ''}>${keyYears.has(y) ? y : '&nbsp;'}</span>`).join('')}</div></figure>`;
}

// ---------- pages ----------
function write(rel, html) {
  const p = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, html);
}

function indexPage() {
  const opts = (arr, lab = (x) => x) => arr.map((x) => `<option value="${esc(x)}">${esc(lab(x))}</option>`).join('');
  const peakN = deathsByYear[peakYear].length;
  const body = `<section class="hero" aria-labelledby="hero-h"><div class="wrap">
<div class="hero-top"><span class="label">Permanent collection</span><span class="label">Catalogue nos. 001\u2013${String(EX.length).padStart(3, '0')} \u00b7 Closures ${Y0}\u2013${Y1}</span></div>
<h1 class="hero-title" id="hero-h"><span class="ln"><span>Here lie</span></span> <span class="ln"><span><em>${EX.length}</em> startups.</span></span></h1>
<div class="hero-grid"><div><p class="lede">Each one raised money, hired people and shipped something. Then it stopped. This catalogue records what they made, what they raised and what finally killed them, with every year and every dollar checked against a source you can open.</p>
<div class="actions"><a class="btn" href="#collection">Browse the collection <span class="arr" aria-hidden="true">\u2193</span></a><a class="btn quiet" href="${U('/random/')}" id="hero-random">Random exhibit</a></div></div>
<div class="burn"><p class="label ox">Total capital burned</p><p class="burn-n"><span class="vh">${money(totalUSD)}: </span><span data-count="${Math.round(totalUSD)}" aria-hidden="true">${usdFmt(totalUSD).replace(/,/g, '<span class="cm">,</span>')}</span></p><p class="fine">The largest documented funding figure for ${withFunding} of the ${EX.length} companies, added together. The other ${EX.length - withFunding} never published one we could verify, so the real number is higher.</p></div></div>
<div class="ledger"><div class="ledger-head"><h2 class="label">The heaviest exhibits</h2><a class="label textlink" href="${U('/?sort=burned#collection')}">Rank all by money burned</a></div><ol>${heaviest.slice(0, 5).map((e, i) => `<li><a href="${U('/exhibit/' + e.slug + '/')}" data-vt><span class="r num">${i + 1}.</span><b class="vt">${esc(e.name)}</b><span class="c">${esc(CAUSES[e.causes[0]].label)}, ${e.died}</span><span class="m">${moneyShort(e.funding.amount, e.funding.currency)}</span></a></li>`).join('')}</ol></div></div></section>
<section class="room" aria-labelledby="cod-h"><div class="wrap"><div class="room-head rv"><div><p class="label">Room I</p><h2 id="cod-h">Causes of death</h2></div><p class="sub">Most companies died of more than one thing, so the counts add up to more than ${EX.length}. Choose a cause to see everyone it took.</p></div>${chartHTML((k) => U('/?cause=' + k + '#collection'))}<div class="room-foot"><a class="textlink" href="${U('/causes/')}">Read the warning signs for all twelve</a></div></div></section>
<section class="room" aria-labelledby="yr-h"><div class="wrap"><div class="room-head rv"><div><p class="label">Room II</p><h2 id="yr-h">Deaths by year</h2></div><p class="sub">${peakYear} was the worst year in the collection, with ${peakN} closures. The wall lays every exhibit out by the year it died, and the taller the stone, the more money went with it.</p></div>${yearsHTML()}<div class="room-foot"><span class="label">One bar per year, ${Y0} to ${Y1}</span><a class="btn quiet" href="${U('/wall/')}">Walk the wall <span class="arr" aria-hidden="true">\u2192</span></a></div></div></section>
<section class="room" id="collection" aria-labelledby="col-h"><div class="wrap"><div class="room-head rv"><div><p class="label">Room III</p><h2 id="col-h">The collection</h2></div><p class="sub">Search by name or narrow by cause, sector, decade and money raised. \u201cMost money burned\u201d ranks companies by the largest funding figure their source confirms.</p></div>
<div class="toolbar"><form id="filters" role="search" aria-label="Filter the collection" onsubmit="return false">
<div class="field q"><label class="label" for="f-q">Name</label><input id="f-q" name="q" type="search" placeholder="e.g. Quibi" autocomplete="off" spellcheck="false"></div>
<details class="fd" id="fd" open><summary class="linkbtn">Filter and sort<span id="fcount"></span></summary><div class="fgrid">
<div class="field"><label class="label" for="f-cause">Cause</label><select id="f-cause" name="cause"><option value="">All causes</option>${opts(causeOrder, (k) => CAUSES[k].label)}</select></div>
<div class="field"><label class="label" for="f-sector">Sector</label><select id="f-sector" name="sector"><option value="">All sectors</option>${opts(sectors)}</select></div>
<div class="field"><label class="label" for="f-decade">Died in</label><select id="f-decade" name="decade"><option value="">Any decade</option>${opts(decades)}</select></div>
<div class="field"><label class="label" for="f-fund">Raised</label><select id="f-fund" name="fund"><option value="">Any amount</option>${opts(Object.keys(BUCKETS), (k) => BUCKETS[k])}</select></div>
<div class="field"><label class="label" for="f-sort">Sort</label><select id="f-sort" name="sort"><option value="name">A to Z</option><option value="burned">Most money burned</option><option value="recent">Most recently died</option><option value="oldest">Longest ago</option><option value="short">Shortest life</option></select></div></div></details></form></div>
<div class="status"><p class="count" id="count" aria-live="polite">All ${EX.length} exhibits</p><div class="tools"><button type="button" class="linkbtn hidden" id="clear">Clear filters</button><a class="btn small quiet" id="random" href="${U('/random/')}">Random exhibit</a></div></div>
<ul class="cat" id="grid">${EX.map((e) => placard(e)).join('')}</ul><p class="empty hidden" id="empty">Nothing in the collection matches all of that. Try removing a filter.</p></div></section>${shop()}`;
  const jsonld = [
    { '@context': 'https://schema.org', '@type': 'WebSite', name: cfg.siteName, url: ABS('/'), description: cfg.description },
    { '@context': 'https://schema.org', '@type': 'CollectionPage', name: cfg.siteName, url: ABS('/'), mainEntity: { '@type': 'ItemList', numberOfItems: EX.length, itemListElement: EX.map((e, i) => ({ '@type': 'ListItem', position: i + 1, url: ABS('/exhibit/' + e.slug + '/'), name: e.name })) } },
  ];
  write('index.html', layout({ title: 'The Museum of Dead Startups: ' + EX.length + ' failed startups and what killed them', desc: cfg.description, pathname: '/', body, jsonld, section: 'collection', script: `<script>${CLIENT_JS}</script>` }));
}

const CLIENT_JS = `(()=>{const g=document.getElementById('grid'),items=[...g.children],f=document.getElementById('filters'),c=document.getElementById('count'),clr=document.getElementById('clear'),emp=document.getElementById('empty'),total=items.length,K=['q','cause','sector','decade','fund','sort'];
const fd=document.getElementById('fd'),fc=document.getElementById('fcount'),mq=matchMedia('(max-width:600px)');const sync=()=>{if(!mq.matches)fd.open=true};if(mq.matches)fd.open=false;mq.addEventListener('change',sync);const sel=n=>f.elements[n];const P=new URLSearchParams(location.search);K.forEach(k=>{if(P.get(k))sel(k).value=P.get(k)});
const cmp={name:(a,b)=>a.dataset.name.localeCompare(b.dataset.name),burned:(a,b)=>b.dataset.usd-a.dataset.usd||cmp.name(a,b),recent:(a,b)=>b.dataset.died-a.dataset.died||cmp.name(a,b),oldest:(a,b)=>a.dataset.died-b.dataset.died||cmp.name(a,b),short:(a,b)=>{const l=x=>x.dataset.born?x.dataset.died-x.dataset.born:999;return l(a)-l(b)||cmp.name(a,b)}};
let last='';function run(push){const v=k=>sel(k).value,q=v('q').trim().toLowerCase();let n=0;items.forEach(li=>{const ok=(!q||li.dataset.name.includes(q))&&(!v('cause')||li.dataset.cause.split(' ').includes(v('cause')))&&(!v('sector')||li.dataset.sector===v('sector'))&&(!v('decade')||li.dataset.decade===v('decade'))&&(!v('fund')||li.dataset.fund===v('fund'));li.classList.toggle('hidden',!ok);if(ok)n++});
const s=v('sort');if(s!==last){items.slice().sort(cmp[s]||cmp.name).forEach(li=>g.appendChild(li));last=s}
const active=K.some(k=>k!=='sort'&&v(k));c.textContent=!active?'All '+total+' exhibits'+(s!=='name'?', '+sel('sort').selectedOptions[0].text.toLowerCase():''):n+' of '+total+' exhibits';clr.classList.toggle('hidden',!active);const na=['cause','sector','decade','fund'].filter(k=>v(k)).length+(s!=='name'?1:0);fc.textContent=na?' ('+na+')':'';emp.classList.toggle('hidden',n>0);
if(push){const p=new URLSearchParams();K.forEach(k=>{const x=v(k).trim();if(x&&!(k==='sort'&&x==='name'))p.set(k,x)});history.replaceState(null,'',location.pathname+(p.toString()?'?'+p:'')+location.hash)}}
f.addEventListener('change',()=>run(true));sel('q').addEventListener('input',()=>run(true));clr.addEventListener('click',()=>{K.forEach(k=>{if(k!=='sort')sel(k).value=''});run(true);sel('q').focus()});run(false);
document.getElementById('random').addEventListener('click',e=>{const vis=items.filter(li=>!li.classList.contains('hidden'));if(!vis.length)return;e.preventDefault();location.href=vis[Math.floor(Math.random()*vis.length)].querySelector('a').href});})();`;

function lifeWords(e) {
  if (!e.born) return 'Founding year not documented';
  const n = e.died - e.born;
  const w = n <= 0 ? 'under a year' : n + (n === 1 ? ' year' : ' years');
  return (e.born_basis === 'launched' ? 'Lived ' + w + ' from first launch' : 'Lived ' + w);
}

function spanBar(e) {
  const pct = (y) => (((y - spanStart) / (spanEnd - spanStart)) * 100).toFixed(2) + '%';
  const ticks = [];
  for (let y = spanStart; y <= spanEnd; y += 5) ticks.push(y);
  const a = e.born || e.died;
  const w = (((e.died - a) / (spanEnd - spanStart)) * 100).toFixed(2);
  return `<div class="span" aria-hidden="true"><p class="label span-cap">${esc(e.name)} against the collection, ${spanStart}\u2013${spanEnd}</p><div class="span-track"><span class="span-life${e.born ? '' : ' dot'}" style="left:${pct(a)};width:${w}%"></span></div><div class="span-ticks">${ticks.map((y, i) => `<span style="left:${pct(y)}"${y % 10 && i !== ticks.length - 1 ? ' class="odd"' : ''}>${y}</span>`).join('')}</div></div>`;
}

function exhibitPage(e, i) {
  const f = e.funding;
  const prev = EX[(i - 1 + EX.length) % EX.length], next = EX[(i + 1) % EX.length];
  const related = EX.filter((x) => x.slug !== e.slug && x.causes[0] === e.causes[0]).slice(0, 3);
  const bornLabel = e.born ? (e.born_basis === 'launched' ? `${e.born} <span class="note">year of first launch; founding year not given</span>` : String(e.born)) : 'Not documented in our source';
  const url = ABS('/exhibit/' + e.slug + '/');
  const cod = CAUSES[e.causes[0]].label;
  const shareText = `${e.name} (${dates(e)}), cause of death: ${cod.toLowerCase()}. Exhibit ${catNo[e.slug]} at The Museum of Dead Startups`;
  const desc = `${e.name} (${dates(e)})${f ? ', raised ' + money(f.amount, f.currency) : ''}. Cause of death: ${e.cause_labels.join(', ').toLowerCase()}. ${e.obituary}`.slice(0, 300).replace(/\s+\S*$/, '') + '\u2026';
  const body = `<div class="page-head"><div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="${U('/')}">Museum</a><span aria-hidden="true">/</span><a href="${U('/causes/' + e.causes[0] + '/')}">${esc(cod)}</a><span aria-hidden="true">/</span><span aria-current="page">No. ${catNo[e.slug]}</span></nav>
<h1 class="ex-title" style="view-transition-name:ex-title">${esc(e.name)}</h1>
<div class="ex-life"><p class="d">${e.born ? `${e.born}<span class="dash" aria-hidden="true"></span><span class="vh"> to </span>${e.died}` : `<span>d.</span> ${e.died}`}</p><p class="label">${lifeWords(e)} \u00b7 ${esc(e.sector)}</p></div>${spanBar(e)}</div></div>
<div class="wrap"><div class="ex-body"><article aria-labelledby="ob-h"><h2 class="label" id="ob-h">Obituary</h2><p class="obit">${esc(e.obituary)}</p>
<figure class="lesson"><figcaption class="label ox">What it left behind</figcaption><blockquote>${esc(e.lesson)}</blockquote></figure>
<div class="share" role="group" aria-label="Share this exhibit"><a class="btn small quiet" href="https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&amp;url=${encodeURIComponent(url)}" rel="noopener" target="_blank">Share on X</a><a class="btn small quiet" href="https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}" rel="noopener" target="_blank">Share on LinkedIn</a><button class="btn small quiet" type="button" data-copy="${url}">Copy link</button></div></article>
<aside class="walllabel" aria-labelledby="wl-h"><div class="wl-top"><h2 class="label" id="wl-h">Wall label</h2><span class="label">No. ${catNo[e.slug]} of ${EX.length}</span></div><dl class="facts"><div><dt class="label">Born</dt><dd>${bornLabel}</dd></div><div><dt class="label">Died</dt><dd>${e.died}</dd></div><div><dt class="label">Sector</dt><dd>${esc(e.sector)}</dd></div><div><dt class="label">Country</dt><dd>${esc(e.country)}</dd></div>
<div><dt class="label">Cause of death</dt><dd>${e.causes.map((c) => `<a class="tag" href="${U('/causes/' + c + '/')}">${esc(CAUSES[c].label)}</a>`).join('')}</dd></div>
<div><dt class="label">Raised</dt><dd>${f ? `<strong>${money(f.amount, f.currency)}</strong><span class="note">${esc(f.label)}</span><blockquote class="quote">\u201c${esc(f.quote)}\u201d</blockquote>` : 'No figure we could verify'}</dd></div></dl>
<div class="sources"><h2 class="label">Sources</h2><ol>${e.sources.map((s) => `<li><a href="${esc(s.url)}" rel="noopener">${esc(s.title)}</a>${s.permalink ? ` (<a href="${esc(s.permalink)}" rel="noopener">revision we checked</a>)` : ''}</li>`).join('')}</ol></div></aside></div>
${related.length ? `<section class="more" aria-labelledby="rel-h"><h2 id="rel-h">Also died of <em>${esc(cod.toLowerCase())}</em></h2><ul class="cat">${related.map((x) => placard(x, 'h3')).join('')}</ul></section>` : ''}
<nav class="nextprev" aria-label="More exhibits"><a href="${U('/exhibit/' + prev.slug + '/')}"><span class="label">\u2190 No. ${catNo[prev.slug]}</span>${esc(prev.name)}</a><a href="${U('/exhibit/' + next.slug + '/')}"><span class="label">No. ${catNo[next.slug]} \u2192</span>${esc(next.name)}</a></nav></div>${shop()}`;
  const org = { '@type': 'Organization', name: e.name, ...(e.born ? { foundingDate: String(e.born) } : {}), dissolutionDate: String(e.died), ...(e.sources[0] ? { sameAs: e.sources.filter((s) => s.kind === 'wikipedia').map((s) => s.url) } : {}) };
  const jsonld = [
    { '@context': 'https://schema.org', '@type': 'Article', headline: `${e.name} (${dates(e)}): ${cod}`, description: desc, url, image: ABS('/og/' + e.slug + '.png'), about: org, isPartOf: { '@type': 'WebSite', name: cfg.siteName, url: ABS('/') }, citation: e.sources.map((s) => s.url), dateModified: data.generated },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Museum', item: ABS('/') }, { '@type': 'ListItem', position: 2, name: cod, item: ABS('/causes/' + e.causes[0] + '/') }, { '@type': 'ListItem', position: 3, name: e.name, item: url }] },
  ];
  write(`exhibit/${e.slug}/index.html`, layout({ title: `${e.name} (${dates(e)}): what killed it · The Museum of Dead Startups`, desc, pathname: `/exhibit/${e.slug}/`, body, og: `/og/${e.slug}.png`, jsonld, section: 'collection' }));
}

function causesIndex() {
  const body = `<div class="page-head"><div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="${U('/')}">Museum</a><span aria-hidden="true">/</span><span aria-current="page">Causes</span></nav><h1 class="page-title">Causes of <em>death</em></h1>
<div class="page-dek"><p class="label">Twelve ways a startup dies</p><p class="big">Every exhibit carries one or two causes, the main one first. The bars count every mention.</p></div></div></div>
<section class="wrap" aria-label="How often each cause appears">${chartHTML((k) => U('/causes/' + k + '/'))}</section>
<section class="room" aria-labelledby="toc-h"><div class="wrap"><div class="room-head rv"><div><p class="label">Index</p><h2 id="toc-h">The twelve, with warning signs</h2></div><p class="sub">Each cause has its own room, with the signs that showed up before the end and every company it took, heaviest first.</p></div>
<ol class="toc">${causeOrder.map((k, i) => `<li><a href="${U('/causes/' + k + '/')}"><span class="i" aria-hidden="true">${ROMAN[i]}</span><b>${esc(CAUSES[k].label)}</b><p>${esc(CAUSES[k].short)}</p><span class="n">${causeCount[k]} exhibits</span></a></li>`).join('')}</ol></div></section>${shop()}`;
  write('causes/index.html', layout({ title: 'The 12 causes of startup death · The Museum of Dead Startups', desc: 'How often each cause of death appears across ' + EX.length + ' failed startups, with the warning signs for each.', pathname: '/causes/', body, section: 'causes', jsonld: [{ '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Causes of death', url: ABS('/causes/') }] }));
  for (const k of causeKeys) {
    const list = EX.filter((e) => e.causes.includes(k)).sort((a, b) => (b.funding?.usd || -1) - (a.funding?.usd || -1));
    const sum = list.reduce((a, e) => a + (e.funding ? e.funding.usd : 0), 0);
    const med = median(list.filter((e) => e.born).map((e) => e.died - e.born));
    const others = causeOrder.filter((x) => x !== k);
    const b2 = `<div class="page-head"><div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="${U('/')}">Museum</a><span aria-hidden="true">/</span><a href="${U('/causes/')}">Causes</a><span aria-hidden="true">/</span><span aria-current="page">${ROMAN[causeOrder.indexOf(k)]}</span></nav><h1 class="page-title">${esc(CAUSES[k].label)}</h1>
<div class="page-dek"><p class="label">Cause of death ${ROMAN[causeOrder.indexOf(k)]} of 12</p><p class="big">${esc(CAUSES[k].short)}</p></div>
<div class="stats"><div><span class="label">Exhibits</span><b>${list.length}</b></div><div><span class="label">Main cause for</span><b>${primaryCount[k]}</b></div><div><span class="label">Capital raised</span><b>${sum ? moneyShort(sum) : '\u2014'}</b></div><div><span class="label">Median lifespan</span><b>${med != null ? med + ' yrs' : '\u2014'}</b></div></div></div></div>
<section class="room" aria-labelledby="ws-h" style="padding-top:clamp(40px,5vw,72px)"><div class="wrap"><div class="room-head rv" style="border-bottom:0;padding-bottom:0"><div><h2 id="ws-h">Warning signs</h2></div><ol class="signs">${CAUSES[k].signs.map((s) => `<li>${esc(s)}</li>`).join('')}</ol></div></div></section>
<section class="room" aria-labelledby="ex-h"><div class="wrap"><div class="room-head rv"><div><p class="label">${list.length} exhibits</p><h2 id="ex-h">Who it took</h2></div><p class="sub">Most money burned first. Companies with no verified figure come last.</p></div><ul class="cat">${list.map((x) => placard(x, 'h3')).join('')}</ul>
<div class="room-foot" style="display:block"><h2 class="label" style="margin-bottom:12px">Other causes</h2><div class="chips">${others.map((x) => `<a href="${U('/causes/' + x + '/')}">${esc(CAUSES[x].label)}<span class="c">${causeCount[x]}</span></a>`).join('')}</div></div></div></section>${shop()}`;
    write(`causes/${k}/index.html`, layout({ title: `${CAUSES[k].label}: ${list.length} startups that died this way · The Museum of Dead Startups`, desc: `${CAUSES[k].short} ${list.length} exhibits, from ${list.slice(0, 3).map((e) => e.name).join(', ')} and more, with warning signs.`, pathname: `/causes/${k}/`, body: b2, section: 'causes', jsonld: [{ '@context': 'https://schema.org', '@type': 'CollectionPage', name: CAUSES[k].label, url: ABS('/causes/' + k + '/'), mainEntity: { '@type': 'ItemList', numberOfItems: list.length, itemListElement: list.map((e, i) => ({ '@type': 'ListItem', position: i + 1, url: ABS('/exhibit/' + e.slug + '/') })) } }] }));
  }
}

function wallPage() {
  const maxL = Math.log10(heaviest[0].funding.usd), minL = 6;
  const h = (e) => (e.funding ? Math.round(178 + 120 * Math.max(0, (Math.log10(e.funding.usd) - minL) / (maxL - minL))) : 168);
  const ys = Object.keys(deathsByYear).map(Number).filter((y) => deathsByYear[y].length);
  const body = `<div class="page-head"><div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="${U('/')}">Museum</a><span aria-hidden="true">/</span><span aria-current="page">The Wall</span></nav><h1 class="page-title">The <em>wall</em></h1>
<div class="page-dek"><p class="label">${EX.length} stones \u00b7 ${Y0} to ${Y1}</p><div><p class="big">Every exhibit, by the year it closed. The taller the stone, the more money it raised.</p><nav aria-label="Jump to a year" style="margin-top:24px"><div class="chips">${ys.map((y) => `<a href="#y${y}">${y}<span class="c">${deathsByYear[y].length}</span></a>`).join('')}</div></nav></div></div></div></div>
<div class="wrap" style="padding-top:24px">${ys.map((y) => { const list = [...deathsByYear[y]].sort((a, b) => (b.funding?.usd || 0) - (a.funding?.usd || 0)); const s = list.reduce((a, e) => a + (e.funding ? e.funding.usd : 0), 0); return `<section class="yearrow" id="y${y}" aria-labelledby="yh${y}"><div class="yr-head"><h2 id="yh${y}">${y}</h2><p>${list.length} ${list.length === 1 ? 'closure' : 'closures'}${s ? ' \u00b7 ' + moneyShort(s) + ' raised' : ''}</p></div><ol class="stones">${list.map((e) => `<li><a class="stone" data-vt style="--h:${h(e)}px" href="${U('/exhibit/' + e.slug + '/')}"><span class="no">No. ${catNo[e.slug]}</span><b class="vt${e.name.length > 13 ? ' xl' : e.name.length > 9 ? ' l' : ''}">${esc(e.name).replace(/([@.])(?=\w)/g, '$1<wbr>')}</b><span class="d">${dates(e)}</span><span class="c">${esc(CAUSES[e.causes[0]].label)}</span><span class="m">${e.funding ? moneyShort(e.funding.amount, e.funding.currency) : 'Amount unknown'}</span></a></li>`).join('')}</ol></section>`; }).join('')}</div>${shop()}`;
  write('wall/index.html', layout({ title: `The wall: ${EX.length} dead startups by year of death · The Museum of Dead Startups`, desc: `A timeline of ${EX.length} failed startups from ${Y0} to ${Y1}, one stone per company, sized by the money it raised.`, pathname: '/wall/', body, section: 'wall', jsonld: [{ '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'The wall', url: ABS('/wall/'), description: `Every exhibit by year of death, ${Y0} to ${Y1}.` }] }));
}

function aboutPage() {
  const nWiki = EX.filter((e) => e.sources.some((s) => s.kind === 'wikipedia')).length;
  const body = `<div class="page-head"><div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="${U('/')}">Museum</a><span aria-hidden="true">/</span><span aria-current="page">About</span></nav><h1 class="page-title">About the <em>museum</em></h1>
<div class="page-dek"><p class="label">Method, sources, corrections</p><p class="big">How each exhibit is checked, what the money figures mean, and how to tell us we got something wrong.</p></div></div></div>
<div class="wrap"><div class="prose"><p>The Museum of Dead Startups is a small collection of ${EX.length} companies that raised money, built something and then closed. It is not here to laugh at anyone. Most of these teams were capable and worked hard. The point is to put the patterns side by side, so the next team spots them sooner.</p>
<h2>How exhibits are checked</h2><p>Each exhibit is written from a saved copy of its source. ${nWiki} rely on an English Wikipedia article pinned to a specific revision, linked on every page as \u201crevision we checked\u201d. The rest rely on court filings, regulator releases and news reports. A script confirms that every founding and closing year appears in the source next to founding or closing language, and that every funding figure appears <em>word for word</em>. That exact quote is printed on the wall label.</p>
<p>When a source gives only a launch year, the page says so. When we could not confirm a founding year, we leave it blank instead of guessing. Legal outcomes are described only in the source\u2019s own terms: \u201ccharged\u201d is not \u201cconvicted\u201d.</p>
<h2>About the money</h2><p>\u201cRaised\u201d is the largest funding figure the source states, labelled with what it covers: a single round, a running total, or \u201cmore than\u201d. It is not always lifetime funding. ${withFunding} of ${EX.length} exhibits have a figure we could verify; the others show a dash. \u201cTotal capital burned\u201d on the front page adds those figures together, and \u201cMost money burned\u201d sorts by them. British companies are listed in pounds and converted at $1.27 to the pound only for sorting and totals.</p>
<h2>Causes of death</h2><p>Each exhibit carries one or two of twelve causes, the main one first. These are editorial judgements drawn from the source, not findings of fact. <a href="${U('/causes/')}">See all twelve</a>.</p>
<h2>Corrections</h2><p>Found an error? <a href="${cfg.repoUrl}/issues">Open an issue on GitHub</a> with a source and we will fix it. The full dataset lives in the repository as <code>data/exhibits.json</code>.</p>
<h2>Licence</h2><p>The code is MIT licensed. Summaries draw on Wikipedia text, available under CC BY-SA 4.0, and every page links its sources.</p></div></div>${shop()}`;
  write('about/index.html', layout({ title: 'About & method · The Museum of Dead Startups', desc: 'How the Museum of Dead Startups checks every year and funding figure against a pinned source.', pathname: '/about/', body, section: 'about', jsonld: [{ '@context': 'https://schema.org', '@type': 'AboutPage', name: 'About the museum', url: ABS('/about/') }] }));
}

function randomPage() {
  const slugs = JSON.stringify(EX.map((e) => e.slug));
  const body = `<div class="page-head"><div class="wrap"><h1 class="page-title" style="font-size:clamp(44px,7vw,96px)">Picking an exhibit\u2026</h1><p style="margin:24px 0 80px"><a class="textlink" href="${U('/')}">Back to the collection</a></p></div></div><script>const s=${slugs};location.replace(${JSON.stringify(U('/exhibit/'))}+s[Math.floor(Math.random()*s.length)]+'/')</script>`;
  write('random/index.html', layout({ title: 'Random exhibit · The Museum of Dead Startups', desc: 'Jump to a random dead startup.', pathname: '/random/', body, extraHead: '<meta name="robots" content="noindex">' }));
}

function notFound() {
  write('404.html', layout({ title: 'Not found · The Museum of Dead Startups', desc: 'This page is not in the collection.', pathname: '/404.html', body: `<div class="page-head"><div class="wrap"><p class="label">Error 404</p><h1 class="page-title">This page never <em>launched.</em></h1><div class="page-dek"><p class="label">Not in the catalogue</p><div><p class="big">Whatever was here either moved or was never built.</p><div class="actions"><a class="btn" href="${U('/')}">Back to the collection</a><a class="btn quiet" href="${U('/random/')}">Random exhibit</a></div></div></div><div style="height:64px"></div></div></div>`, extraHead: '<meta name="robots" content="noindex">' }));
}

function sitemap() {
  const urls = ['/', '/wall/', '/causes/', '/about/', ...causeKeys.map((k) => `/causes/${k}/`), ...EX.map((e) => `/exhibit/${e.slug}/`)];
  write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `<url><loc>${ABS(u)}</loc><lastmod>${data.generated}</lastmod></url>`).join('\n')}\n</urlset>\n`);
  write('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${ABS('/sitemap.xml')}\n`);
}

// ---------- OG images ----------
const FONTS = ['BodoniModa-Display.ttf', 'BodoniModa-DisplayItalic.ttf', 'SchibstedGrotesk-Regular.ttf', 'SchibstedGrotesk-Medium.ttf'].map((f) => path.join(ROOT, 'assets/fonts', f));
function wrapText(text, maxChars) {
  const words = text.split(' '); const lines = []; let cur = '';
  for (const w of words) { if ((cur + ' ' + w).trim().length > maxChars) { lines.push(cur.trim()); cur = w; } else cur += ' ' + w; }
  if (cur.trim()) lines.push(cur.trim());
  return lines;
}
function ogSVG({ title, italic, line2, k1, v1, k2, v2, tag }) {
  const size = title.length > 26 ? 92 : title.length > 15 ? 112 : 150;
  const tl = wrapText(title, title.length > 26 ? 20 : 30).slice(0, 2);
  const y0 = tl.length > 1 ? 255 : 330;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<rect width="1200" height="630" fill="#f1ece2"/><rect x="0" y="0" width="1200" height="10" fill="#7b1e1a"/>
<text x="72" y="92" font-family="Schibsted Grotesk" font-weight="500" font-size="21" letter-spacing="3.5" fill="#17150f">THE MUSEUM OF DEAD STARTUPS</text>
<text x="1128" y="92" text-anchor="end" font-family="Schibsted Grotesk" font-weight="500" font-size="21" letter-spacing="3.5" fill="#7b1e1a">${esc(tag.toUpperCase())}</text>
<line x1="72" y1="120" x2="1128" y2="120" stroke="#17150f" stroke-width="2"/>
${italic ? `<text x="66" y="248" font-family="Bodoni Moda" font-size="112" letter-spacing="-3" fill="#17150f">${esc(title)}</text><text x="66" y="360" font-family="Bodoni Moda" font-style="italic" font-size="112" letter-spacing="-3" fill="#7b1e1a">${esc(italic)}</text>` : tl.map((l, i) => `<text x="66" y="${y0 + i * size * 0.92}" font-family="Bodoni Moda" font-size="${size}" letter-spacing="-3" fill="#17150f">${esc(l)}</text>`).join('')}
<text x="72" y="${italic ? 442 : tl.length > 1 ? 450 : 420}" font-family="Bodoni Moda" font-style="italic" font-size="44" fill="#37332b">${esc(line2)}</text>
<line x1="72" y1="490" x2="1128" y2="490" stroke="#17150f" stroke-width="2"/>
<text x="72" y="532" font-family="Schibsted Grotesk" font-weight="500" font-size="17" letter-spacing="3" fill="#5b554a">${esc(k1.toUpperCase())}</text>
<text x="72" y="570" font-family="Schibsted Grotesk" font-weight="500" font-size="30" fill="#7b1e1a">${esc(v1)}</text>
${k2 ? `<text x="640" y="532" font-family="Schibsted Grotesk" font-weight="500" font-size="17" letter-spacing="3" fill="#5b554a">${esc(k2.toUpperCase())}</text><text x="640" y="570" font-family="Schibsted Grotesk" font-weight="500" font-size="30" fill="#17150f">${esc(v2)}</text>` : ''}</svg>`;
}
function renderOG(name, svg) {
  const png = new Resvg(svg, { font: { fontFiles: FONTS, loadSystemFonts: false, defaultFontFamily: 'Schibsted Grotesk' }, fitTo: { mode: 'width', value: 1200 } }).render().asPng();
  write('og/' + name + '.png', png);
}
function ogImages() {
  renderOG('default', ogSVG({ title: 'Here lie', italic: `${EX.length} startups.`, line2: `What they built, what they raised, what killed them`, k1: 'Total capital burned', v1: usdFmt(totalUSD), k2: 'Causes of death', v2: '12, every figure sourced', tag: 'Permanent collection' }));
  for (const e of EX) {
    const f = e.funding;
    renderOG(e.slug, ogSVG({ title: e.name, line2: `${dates(e)} \u00b7 ${e.sector}`, k1: 'Cause of death', v1: CAUSES[e.causes[0]].label, k2: 'Raised', v2: f ? money(f.amount, f.currency) : 'Not documented', tag: 'Exhibit No. ' + catNo[e.slug] }));
  }
}

// ---------- build ----------
fs.rmSync(OUT, { recursive: true, force: true });
fs.cpSync(path.join(HERE, 'public'), OUT, { recursive: true });
indexPage(); EX.forEach(exhibitPage); causesIndex(); wallPage(); aboutPage(); randomPage(); notFound(); sitemap();
if (!process.env.SKIP_OG) ogImages();
fs.writeFileSync(path.join(OUT, '.nojekyll'), '');
console.log(`built ${EX.length} exhibits -> ${OUT} (base ${B || '/'})`);
