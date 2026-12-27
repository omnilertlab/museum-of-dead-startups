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
const dates = (e) => (e.born ? e.born + '\u2013' + e.died : 'd. ' + e.died);
const decade = (y) => Math.floor(y / 10) * 10 + 's';
function bucket(e) {
  if (!e.funding) return 'unknown';
  const v = e.funding.usd;
  if (v >= 1e9) return '1b';
  if (v >= 1e8) return '100m';
  if (v >= 1e7) return '10m';
  return 'small';
}
const BUCKETS = { '1b': '$1 billion +', '100m': '$100M \u2013 $1B', '10m': '$10M \u2013 $100M', small: 'Under $10M', unknown: 'Not documented' };
const sectors = [...new Set(EX.map((e) => e.sector))].sort();
const decades = [...new Set(EX.map((e) => decade(e.died)))].sort();
const causeKeys = Object.keys(CAUSES);
const causeCount = Object.fromEntries(causeKeys.map((k) => [k, EX.filter((e) => e.causes.includes(k)).length]));
const causeOrder = [...causeKeys].sort((a, b) => causeCount[b] - causeCount[a]);
const primaryCount = Object.fromEntries(causeKeys.map((k) => [k, EX.filter((e) => e.causes[0] === k).length]));
const totalUSD = EX.reduce((a, e) => a + (e.funding ? e.funding.usd : 0), 0);
const withFunding = EX.filter((e) => e.funding).length;
const bySlug = Object.fromEntries(EX.map((e) => [e.slug, e]));

// ---------- CSS ----------
const CSS = `@font-face{font-family:"Instrument Serif";src:url(${U('/fonts/InstrumentSerif-Regular.woff2')}) format("woff2");font-display:swap}
@font-face{font-family:"Instrument Serif";font-style:italic;src:url(${U('/fonts/InstrumentSerif-Italic.woff2')}) format("woff2");font-display:swap}
@font-face{font-family:"Plex Mono";src:url(${U('/fonts/IBMPlexMono-Regular.woff2')}) format("woff2");font-display:swap}
:root{--paper:#f3efe6;--card:#faf8f3;--ink:#1c1a16;--muted:#5f5a50;--line:#d9d2c3;--accent:#8a2f22;--accent-soft:#efe1d9;--serif:"Instrument Serif",Georgia,"Times New Roman",serif;--sans:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;--mono:"Plex Mono",ui-monospace,SFMono-Regular,Menlo,monospace}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--paper);color:var(--ink);font:17px/1.6 var(--sans)}
a{color:inherit;text-decoration-thickness:1px;text-underline-offset:3px}a:hover{color:var(--accent)}
:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
.wrap{max-width:1180px;margin:0 auto;padding:0 24px}
.skip{position:absolute;left:-999px}.skip:focus{left:12px;top:12px;background:#fff;padding:8px;z-index:9}
header.site{border-bottom:1px solid var(--line)}
header.site .wrap{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:64px;flex-wrap:wrap}
.brand{font-family:var(--serif);font-size:24px;text-decoration:none;letter-spacing:.01em}
nav.top a{font:13px var(--mono);text-transform:uppercase;letter-spacing:.08em;text-decoration:none;margin-left:20px;color:var(--muted)}
nav.top a:hover{color:var(--accent)}nav.top a:first-child{margin-left:0}
.eyebrow{font:12px/1.4 var(--mono);text-transform:uppercase;letter-spacing:.14em;color:var(--muted);margin:0 0 12px}
h1,h2,h3{font-family:var(--serif);font-weight:400;line-height:1.05;margin:0}
.hero{padding:72px 0 48px;border-bottom:1px solid var(--line)}
.hero .wrap{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:56px;align-items:end}.heavy{border-top:1px solid var(--ink)}.heavy a{display:grid;grid-template-columns:1fr auto;gap:12px;padding:12px 0;border-bottom:1px solid var(--line);text-decoration:none}.heavy b{font:400 24px/1.1 var(--serif)}.heavy span{font:13px var(--mono);color:var(--muted);align-self:center}.heavy small{grid-column:1/-1;font:12px var(--mono);color:var(--accent);text-transform:uppercase;letter-spacing:.06em;margin-top:-6px}
.hero h1{font-size:clamp(46px,8vw,104px);letter-spacing:-.01em;max-width:14ch}
.hero h1 em{color:var(--accent)}
.hero p.lede{font-size:20px;max-width:46ch;color:var(--muted);margin:24px 0 0}
.stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1px;background:var(--line);border:1px solid var(--line);margin-top:40px;max-width:760px}
.stats div{background:var(--paper);padding:16px 18px}.stats b{display:block;font:400 34px/1.1 var(--serif)}.stats span{font:12px var(--mono);color:var(--muted);text-transform:uppercase;letter-spacing:.08em}
section{padding:56px 0}
section h2{font-size:clamp(32px,4.5vw,48px);margin-bottom:8px}
.sub{color:var(--muted);margin:0 0 28px;max-width:60ch}
.chart{display:grid;gap:10px;max-width:860px}
.bar{display:grid;grid-template-columns:200px 1fr 40px;align-items:center;gap:14px;text-decoration:none}
.bar .lbl{font-size:15px}.bar .n{font:14px var(--mono);text-align:right;color:var(--muted)}
.bar .track{height:14px;background:var(--accent-soft);position:relative}
.bar .fill{position:absolute;inset:0 auto 0 0;background:var(--accent)}
.bar:hover .lbl{color:var(--accent)}
.controls{display:grid;grid-template-columns:repeat(5,minmax(0,1fr)) auto;gap:12px;align-items:end;padding:18px;border:1px solid var(--line);background:var(--card);position:sticky;top:0;z-index:2}
.controls label{font:11px var(--mono);text-transform:uppercase;letter-spacing:.1em;color:var(--muted);display:block}
.controls select{width:100%;margin-top:6px;font:15px var(--sans);padding:9px 10px;border:1px solid var(--line);background:#fff;color:var(--ink);border-radius:0;min-height:44px}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:10px 18px;border:1px solid var(--ink);background:var(--ink);color:var(--paper);font:13px var(--mono);text-transform:uppercase;letter-spacing:.08em;text-decoration:none;cursor:pointer;border-radius:0}
.btn:hover{background:var(--accent);border-color:var(--accent);color:#fff}
.btn.ghost{background:transparent;color:var(--ink)}.btn.ghost:hover{color:#fff}
.count{font:13px var(--mono);color:var(--muted);margin:18px 0}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:18px;list-style:none;padding:0;margin:0}
.placard{display:flex;flex-direction:column;height:100%;background:var(--card);border:1px solid var(--line);padding:22px 22px 18px;text-decoration:none;transition:transform .15s,border-color .15s}
.placard:hover{border-color:var(--ink);transform:translateY(-2px);color:inherit}
.placard .d{font:13px var(--mono);color:var(--muted)}
.placard .pt{font:400 31px/1.05 var(--serif);margin:10px 0 6px}
.placard .meta{font-size:14px;color:var(--muted)}
.placard .cod{margin-top:auto;padding-top:16px;display:flex;justify-content:space-between;gap:8px;font:12px var(--mono);text-transform:uppercase;letter-spacing:.06em;border-top:1px dashed var(--line);margin-top:18px}
.placard .cod .c{color:var(--accent)}
.hidden{display:none!important}
.cta{border:1px solid var(--ink);background:var(--ink);color:var(--paper);padding:40px;display:grid;grid-template-columns:1.4fr 1fr;gap:32px;align-items:center}
.cta h2{font-size:clamp(30px,4vw,44px)}.cta p{color:#cfc8b8;margin:12px 0 0}
.cta .btn{background:var(--paper);color:var(--ink);border-color:var(--paper)}.cta .btn:hover{background:var(--accent);border-color:var(--accent);color:#fff}
.cta .price{font:13px var(--mono);color:#cfc8b8;margin-top:10px}
footer.site{border-top:1px solid var(--line);padding:40px 0 56px;color:var(--muted);font-size:14px}
footer.site .wrap{display:flex;justify-content:space-between;gap:24px;flex-wrap:wrap}
/* exhibit page */
.ex-head{padding:56px 0 32px;border-bottom:1px solid var(--line)}
.crumbs{font:12px var(--mono);text-transform:uppercase;letter-spacing:.1em;color:var(--muted)}
.crumbs a{text-decoration:none}
.ex-head h1{font-size:clamp(52px,9vw,120px);margin:18px 0 8px;letter-spacing:-.01em}
.ex-head .life{font:400 clamp(24px,3vw,34px) var(--serif);font-style:italic;color:var(--muted)}
.ex-body{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:56px;padding:48px 0}
.ex-body .obit{font:400 clamp(24px,2.6vw,30px)/1.35 var(--serif)}
.lesson{margin-top:36px;padding:24px 26px;border-left:3px solid var(--accent);background:var(--card)}
.lesson p{margin:0;font-size:18px}.lesson p.eyebrow{margin-bottom:8px;font-size:12px}
dl.facts{margin:0;border-top:1px solid var(--ink)}
dl.facts div{display:grid;grid-template-columns:120px 1fr;gap:12px;padding:12px 0;border-bottom:1px solid var(--line)}
dl.facts dt{font:12px var(--mono);text-transform:uppercase;letter-spacing:.08em;color:var(--muted);padding-top:3px}
dl.facts dd{margin:0}
.tag{display:inline-block;font:12px var(--mono);text-transform:uppercase;letter-spacing:.06em;border:1px solid var(--accent);color:var(--accent);padding:3px 8px;margin:0 6px 6px 0;text-decoration:none}
.tag:hover{background:var(--accent);color:#fff}
blockquote.q{margin:14px 0 0;padding:0;font-style:italic;color:var(--muted);font-size:15px}
.sources ol{padding-left:20px;margin:8px 0 0;font-size:14px}.sources li{margin-bottom:6px;overflow-wrap:anywhere}
.share{display:flex;gap:10px;flex-wrap:wrap;margin-top:28px}
.share .btn{min-height:40px;padding:8px 14px;font-size:12px}
.nextprev{display:flex;justify-content:space-between;gap:16px;border-top:1px solid var(--line);padding:24px 0;font-family:var(--serif);font-size:24px}
.nextprev a{text-decoration:none}.nextprev small{display:block;font:11px var(--mono);text-transform:uppercase;letter-spacing:.1em;color:var(--muted)}
.prose{max-width:68ch}.prose h2{font-size:36px;margin:40px 0 10px}.prose p,.prose li{font-size:18px}
@media (max-width:900px){.hero .wrap{grid-template-columns:1fr;gap:36px}.controls{grid-template-columns:1fr 1fr;position:static}.controls .actions{grid-column:1/-1}.ex-body{grid-template-columns:1fr;gap:32px}.cta{grid-template-columns:1fr;padding:28px}.bar{grid-template-columns:140px 1fr 32px}.bar .lbl{font-size:14px}}
@media (max-width:520px){.wrap{padding:0 18px}.hero{padding:44px 0 32px}.stats{grid-template-columns:1fr 1fr 1fr}.stats b{font-size:26px}.stats div{padding:12px}nav.top a{margin-left:14px}.bar{grid-template-columns:118px 1fr 28px;gap:10px}.controls{padding:14px}.placard{padding:16px 18px 14px}.placard .pt{font-size:26px;margin:6px 0 4px}.placard .cod{margin-top:12px;padding-top:10px}.grid{gap:12px}.nextprev{font-size:19px}}
@media (prefers-reduced-motion:reduce){.placard{transition:none}}`;

// ---------- layout ----------
function layout({ title, desc, pathname, body, og, jsonld, extraHead = '' }) {
  const canonical = ABS(pathname);
  const ogImg = ABS(og || '/og/default.png');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${canonical}">
<meta property="og:type" content="${pathname.startsWith('/exhibit/') ? 'article' : 'website'}"><meta property="og:site_name" content="${esc(cfg.siteName)}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${canonical}"><meta property="og:image" content="${ogImg}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${ogImg}">
<meta name="theme-color" content="#f3efe6"><link rel="icon" href="${U('/favicon.svg')}" type="image/svg+xml">
<link rel="preload" href="${U('/fonts/InstrumentSerif-Regular.woff2')}" as="font" type="font/woff2" crossorigin>
<style>${CSS}</style>${extraHead}
${(jsonld || []).map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`).join('')}
</head><body><a class="skip" href="#main">Skip to content</a>
<header class="site"><div class="wrap"><a class="brand" href="${U('/')}">The Museum of Dead Startups</a><nav class="top" aria-label="Main"><a href="${U('/#collection')}">Collection</a><a href="${U('/causes/')}">Causes</a><a href="${U('/about/')}">About</a></nav></div></header>
<main id="main">${body}</main>
<footer class="site"><div class="wrap"><div>The Museum of Dead Startups. ${EX.length} exhibits, each sourced. Text CC BY-SA 4.0 where drawn from Wikipedia.</div><div><a href="${U('/about/')}">Method &amp; sources</a> · <a href="${cfg.repoUrl}">Code</a> · <a href="${U('/sitemap.xml')}">Sitemap</a></div></div></footer>
</body></html>`;
}

const cta = () => `<section aria-labelledby="guide-h"><div class="wrap"><div class="cta"><div><p class="eyebrow" style="color:#cfc8b8">From the museum shop</p><h2 id="guide-h">${esc(cfg.guide.title)}</h2><p>${esc(cfg.guide.blurb)}</p></div><div><a class="btn" href="${esc(cfg.guide.url)}" rel="noopener">Get the field guide</a><div class="price">${esc(cfg.guide.price)} · instant PDF download</div></div></div></div></section>`;

function placard(e, tag = 'h3') {
  const f = e.funding;
  return `<li data-cause="${e.causes.join(' ')}" data-sector="${esc(e.sector)}" data-decade="${decade(e.died)}" data-fund="${bucket(e)}" data-usd="${f ? f.usd : -1}" data-died="${e.died}" data-born="${e.born || ''}" data-name="${esc(e.name.toLowerCase())}"><a class="placard" href="${U('/exhibit/' + e.slug + '/')}"><span class="d">${dates(e)}</span><${tag} class="pt">${esc(e.name)}</${tag}><span class="meta">${esc(e.sector)} · ${esc(e.country)}</span><span class="cod"><span class="c">${esc(CAUSES[e.causes[0]].label)}</span><span>${f ? moneyShort(f.amount, f.currency) : '\u2014'}</span></span></a></li>`;
}

function chartHTML(linkBase) {
  const max = Math.max(...Object.values(causeCount));
  return `<div class="chart" role="list">${causeOrder.map((k) => `<a class="bar" role="listitem" href="${linkBase(k)}" aria-label="${esc(CAUSES[k].label)}: ${causeCount[k]} exhibits"><span class="lbl">${esc(CAUSES[k].label)}</span><span class="track"><span class="fill" style="width:${((causeCount[k] / max) * 100).toFixed(1)}%"></span></span><span class="n">${causeCount[k]}</span></a>`).join('')}</div>`;
}

// ---------- pages ----------
function write(rel, html) {
  const p = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, html);
}

function indexPage() {
  const opts = (arr, lab = (x) => x) => arr.map((x) => `<option value="${esc(x)}">${esc(lab(x))}</option>`).join('');
  const body = `<div class="hero"><div class="wrap"><div><p class="eyebrow">Permanent collection · ${EX.length} exhibits</p><h1>Every startup here is <em>dead.</em></h1><p class="lede">What they built, how much they raised, what killed them, and the one lesson each left behind. Every year and every dollar figure is traced to a source.</p>
<div class="stats"><div><b>${EX.length}</b><span>Exhibits</span></div><div><b>$${Math.round(totalUSD / 1e9)}B+</b><span>Documented funding</span></div><div><b>12</b><span>Causes of death</span></div></div></div>
<aside aria-labelledby="heavy-h"><p class="eyebrow" id="heavy-h">The heaviest exhibits</p><div class="heavy">${[...EX].filter((e) => e.funding).sort((a, b) => b.funding.usd - a.funding.usd).slice(0, 5).map((e) => `<a href="${U('/exhibit/' + e.slug + '/')}"><b>${esc(e.name)}</b><span>${moneyShort(e.funding.amount, e.funding.currency)}</span><small>${esc(CAUSES[e.causes[0]].label)} · ${e.died}</small></a>`).join('')}</div><p style="margin-top:14px"><a class="btn ghost" href="${U('/?sort=burned#collection')}">See most money burned</a></p></aside></div></div>
<section aria-labelledby="cod-h"><div class="wrap"><p class="eyebrow">Room I</p><h2 id="cod-h">Causes of death</h2><p class="sub">How often each cause appears across the collection. Most companies had more than one, so the bars add up to more than ${EX.length}.</p>${chartHTML((k) => U('/?cause=' + k + '#collection'))}</div></section>
<section id="collection" aria-labelledby="col-h" style="padding-top:8px"><div class="wrap"><p class="eyebrow">Room II</p><h2 id="col-h">The collection</h2><p class="sub">Filter by cause, sector, decade of death or money raised. "Most money burned" ranks by the largest documented funding figure for each company.</p>
<form class="controls" id="filters" onsubmit="return false"><div><label for="f-cause">Cause</label><select id="f-cause" name="cause"><option value="">All causes</option>${opts(causeOrder, (k) => CAUSES[k].label)}</select></div>
<div><label for="f-sector">Sector</label><select id="f-sector" name="sector"><option value="">All sectors</option>${opts(sectors)}</select></div>
<div><label for="f-decade">Died in</label><select id="f-decade" name="decade"><option value="">Any decade</option>${opts(decades)}</select></div>
<div><label for="f-fund">Raised</label><select id="f-fund" name="fund"><option value="">Any amount</option>${opts(Object.keys(BUCKETS), (k) => BUCKETS[k])}</select></div>
<div><label for="f-sort">Sort</label><select id="f-sort" name="sort"><option value="name">A to Z</option><option value="burned">Most money burned</option><option value="recent">Most recently died</option><option value="oldest">Longest ago</option><option value="short">Shortest life</option></select></div>
<div class="actions"><a class="btn" id="random" href="${U('/random/')}">Random exhibit</a></div></form>
<p class="count" id="count" aria-live="polite">Showing all ${EX.length} exhibits</p>
<ul class="grid" id="grid">${EX.map(placard).join('')}</ul></div></section>${cta()}
<script>${CLIENT_JS}</script>`;
  const jsonld = [
    { '@context': 'https://schema.org', '@type': 'WebSite', name: cfg.siteName, url: ABS('/'), description: cfg.description },
    { '@context': 'https://schema.org', '@type': 'CollectionPage', name: cfg.siteName, url: ABS('/'), mainEntity: { '@type': 'ItemList', numberOfItems: EX.length, itemListElement: EX.map((e, i) => ({ '@type': 'ListItem', position: i + 1, url: ABS('/exhibit/' + e.slug + '/'), name: e.name })) } },
  ];
  write('index.html', layout({ title: 'The Museum of Dead Startups: ' + EX.length + ' failed startups and what killed them', desc: cfg.description, pathname: '/', body, jsonld }));
}

const CLIENT_JS = `(()=>{const g=document.getElementById('grid'),items=[...g.children],f=document.getElementById('filters'),c=document.getElementById('count'),total=items.length;
const sel=n=>f.elements[n];const P=new URLSearchParams(location.search);['cause','sector','decade','fund','sort'].forEach(k=>{if(P.get(k))sel(k).value=P.get(k)});
const cmp={name:(a,b)=>a.dataset.name.localeCompare(b.dataset.name),burned:(a,b)=>b.dataset.usd-a.dataset.usd||cmp.name(a,b),recent:(a,b)=>b.dataset.died-a.dataset.died||cmp.name(a,b),oldest:(a,b)=>a.dataset.died-b.dataset.died||cmp.name(a,b),short:(a,b)=>{const l=x=>x.dataset.born?x.dataset.died-x.dataset.born:999;return l(a)-l(b)||cmp.name(a,b)}};
function run(push){const v=k=>sel(k).value;let n=0;items.forEach(li=>{const ok=(!v('cause')||li.dataset.cause.split(' ').includes(v('cause')))&&(!v('sector')||li.dataset.sector===v('sector'))&&(!v('decade')||li.dataset.decade===v('decade'))&&(!v('fund')||li.dataset.fund===v('fund'));li.classList.toggle('hidden',!ok);if(ok)n++});
items.slice().sort(cmp[v('sort')]||cmp.name).forEach(li=>g.appendChild(li));c.textContent=n===total?'Showing all '+total+' exhibits':'Showing '+n+' of '+total+' exhibits';
if(push){const q=new URLSearchParams();['cause','sector','decade','fund','sort'].forEach(k=>{const x=v(k);if(x&&!(k==='sort'&&x==='name'))q.set(k,x)});history.replaceState(null,'',location.pathname+(q.toString()?'?'+q:'')+location.hash)}}
f.addEventListener('change',()=>run(true));run(false);
document.getElementById('random').addEventListener('click',e=>{const vis=items.filter(li=>!li.classList.contains('hidden'));if(!vis.length)return;e.preventDefault();location.href=vis[Math.floor(Math.random()*vis.length)].querySelector('a').href});})();`;

function exhibitPage(e, i) {
  const f = e.funding;
  const prev = EX[(i - 1 + EX.length) % EX.length], next = EX[(i + 1) % EX.length];
  const related = EX.filter((x) => x.slug !== e.slug && x.causes[0] === e.causes[0]).slice(0, 3);
  const life = e.born ? `${e.died - e.born <= 0 ? 'under a year' : e.died - e.born + (e.died - e.born === 1 ? ' year' : ' years')}` : null;
  const bornLabel = e.born ? (e.born_basis === 'launched' ? `${e.born} (first launched)` : String(e.born)) : 'Not documented in our source';
  const url = ABS('/exhibit/' + e.slug + '/');
  const shareText = `${e.name} (${dates(e)}): ${CAUSES[e.causes[0]].label.toLowerCase()}. From The Museum of Dead Startups`;
  const desc = `${e.name} (${dates(e)})${f ? ', raised ' + money(f.amount, f.currency) : ''}. Cause of death: ${e.cause_labels.join(', ').toLowerCase()}. ${e.obituary}`.slice(0, 300).replace(/\s+\S*$/, '') + '\u2026';
  const body = `<div class="ex-head"><div class="wrap"><div class="crumbs"><a href="${U('/')}">Museum</a> / <a href="${U('/causes/' + e.causes[0] + '/')}">${esc(CAUSES[e.causes[0]].label)}</a> / Exhibit</div>
<h1>${esc(e.name)}</h1><div class="life">${dates(e)}${life ? ' · lived ' + life : ''}</div></div></div>
<div class="wrap"><div class="ex-body"><article><p class="eyebrow">Obituary</p><p class="obit">${esc(e.obituary)}</p>
<div class="lesson"><p class="eyebrow">The lesson</p><p>${esc(e.lesson)}</p></div>
<div class="share" aria-label="Share"><a class="btn ghost" href="https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&amp;url=${encodeURIComponent(url)}" rel="noopener" target="_blank">Share on X</a><a class="btn ghost" href="https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}" rel="noopener" target="_blank">LinkedIn</a><button class="btn ghost" type="button" data-copy="${url}">Copy link</button><a class="btn ghost" href="${U('/random/')}">Random exhibit</a></div></article>
<aside><dl class="facts"><div><dt>Born</dt><dd>${bornLabel}</dd></div><div><dt>Died</dt><dd>${e.died}</dd></div><div><dt>Sector</dt><dd>${esc(e.sector)}</dd></div><div><dt>Country</dt><dd>${esc(e.country)}</dd></div>
<div><dt>Cause</dt><dd>${e.causes.map((c) => `<a class="tag" href="${U('/causes/' + c + '/')}">${esc(CAUSES[c].label)}</a>`).join('')}</dd></div>
<div><dt>Raised</dt><dd>${f ? `<strong>${money(f.amount, f.currency)}</strong> <span style="color:var(--muted)">(${esc(f.label)})</span><blockquote class="q">\u201c${esc(f.quote)}\u201d</blockquote>` : 'No figure we could verify'}</dd></div></dl>
<div class="sources" style="margin-top:24px"><p class="eyebrow">Sources</p><ol>${e.sources.map((s) => `<li><a href="${esc(s.url)}" rel="noopener">${esc(s.title)}</a>${s.permalink ? ` (<a href="${esc(s.permalink)}" rel="noopener">revision checked</a>)` : ''}</li>`).join('')}</ol></div></aside></div>
${related.length ? `<section style="padding:24px 0 40px"><p class="eyebrow">Same cause of death</p><ul class="grid">${related.map((x) => placard(x, 'h2')).join('')}</ul></section>` : ''}
<nav class="nextprev" aria-label="More exhibits"><a href="${U('/exhibit/' + prev.slug + '/')}"><small>\u2190 Previous</small>${esc(prev.name)}</a><a style="text-align:right" href="${U('/exhibit/' + next.slug + '/')}"><small>Next \u2192</small>${esc(next.name)}</a></nav></div>${cta()}
<script>document.querySelectorAll('[data-copy]').forEach(b=>b.addEventListener('click',()=>{navigator.clipboard&&navigator.clipboard.writeText(b.dataset.copy).then(()=>{b.textContent='Copied'})}))</script>`;
  const org = { '@type': 'Organization', name: e.name, ...(e.born ? { foundingDate: String(e.born) } : {}), dissolutionDate: String(e.died), ...(e.sources[0] ? { sameAs: e.sources.filter((s) => s.kind === 'wikipedia').map((s) => s.url) } : {}) };
  const jsonld = [
    { '@context': 'https://schema.org', '@type': 'Article', headline: `${e.name} (${dates(e)}): ${CAUSES[e.causes[0]].label}`, description: desc, url, image: ABS('/og/' + e.slug + '.png'), about: org, isPartOf: { '@type': 'WebSite', name: cfg.siteName, url: ABS('/') }, citation: e.sources.map((s) => s.url), dateModified: data.generated },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Museum', item: ABS('/') }, { '@type': 'ListItem', position: 2, name: CAUSES[e.causes[0]].label, item: ABS('/causes/' + e.causes[0] + '/') }, { '@type': 'ListItem', position: 3, name: e.name, item: url }] },
  ];
  write(`exhibit/${e.slug}/index.html`, layout({ title: `${e.name} (${dates(e)}): what killed it · The Museum of Dead Startups`, desc, pathname: `/exhibit/${e.slug}/`, body, og: `/og/${e.slug}.png`, jsonld }));
}

function causesIndex() {
  const body = `<div class="ex-head"><div class="wrap"><div class="crumbs"><a href="${U('/')}">Museum</a> / Causes</div><h1>Causes of death</h1><div class="life">Twelve ways a startup dies</div></div></div>
<section><div class="wrap">${chartHTML((k) => U('/causes/' + k + '/'))}<div class="grid" style="margin-top:48px">${causeOrder.map((k) => `<a class="placard" href="${U('/causes/' + k + '/')}"><span class="d">${causeCount[k]} exhibits</span><h2 class="pt">${esc(CAUSES[k].label)}</h2><span class="meta">${esc(CAUSES[k].short)}</span></a>`).join('')}</div></div></section>${cta()}`;
  write('causes/index.html', layout({ title: 'The 12 causes of startup death · The Museum of Dead Startups', desc: 'How often each cause of death appears across ' + EX.length + ' failed startups, with the warning signs for each.', pathname: '/causes/', body, jsonld: [{ '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Causes of death', url: ABS('/causes/') }] }));
  for (const k of causeKeys) {
    const list = EX.filter((e) => e.causes.includes(k)).sort((a, b) => (b.funding?.usd || -1) - (a.funding?.usd || -1));
    const b2 = `<div class="ex-head"><div class="wrap"><div class="crumbs"><a href="${U('/')}">Museum</a> / <a href="${U('/causes/')}">Causes</a></div><h1>${esc(CAUSES[k].label)}</h1><div class="life">${list.length} exhibits · primary cause for ${primaryCount[k]}</div></div></div>
<section><div class="wrap"><div class="ex-body" style="padding:0 0 40px"><div><p class="obit" style="font:400 28px/1.35 var(--serif)">${esc(CAUSES[k].short)}</p></div><div><p class="eyebrow">Warning signs</p><ul>${CAUSES[k].signs.map((s) => `<li>${esc(s)}</li>`).join('')}</ul></div></div>
<p class="eyebrow">Exhibits, most money burned first</p><ul class="grid">${list.map((x) => placard(x, 'h2')).join('')}</ul></div></section>${cta()}`;
    write(`causes/${k}/index.html`, layout({ title: `${CAUSES[k].label}: ${list.length} startups that died this way · The Museum of Dead Startups`, desc: `${CAUSES[k].short} ${list.length} exhibits, from ${list.slice(0, 3).map((e) => e.name).join(', ')} and more, with warning signs.`, pathname: `/causes/${k}/`, body: b2, jsonld: [{ '@context': 'https://schema.org', '@type': 'CollectionPage', name: CAUSES[k].label, url: ABS('/causes/' + k + '/'), mainEntity: { '@type': 'ItemList', numberOfItems: list.length, itemListElement: list.map((e, i) => ({ '@type': 'ListItem', position: i + 1, url: ABS('/exhibit/' + e.slug + '/') })) } }] }));
  }
}

function aboutPage() {
  const nWiki = EX.filter((e) => e.sources.some((s) => s.kind === 'wikipedia')).length;
  const body = `<div class="ex-head"><div class="wrap"><div class="crumbs"><a href="${U('/')}">Museum</a> / About</div><h1>About the museum</h1><div class="life">Method, sources and corrections</div></div></div>
<section><div class="wrap prose"><p>The Museum of Dead Startups is a small, quiet collection of ${EX.length} companies that raised money, built something, and then stopped. It is not here to mock anyone. Most of these teams were smart and worked hard. The point is to make the patterns visible, so the next team can see them earlier.</p>
<h2>How exhibits are checked</h2><p>Each exhibit is built from a pinned copy of its source text. ${nWiki} exhibits rely on an English Wikipedia article saved at a specific revision (linked on each page as "revision checked"); a few rely on court filings, regulator releases and news reports. A script checks that every birth and death year appears in the source next to founding or closing language, and that every funding figure appears <em>word for word</em> in the source. The exact quote is shown on each page.</p>
<p>Where the source gives only a launch year rather than a founding year, the page says "first launched". Where we could not verify a founding year, we leave it blank rather than guess. Legal outcomes are described only as the source describes them: "charged" is not "convicted".</p>
<h2>About the money</h2><p>"Raised" is the largest funding figure the source states, labelled with what it covers (a single round, a total, or "more than"). It is not always lifetime funding. ${withFunding} of ${EX.length} exhibits have a figure we could verify; the rest show a dash. "Most money burned" sorts by that figure. Three British companies are listed in pounds and converted at $1.27 per pound only for sorting.</p>
<h2>Causes of death</h2><p>Each exhibit carries one or two of twelve causes, first cause first. These are editorial judgements based on the source, not findings of fact. <a href="${U('/causes/')}">See all twelve.</a></p>
<h2>Corrections</h2><p>Spotted an error? Open an issue on <a href="${cfg.repoUrl}/issues">GitHub</a> with a source and we will fix it. The full dataset is in the repository as <code>data/exhibits.json</code>.</p>
<h2>Licence</h2><p>Code is MIT licensed. Summaries draw on Wikipedia text, which is available under CC BY-SA 4.0; source links are on every page.</p></div></section>${cta()}`;
  write('about/index.html', layout({ title: 'About & method · The Museum of Dead Startups', desc: 'How the Museum of Dead Startups checks every year and funding figure against a pinned source.', pathname: '/about/', body, jsonld: [{ '@context': 'https://schema.org', '@type': 'AboutPage', name: 'About the museum', url: ABS('/about/') }] }));
}

function randomPage() {
  const slugs = JSON.stringify(EX.map((e) => e.slug));
  const body = `<section><div class="wrap"><h1 style="font-size:48px">Choosing an exhibit\u2026</h1><p><a href="${U('/')}">Back to the collection</a></p></div></section><script>const s=${slugs};location.replace(${JSON.stringify(U('/exhibit/'))}+s[Math.floor(Math.random()*s.length)]+'/')</script>`;
  write('random/index.html', layout({ title: 'Random exhibit · The Museum of Dead Startups', desc: 'Jump to a random dead startup.', pathname: '/random/', body, extraHead: '<meta name="robots" content="noindex">' }));
}

function notFound() {
  write('404.html', layout({ title: 'Not found · The Museum of Dead Startups', desc: 'This page is not in the collection.', pathname: '/404.html', body: `<section><div class="wrap"><p class="eyebrow">404</p><h1 style="font-size:64px">This page never launched.</h1><p><a class="btn" href="${U('/')}">Back to the collection</a></p></div></section>`, extraHead: '<meta name="robots" content="noindex">' }));
}

function sitemap() {
  const urls = ['/', '/causes/', '/about/', ...causeKeys.map((k) => `/causes/${k}/`), ...EX.map((e) => `/exhibit/${e.slug}/`)];
  write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `<url><loc>${ABS(u)}</loc><lastmod>${data.generated}</lastmod></url>`).join('\n')}\n</urlset>\n`);
  write('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${ABS('/sitemap.xml')}\n`);
}

// ---------- OG images ----------
const FONTS = ['InstrumentSerif-Regular.ttf', 'InstrumentSerif-Italic.ttf', 'IBMPlexMono-Regular.ttf', 'IBMPlexMono-Medium.ttf'].map((f) => path.join(ROOT, 'assets/fonts', f));
function wrapText(text, maxChars) {
  const words = text.split(' '); const lines = []; let cur = '';
  for (const w of words) { if ((cur + ' ' + w).trim().length > maxChars) { lines.push(cur.trim()); cur = w; } else cur += ' ' + w; }
  if (cur.trim()) lines.push(cur.trim());
  return lines;
}
function ogSVG({ title, line2, line3, tag }) {
  const size = title.length > 22 ? 96 : title.length > 14 ? 118 : 140;
  const tl = wrapText(title, title.length > 22 ? 22 : 26).slice(0, 2);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<rect width="1200" height="630" fill="#f3efe6"/><rect x="40" y="40" width="1120" height="550" fill="none" stroke="#1c1a16" stroke-width="2"/>
<text x="84" y="112" font-family="IBM Plex Mono" font-size="22" letter-spacing="4" fill="#5f5a50">THE MUSEUM OF DEAD STARTUPS</text>
${tag ? `<text x="1116" y="112" text-anchor="end" font-family="IBM Plex Mono" font-size="22" letter-spacing="3" fill="#8a2f22">${esc(tag.toUpperCase())}</text>` : ''}
${tl.map((l, i) => `<text x="80" y="${tl.length > 1 ? 250 + i * size * 0.95 : 300}" font-family="Instrument Serif" font-size="${size}" fill="#1c1a16">${esc(l)}</text>`).join('')}
<text x="84" y="470" font-family="Instrument Serif" font-style="italic" font-size="48" fill="#5f5a50">${esc(line2)}</text>
<line x1="84" y1="510" x2="1116" y2="510" stroke="#d9d2c3" stroke-width="2"/>
<text x="84" y="552" font-family="IBM Plex Mono" font-size="24" fill="#1c1a16">${esc(line3)}</text></svg>`;
}
function renderOG(name, svg) {
  const png = new Resvg(svg, { font: { fontFiles: FONTS, loadSystemFonts: false, defaultFontFamily: 'IBM Plex Mono' }, fitTo: { mode: 'width', value: 1200 } }).render().asPng();
  write('og/' + name + '.png', png);
}
function ogImages() {
  renderOG('default', ogSVG({ title: 'Every startup here is dead.', line2: `${EX.length} exhibits · 12 causes of death`, line3: `$${Math.round(totalUSD / 1e9)}B+ in documented funding, all of it gone`, tag: 'Permanent collection' }));
  for (const e of EX) {
    const f = e.funding;
    renderOG(e.slug, ogSVG({ title: e.name, line2: `${dates(e)} · ${e.sector}`, line3: `Cause of death: ${CAUSES[e.causes[0]].label}${f ? '   ·   Raised ' + money(f.amount, f.currency) : ''}`, tag: 'Exhibit' }));
  }
}

// ---------- build ----------
fs.rmSync(OUT, { recursive: true, force: true });
fs.cpSync(path.join(HERE, 'public'), OUT, { recursive: true });
indexPage(); EX.forEach(exhibitPage); causesIndex(); aboutPage(); randomPage(); notFound(); sitemap();
if (!process.env.SKIP_OG) ogImages();
fs.writeFileSync(path.join(OUT, '.nojekyll'), '');
console.log(`built ${EX.length} exhibits -> ${OUT} (base ${B || '/'})`);
