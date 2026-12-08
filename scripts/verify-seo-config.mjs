import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

const repoRoot = process.cwd();
const canonicalHost = 'https://www.untilfire.com';
const legacyHostPattern = /https:\/\/untilfire\.com(?![\w.-])/;

const filesToCheck = [
  'app/layout.tsx',
  'app/sitemap.ts',
  'app/robots.ts',
  'app/fire-calculator/page.tsx',
  'app/calculators/page.tsx',
  'app/calculators/apy/page.tsx',
  'app/calculators/compound-interest/page.tsx',
  'app/calculators/savings-rate/page.tsx',
  'app/calculators/coast-fire/page.tsx',
  'app/calculators/4-percent-rule/page.tsx',
  'app/retire-at/[age]/page.tsx',
  'app/fire-calculator/salary/[amount]/page.tsx',
  'app/learn/page.tsx',
  'app/learn/articles/page.tsx',
  'app/learn/topics/page.tsx',
  'app/learn/[slug]/page.tsx',
  'app/learn/stages/[stage]/page.tsx',
  'app/fire-number/page.tsx',
  'app/fire-number/[slug]/page.tsx',
  'lib/city-pages.ts',
];

for (const relativePath of filesToCheck) {
  const fullPath = path.join(repoRoot, relativePath);
  assert.equal(fs.existsSync(fullPath), true, `${relativePath} must exist`);
  const source = fs.readFileSync(fullPath, 'utf8');
  assert.equal(
    legacyHostPattern.test(source),
    false,
    `${relativePath} still contains legacy apex SEO host https://untilfire.com`,
  );
}

const siteConfig = fs.readFileSync(path.join(repoRoot, 'lib/site.ts'), 'utf8');
assert.match(siteConfig, /SITE_URL\s*=\s*['"]https:\/\/www\.untilfire\.com['"]/, 'SITE_URL must use canonical www host');
assert.match(siteConfig, /siteUrl\(/, 'siteUrl helper should centralize absolute URL generation');

// FAQ structured data belongs to the page that shows the questions. The layout
// once carried a site-wide FAQPage that appeared on every page, invisible and
// duplicating each page's own. The homepage intentionally has no FAQ section.
assert.doesNotMatch(fs.readFileSync(path.join(repoRoot, 'app/layout.tsx'), 'utf8'), /FAQPage/, 'app/layout.tsx must not carry FAQPage schema; it would repeat on every page');
assert.doesNotMatch(fs.readFileSync(path.join(repoRoot, 'app/page.tsx'), 'utf8'), /FAQPage|homeFaqs/, 'Homepage must not retain FAQ schema after its visible FAQ was removed');
const noTaxStatesSource = fs.readFileSync(path.join(repoRoot, 'app/fire-number/no-income-tax-states/page.tsx'), 'utf8');
assert.match(noTaxStatesSource, /\{faqs\.map\(/, 'No-income-tax states page should render its FAQ visibly');
assert.match(noTaxStatesSource, /'FAQPage',\s*mainEntity:\s*faqs\.map/, 'No-income-tax states FAQPage schema should be generated from the visible faqs');

// The landing flow moved from app/page.tsx into app/HomeClient.tsx when the
// homepage was split into a server shell and a client flow (15d5a49), so the
// checks below read both.
const landingSource = ['app/page.tsx', 'app/HomeClient.tsx']
  .map((file) => fs.readFileSync(path.join(repoRoot, file), 'utf8'))
  .join('\n');
// Verify the actual selected landing component rather than retired hero files.
const homeClientSource = fs.readFileSync(path.join(repoRoot, 'app/HomeClient.tsx'), 'utf8');
const heroSource = ['NightSkyLanding.tsx', 'NightSkyHero.tsx']
  .map((file) => fs.readFileSync(path.join(repoRoot, 'app/components/landing', file), 'utf8'))
  .join('\n');
const landingCss = fs.readFileSync(path.join(repoRoot, 'app/components/landing/night-sky.css'), 'utf8');
assert.match(homeClientSource, /import LandingPage from ["']@\/app\/components\/landing\/NightSkyLanding["']/, 'Homepage must use the selected night-sky landing');
assert.match(homeClientSource, /<LandingPage\b[^>]*onStart=/, 'Homepage must pass the existing no-login start action');
assert.equal((heroSource.match(/<h1[\s>]/g) ?? []).length, 1, 'Landing must render exactly one H1');
assert.match(heroSource, /<h1>Find when work becomes/, 'Landing H1 should state the freedom promise');
assert.match(heroSource, /onClick=\{onStart\}/, 'Landing action must start the existing no-login calculator');
assert.match(heroSource, /Find my freedom age/i, 'Landing closing action should lead with freedom age');
assert.doesNotMatch(heroSource, /Find my FIRE number/i, 'Homepage primary action should use freedom wording');
assert.doesNotMatch(heroSource, /role="tab"/, 'The landing must not pretend to navigate between product pages');
const homepageSource = fs.readFileSync(path.join(repoRoot, 'app/page.tsx'), 'utf8');
assert.match(homepageSource, /title:\s*["'][^"']*FIRE Planner[^"']*/, 'Homepage needs a descriptive title');
assert.doesNotMatch(homepageSource, /title:\s*["'][^"']*calculator/i, 'Homepage title must not use "calculator"; /fire-calculator owns that query (D-158)');
assert.match(fs.readFileSync(path.join(repoRoot, 'app/fire-calculator/page.tsx'), 'utf8'), /const TITLE = 'FIRE Calculator/, '/fire-calculator title must lead with "FIRE Calculator"');
assert.match(homepageSource, /description:\s*\n?\s*["'][^"']{60,}/, 'Homepage needs a descriptive meta description');
assert.match(homepageSource, /canonical:\s*["']https:\/\/www\.untilfire\.com\/["']/, 'Homepage needs its canonical');
// The decision-impact cards were removed on purpose (97ea213, "remove decision
// impact"). If they come back, the pay lever must still be the positive one.
if (/Decision impact/i.test(landingSource)) {
  assert.match(landingSource, /Earn 10% more/i, 'Decision-impact cards should keep the pay lever positive');
}
assert.doesNotMatch(landingSource, /Take a 10% pay cut/i, 'Decision-impact cards should not show confusing pay-cut acceleration copy');
assert.match(landingSource, /initialPortfolioBalance/i, 'Adjust Inputs should preserve portfolio value when returning to the portfolio step');
assert.match(landingSource, /initialAge/i, 'Adjust Inputs should preserve current age when returning to the portfolio step');
// The selected mobile landing keeps a usable primary action and a narrow layout.
assert.match(landingCss, /min-height:\s*48px/, 'Landing options must retain a 48px minimum touch height');
assert.match(landingCss, /@media\s*\(max-width:\s*600px\)/, 'Landing must retain a phone layout');

const fireCalculatorSource = fs.readFileSync(path.join(repoRoot, 'app/fire-calculator/page.tsx'), 'utf8');
for (const required of [
  'FIRE calculator',
  'financial independence calculator',
  'retire early calculator',
  'FIRE number calculator',
  'FAQPage',
  'SoftwareApplication',
  '/calculators/4-percent-rule',
  '/calculators/coast-fire',
  '/calculators/savings-rate',
  '/learn/what-is-fire-financial-independence-retire-early',
]) {
  assert.match(fireCalculatorSource, new RegExp(required.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), `FIRE calculator page missing ${required}`);
}
assert.match(fireCalculatorSource, /canonical:\s*siteUrl\(['"]\/fire-calculator['"]\)/, 'FIRE calculator page needs canonical metadata');

const sitemapSource = fs.readFileSync(path.join(repoRoot, 'app/sitemap.ts'), 'utf8');
assert.match(sitemapSource, /siteUrl\(/, 'sitemap should use siteUrl helper');
assert.match(sitemapSource, /siteUrl\(['"]\/fire-calculator['"]\)/, 'sitemap should include /fire-calculator');
assert.match(sitemapSource, /siteUrl\(['"]\/pricing['"]\)/, 'sitemap should include /pricing');
assert.match(sitemapSource, /\/retire-at\/\$\{page\.slug\}/, 'sitemap should list the /retire-at/{age} pages');
assert.match(sitemapSource, /CITIES,\s*isUS/, 'sitemap should import CITIES and isUS so generated city pages are discoverable');
assert.match(sitemapSource, /isUS\(city\.state\)/, 'sitemap should include all indexable US city FIRE number pages');
assert.match(sitemapSource, /curatedCitySlugs/, 'sitemap should de-duplicate curated city landing pages from generic city routes');
assert.doesNotMatch(sitemapSource, /siteUrl\(['"]\/fire-number\/fire-by-state['"]\)/, 'fire-by-state must come from rankingRoutes only, not appear twice in the sitemap');
assert.match(sitemapSource, /\/fire-number\/\$\{city\.key\}/, 'sitemap should generate /fire-number/{city} URLs for city keys');
assert.doesNotMatch(sitemapSource, /lastModified:\s*new Date\(\s*\)/, 'sitemap must not claim every unchanged URL was modified at request time');
assert.match(sitemapSource, /article\.updatedAt\s*\?\?\s*article\.publishedAt/, 'article sitemap dates should use article review/publication metadata');

for (const route of ['login', 'admin', 'dashboard', 'transactions', 'auth', 'household', 'unsubscribe']) {
  const layout = fs.readFileSync(path.join(repoRoot, `app/${route}/layout.tsx`), 'utf8');
  assert.match(layout, /robots:\s*\{\s*index:\s*false,\s*follow:\s*false\s*\}/, `${route} must be noindex`);
  assert.match(layout, /canonical:\s*siteUrl\(/, `${route} must not inherit the homepage canonical`);
}

for (const routeFile of ['app/share/page.tsx', 'app/portfolio/result/page.tsx']) {
  const routeSource = fs.readFileSync(path.join(repoRoot, routeFile), 'utf8');
  assert.match(routeSource, /robots:\s*\{\s*index:\s*false,\s*follow:\s*true\s*\}/, `${routeFile} parameter variants must be noindex`);
  assert.match(routeSource, /canonical:\s*siteUrl\(/, `${routeFile} must not inherit the homepage canonical`);
}

const rootLayoutSource = fs.readFileSync(path.join(repoRoot, 'app/layout.tsx'), 'utf8');
assert.match(rootLayoutSource, /<AcquisitionCapture\s*\/>/, 'root layout should capture privacy-safe search/referral attribution on every entry route');

const robotsSource = fs.readFileSync(path.join(repoRoot, 'app/robots.ts'), 'utf8');
assert.match(robotsSource, /siteUrl\(['"]\/sitemap\.xml['"]\)/, 'robots sitemap should use canonical siteUrl helper');

const nextConfig = fs.readFileSync(path.join(repoRoot, 'next.config.js'), 'utf8');
assert.doesNotMatch(nextConfig, /source:\s*['"]\/fire-calculator['"]/, '/fire-calculator should be an indexable landing page, not a redirect');
const requiredRedirectSources = [
  '/fire-number-calculator',
  '/coast-fire-calculator',
  '/barista-fire-calculator',
  '/fire-number/states/de_us',
  '/fire-number/states/hi',
  '/fire-number/states/ky',
  '/fire-number/states/sd',
  '/fire-number/states/wv',
  '/fire-number/states/newyorkcity',
];

// Every US state with cities needs a display name: the state page's slug and
// title come from it. Without one the page is published at the bare code
// ("FIRE Number in sd") and cards that name the state render blank (Delaware,
// Hawaii, Kentucky, South Dakota and West Virginia did).
const fireDataSource = fs.readFileSync(path.join(repoRoot, 'lib/fire-data.ts'), 'utf8');
const statePagesSource = fs.readFileSync(path.join(repoRoot, 'lib/state-pages.ts'), 'utf8');
const [stateNamesBlock] = statePagesSource.split('const STATE_SLUG_MAP');
const usCityStates = new Set([...fireDataSource.matchAll(/state: '([a-z_]+)', flag: '🇺🇸'/g)].map((m) => m[1]));
const namedStates = new Set([...stateNamesBlock.matchAll(/^\s+([a-z_]+): '/gm)].map((m) => m[1]));
assert.ok(usCityStates.size > 40, 'Should find the US city states in lib/fire-data.ts');
for (const state of usCityStates) {
  assert.ok(namedStates.has(state), `lib/state-pages.ts STATE_NAMES is missing US state ${state}`);
}

for (const source of requiredRedirectSources) {
  assert.match(nextConfig, new RegExp(`source:\\s*['"]${source}['"]`), `Missing redirect for stale indexed URL ${source}`);
}

const stateReferenceSource = fs.readFileSync(path.join(repoRoot, 'app/fire-number/fire-by-state/page.tsx'), 'utf8');
for (const required of [
  'US_CITY_COST_DATA_UPDATED',
  'City-sample averages, not statewide household averages',
  'Census B25113 recent-mover rents',
  'Census B25064 all-renter median',
  "'Dataset'",
  "'FAQPage'",
  '/fire-number/fire-by-state/data.csv',
]) {
  assert.match(stateReferenceSource, new RegExp(required.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), `State reference missing ${required}`);
}
assert.match(statePagesSource, /stateKey === 'nyc' \? 'ny' : stateKey/, 'State reference must group the NYC tax key into New York');

const bestStatesSource = fs.readFileSync(path.join(repoRoot, 'app/fire-number/best-states/page.tsx'), 'utf8');
assert.match(bestStatesSource, /const scored = statePages/, 'Best-states ranking should use the same normalized state sample as the sourced reference');
assert.doesNotMatch(bestStatesSource, /stateStats\.set\(city\.state/, 'Best-states ranking must not treat the NYC tax key as a separate state');

const stateCsvSource = fs.readFileSync(path.join(repoRoot, 'app/fire-number/fire-by-state/data.csv/route.ts'), 'utf8');
assert.match(stateCsvSource, /['"]Content-Type['"]:\s*['"]text\/csv/, 'State reference CSV should identify itself as text/csv');
assert.match(stateCsvSource, /state\.avgCityColAccross/, 'State reference CSV should use the same state sample average as the visible page');

// The FIRE Type quiz link sits in the hero CTA row, secondary to the start
// button (D-13). It was lost in the landing redesign (274a215) and restored.
assert.doesNotMatch(heroSource, /fire-type/, 'Approved landing start action stays focused; personality is a secondary Profile flow');

// The hub's city range is computed from the table it lists. Hardcoded figures
// drifted once ($875k to $2.75M and "3.1x" against a table of ~$1.1M to $1.9M).
const fireNumberHubSource = fs.readFileSync(path.join(repoRoot, 'app/fire-number/page.tsx'), 'utf8');
assert.doesNotMatch(fireNumberHubSource, /\$875k|\$2\.75M|3\.1x/, 'FIRE-number hub must take its city range from the table, not hardcoded figures');
assert.match(heroSource, /play\.google\.com\/store\/apps\/details\?id=com\.untilfire\.app/, 'Homepage hero should link to the Android app on Google Play');

// Signals AI search uses to trust a page: a named author, primary sources,
// the answer first, one title everywhere, and a real last-updated date.
const read = (file) => fs.readFileSync(path.join(repoRoot, file), 'utf8');
assert.match(read('lib/author.ts'), /VERCEL_ENV === 'preview'/, 'Author placeholder must only show on preview builds');
const founderSource = read('app/about/founder/page.tsx');
assert.match(founderSource, /notFound\(\)/, 'Founder page must 404 in production until the bio is in');
assert.match(founderSource, /robots: ready \? undefined : \{ index: false/, 'Founder page must stay noindex until the bio is in');
const fourPercentSource = read('app/calculators/4-percent-rule/page.tsx');
assert.match(fourPercentSource, /aaii\.com\/journal\/article\/retirement-savings-choosing-a-withdrawal-rate-that-is-sustainable/, '4% rule page must link the Trinity Study');
assert.match(fourPercentSource, /financialplanningassociation\.org\/[^'"]*Determining%20Withdrawal%20Rates/, '4% rule page must link Bengen (1994)');
for (const calculator of ['4-percent-rule', 'coast-fire', 'savings-rate', 'net-worth-by-age', 'purchase-impact']) {
  const source = read(`app/calculators/${calculator}/page.tsx`);
  const metadataBlock = source.split('export const metadata')[1]?.split(/\r?\n\}\r?\n/)[0] ?? '';
  const titles = [...metadataBlock.matchAll(/^\s*title:\s*([^,\r\n]+),?\r?$/gm)].map((m) => m[1].trim());
  assert.ok(titles.length >= 3 && titles.every((t) => t === 'TITLE'), `${calculator}: title, openGraph.title and twitter.title must all use TITLE`);
  assert.match(source, /byline=\{<Byline updatedAt=\{UPDATED_AT\}[^>]*\/>\}/, `${calculator}: calculator should carry the founder byline and last-updated date`);
  assert.match(source, /author: authorSchema\(/, `${calculator}: structured data should name the author and dateModified`);
}
const learnArticleSource = read('app/learn/[slug]/page.tsx');
assert.match(learnArticleSource, /Last updated <time dateTime=\{article\.updatedAt\}>/, 'Guides should show a Last updated date from updatedAt');
assert.doesNotMatch(learnArticleSource, /updatedAt\s*\?\?\s*new Date|lastUpdated:\s*new Date/, 'Guide dates must not move at build or request time');

const og = (f) => fs.readFileSync(f, 'utf8');
for (const [route, page] of [['app/api/og/retire-at/[age]/route.tsx', 'app/retire-at/[age]/page.tsx'], ['app/api/og/salary/[amount]/route.tsx', 'app/fire-calculator/salary/[amount]/page.tsx']]) {
  assert.ok(fs.existsSync(route), `${route} should exist`);
  assert.match(og(route), /width: 1200, height: 630/, `${route} should render a 1200x630 card`);
  assert.match(og(page), /images: \[\{ url: ogImage, width: 1200, height: 630/, `${page} should list its own og:image`);
  assert.match(og(page), /twitter: \{ images: \[ogImage\]/, `${page} should list its own twitter:image`);
  assert.match(og(page), /<PlanByLinks /, `${page} should render the shared Plan by link block`);
}
for (const page of ['app/fire-number/[slug]/page.tsx', 'app/fire-number/states/[slug]/page.tsx']) {
  assert.match(og(page), /<PlanByLinks /, `${page} should render the shared Plan by link block`);
}
assert.match(sitemapSource, /lastModified: new Date\(RETIRE_AT_UPDATED_AT\)/, 'retire-at sitemap entries should carry lastModified');
assert.match(sitemapSource, /lastModified: new Date\(SALARY_UPDATED_AT\)/, 'salary sitemap entries should carry lastModified');
assert.match(og('app/fire-number/page.tsx'), /isSeoNoindex\(cityPagePath\(city\.key\)\)/, 'the /fire-number hub should not link to hidden city pages');

console.log('SEO config checks passed');

