# The Museum of Dead Startups

A quiet, sourced museum of 119 startups that died: what they built, how much they raised, what killed them, and the lesson each one left.

- **119 exhibits**, each with an obituary, a lesson, causes of death and sources
- **Every founding year, closing year and funding quote checked** against a pinned source (see [FACT-CHECK.md](FACT-CHECK.md))
- Filters by cause, sector, decade and money raised, plus name search; "most money burned" sort; cause-of-death chart; deaths-by-year chart; random exhibit
- **The wall**: every exhibit as a stone on a timeline by year of death, sized by money raised
- Static, prerendered HTML with per-page meta, JSON-LD, Open Graph share images and a sitemap. Lighthouse 100 on performance, accessibility, best practices and SEO on the pages tested

## Repository layout

```
data/exhibits.json        the dataset (generated; do not edit by hand)
scripts/exhibits_src.py   authoring file for exhibits
scripts/build_data.py     applies source-checked corrections, runs checks, writes data/exhibits.json
scripts/check.py          verifies years and funding quotes against saved sources
scripts/support_scan.py   flags obituary clauses that sources do not cover well
scripts/sample_review.py  random 20% sample for manual fact-checking
research/wiki.json        Wikipedia extracts pinned by revision (CC BY-SA 4.0)
research/ext/sources.json verbatim excerpts of non-Wikipedia sources
content/causes.json       the 12 causes of death and warning signs
site/                     static site generator (Node), config.json holds site settings
assets/fonts/             Bodoni Moda and Schibsted Grotesk TTFs for OG images (SIL Open Font License)
site/public/fonts/        the same families, subset to Latin, as self-hosted WOFF2
```

## Build

```bash
python3 scripts/build_data.py         # check sources and regenerate data/exhibits.json
cd site && npm ci && node build.mjs   # writes site/dist
```

Settings live in `site/config.json`:

- `guide.url`: the checkout link for *The Startup Autopsy Field Guide* (replace the placeholder with the Polar product URL)
- `guide.price`, `guide.blurb`: the shop block text
- `siteUrl` and `basePath`: where the site is hosted (defaults to GitHub Pages at `/museum-of-dead-startups`). For a custom domain at the root, set `basePath` to `""`.

You can also override them at build time: `SITE_URL=https://example.com BASE_PATH= GUIDE_URL=https://polar.sh/... node build.mjs`.

## Deploy

`.github/workflows/pages.yml` builds and publishes to GitHub Pages on every push to `main`. Enable it once under **Settings → Pages → Build and deployment → Source: GitHub Actions**. The `dist` folder is plain static files and also works on Vercel, Netlify or Cloudflare Pages.

## Corrections

Found an error? Open an issue with a source. Exhibits are only published when every year and funding figure can be traced to one.

## Licence

Code: MIT. Exhibit text draws on Wikipedia, available under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/); sources are linked on every page. Fonts: SIL Open Font License (see `assets/fonts`).
