import type { Metadata } from "next";
import { TAX_ESTIMATES_AVAILABLE } from "@/lib/release-gates";

import Link from "next/link";
import { CITIES, STATE_TAX, isUS, US_CITY_COST_DATA_UPDATED } from "@/lib/fire-data";
import { formatMoney } from "@/lib/money";
import { SEO_YEAR } from "@/lib/seo";
import { countriesByCost } from "@/lib/country-pages";
import { cityPagePath } from "@/lib/city-pages";
import { isSeoNoindex } from "@/lib/seo-noindex";
import { STATE_NAMES, getStatePageSlug, stateReferenceKey, statePages } from "@/lib/state-pages";
import Flag from "@/app/components/Flag";
import { DEFAULT_OG_IMAGE } from "@/lib/site"
import { Sources } from "@/app/components/Byline";
import { FOUR_PERCENT_RULE_SOURCES, type SourceKey } from "@/lib/sources";

const HUB_SOURCES: SourceKey[] = [...FOUR_PERCENT_RULE_SOURCES, "censusRent"];


const US_CITIES = CITIES.filter((c) => isUS(c.state));

// The hero's range and the FAQ's ratio come from the same table the page
// lists, so they can't drift from it. Hardcoded figures once contradicted
// the table (see scripts/verify-seo-config.mjs).
const US_BY_COST = [...US_CITIES].sort((a, b) => a.col - b.col);
const CHEAPEST = US_BY_COST[0];
const PRICIEST = US_BY_COST[US_BY_COST.length - 1];
const target = (col: number) => formatMoney(col * 25, { style: "compact" });
const COST_RATIO = (PRICIEST.col / CHEAPEST.col).toFixed(1);
const VARY_ANSWER = `Cost of living is the main driver: housing, food, transport and healthcare all vary between US cities. A year of living costs about ${COST_RATIO}x more in ${PRICIEST.name} than in ${CHEAPEST.name}, so at 25x yearly spending the baseline FIRE number runs from about ${target(CHEAPEST.col)} to about ${target(PRICIEST.col)}.`;

// Answer in the title, the same pattern as the city pages (D-158): the hero's
// own range, from the same table.
const HUB_TITLE = `FIRE Number by City: ${target(CHEAPEST.col)} to ${target(PRICIEST.col)} to Retire Early (${SEO_YEAR})`;

export const metadata: Metadata = {
  title: HUB_TITLE,
  description:
    `Compare ${US_CITIES.length} US city FIRE baselines with local cost-of-living data, state tax context, and retirement math. Find a realistic FIRE number for your city and model your next step.`,
  robots: {
    index: true,
    follow: true,
  },
  alternates: { canonical: "https://www.untilfire.com/fire-number" },
  openGraph: {
    images: [DEFAULT_OG_IMAGE],
    title: HUB_TITLE,
    description: `Compare ${US_CITIES.length} US city FIRE baselines and see how local costs change your retirement target.`,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: HUB_TITLE,
    description: `Compare ${US_CITIES.length} US city FIRE baselines and see how local costs change your retirement target.`,
    images: [DEFAULT_OG_IMAGE.url],
  },
};

// Hidden (noindex) cities stay reachable from their state page; the hub only
// links to pages that are in the index (D-158).
// Grouped by the state page's geography (NYC under New York), so each heading
// can link its state page: those pages had one or two links in the whole site.
const byState = US_CITIES.filter((city) => !isSeoNoindex(cityPagePath(city.key))).reduce<Record<string, typeof US_CITIES>>((acc, city) => {
  const stateName = STATE_NAMES[stateReferenceKey(city.state)] ?? city.state.toUpperCase();
  if (!acc[stateName]) acc[stateName] = [];
  acc[stateName].push(city);
  return acc;
}, {});

const sortedStates = Object.keys(byState).sort();

export default function FireNumberHubPage() {
  return (
    <>
      <style>{`
        *, *::before, *::after { box-sizing: border-box; }
        body { background: var(--uf-surface); color: var(--uf-ink); font-family: 'Inter', sans-serif; margin: 0; }
        a { color: inherit; }
        .city-card:hover { border-color: var(--uf-green) !important; background: var(--uf-green-50) !important; }
        @media(max-width: 640px) {
          .hub-hero h1 { font-size: 28px !important; }
          .hub-stats { grid-template-columns: repeat(2, 1fr) !important; }
          .city-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>

      <div style={{ maxWidth: 960, margin: "0 auto", padding: "32px 24px 80px" }}>

        {/* Breadcrumb */}
        <nav style={{ fontSize: 13, color: "var(--uf-ink-3)", marginBottom: 24, display: "flex", gap: 6 }}>
          <Link href="/" style={{ textDecoration: "none", color: "var(--uf-ink-3)" }}>UntilFire</Link>
          <span>›</span>
          <span style={{ color: "var(--uf-green-900)", fontWeight: 600 }}>FIRE Number by City</span>
        </nav>

        {/* Hero */}
        <div className="hub-hero" style={{ marginBottom: 48 }}>
          <h1 style={{ fontSize: 40, fontWeight: 800, color: "var(--uf-green-900)", letterSpacing: "-0.8px", margin: "0 0 16px", lineHeight: 1.1 }}>
            FIRE Number by City
          </h1>
          <p style={{ fontSize: 17, color: "var(--uf-ink-2)", margin: "0 0 12px", lineHeight: 1.65, maxWidth: 600 }}>
            The cost to retire varies across the US, from{" "}
            <strong style={{ color: "var(--uf-green-900)" }}>{target(CHEAPEST.col)} in {CHEAPEST.name}</strong> to{" "}
            <strong style={{ color: "var(--uf-green-900)" }}>{target(PRICIEST.col)} in {PRICIEST.name}</strong>. Pick your city to
            find your FIRE number with local cost-of-living data.
          </p>
          <p style={{ fontSize: 12, color: "var(--uf-ink-3)", margin: "0 0 8px", lineHeight: 1.6 }}>
            City cost baselines last reviewed {US_CITY_COST_DATA_UPDATED}.{" "}
            <Link href="/fire-number/fire-by-state" style={{ color: "var(--uf-green-900)", fontWeight: 600 }}>How they&apos;re built</Link>
          </p>
          <p style={{ margin: "0 0 24px" }}>
            <Link
              href="/calculators/4-percent-rule"
              style={{
                display: "inline-flex",
                alignItems: "center",
                minHeight: 44,
                color: "var(--uf-green-900)",
                fontWeight: 800,
                textDecoration: "underline",
                textUnderlineOffset: 3,
              }}
            >
              Calculate your own FIRE number
            </Link>
          </p>

          {/* Quick stats */}
          <div className="hub-stats" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, maxWidth: 600 }}>
            {[
              { label: "US cities covered", value: `${US_CITIES.length}` },
              { label: "Avg FIRE target", value: formatMoney(US_CITIES.reduce((s, c) => s + c.col * 25, 0) / US_CITIES.length) },
              { label: "States with no income tax", value: "9" },
            ].map(({ label, value }) => (
              <div key={label} style={{ background: "var(--uf-card)", border: "1px solid var(--uf-border)", borderRadius: 10, padding: "16px 18px" }}>
                <div style={{ fontSize: 22, fontWeight: 800, color: "var(--uf-green-900)", letterSpacing: "-0.4px" }}>{value}</div>
                <div style={{ fontSize: 12, color: "var(--uf-ink-3)", marginTop: 4, fontWeight: 600 }}>{label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Browse by country — cheapest first, which is the question people
            actually arrive with. These pages exist because a country changes
            the arithmetic (tax and cost base both move) where a US city does
            not, and they are worthless to Google if nothing links to them. */}
        <section style={{ marginBottom: 52 }}>
          <h2 style={{ fontSize: 20, fontWeight: 800, color: "var(--uf-green-900)", margin: "0 0 14px", letterSpacing: "-0.03em" }}>
            Browse by country
          </h2>
          <p style={{ fontSize: 13, color: "var(--uf-ink-2)", margin: "0 0 14px", lineHeight: 1.6 }}>
            Cheapest first. Moving country changes both what you spend and what you are taxed,
            which is why it can move a freedom date by years.
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12 }}>
            {countriesByCost().filter((c) => !isSeoNoindex(`/fire-number/countries/${c.slug}`)).map((c) => (
              <Link
                key={c.slug}
                href={`/fire-number/countries/${c.slug}`}
                style={{
                  textDecoration: "none",
                  background: "var(--uf-card)",
                  border: "1px solid var(--uf-border)",
                  borderRadius: 12,
                  padding: "14px 16px",
                  minWidth: 0,
                }}
              >
                <div style={{ fontSize: 14, fontWeight: 700, color: "var(--uf-green-900)", marginBottom: 4 }}>
                  <Flag emoji={c.flag} size={11} /> {c.shortName} →
                </div>
                <div style={{ fontSize: 12, color: "var(--uf-ink-3)", lineHeight: 1.5, fontVariantNumeric: "tabular-nums" }}>
                  ${c.avgCol.toLocaleString("en-US")}/yr · {TAX_ESTIMATES_AVAILABLE ? (c.noIncomeTax ? "no income tax" : `~${Math.round(c.taxRate * 100)}% tax`) : "spending baseline"}
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Browse by Region */}
        <section style={{ marginBottom: 52 }}>
          <h2 style={{ fontSize: 20, fontWeight: 800, color: "var(--uf-green-900)", margin: "0 0 14px", letterSpacing: "-0.03em" }}>
            Browse by US region
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 12 }}>
            {[
              { slug: "northeast", name: "Northeast", desc: "ME, VT, NH, MA, CT, RI, NY, NJ, PA, MD, DC" },
              { slug: "southeast", name: "Southeast", desc: "VA, NC, SC, GA, FL, AL, MS, TN, LA, AR" },
              { slug: "midwest", name: "Midwest", desc: "OH, MI, IN, IL, WI, MN, IA, MO, ND, NE, KS" },
              { slug: "southwest", name: "Southwest", desc: "TX, OK, NM, AZ" },
              { slug: "mountain-west", name: "Mountain West", desc: "CO, WY, MT, ID, UT, NV" },
              { slug: "west-coast", name: "West Coast", desc: "CA, OR, WA, AK, HI" },
            ].filter((r) => !isSeoNoindex(`/fire-number/regions/${r.slug}`)).map((r) => (
              <Link
                key={r.slug}
                href={`/fire-number/regions/${r.slug}`}
                style={{
                  textDecoration: "none",
                  background: "var(--uf-card)",
                  border: "1px solid var(--uf-border)",
                  borderRadius: 12,
                  padding: "16px 18px",
                  transition: "border-color 0.15s",
                }}
              >
                <div style={{ fontSize: 14, fontWeight: 700, color: "var(--uf-green-900)", marginBottom: 5 }}>{r.name} →</div>
                <div style={{ fontSize: 12, color: "var(--uf-ink-3)", lineHeight: 1.5 }}>{r.desc}</div>
              </Link>
            ))}
          </div>
        </section>

        {/* Every state page, including states whose city pages are hidden
            (D-158 keeps all 50 states and DC indexed). Several had a single
            link from the rest of the site. */}
        <nav aria-label="FIRE number by state" style={{ marginBottom: 40 }}>
          <h2 style={{ fontSize: 16, fontWeight: 800, color: "var(--uf-green-900)", margin: "0 0 12px", letterSpacing: "-0.2px" }}>
            FIRE number by state
          </h2>
          <p style={{ margin: 0, fontSize: 14, lineHeight: 2, color: "var(--uf-ink-2)" }}>
            {[...statePages].sort((a, b) => a.stateName.localeCompare(b.stateName)).map((state, i) => (
              <span key={state.slug}>
                {i > 0 && " · "}
                <Link href={`/fire-number/states/${state.slug}`} style={{ color: "var(--uf-green)", textDecoration: "none", fontWeight: 600 }}>
                  {state.stateName}
                </Link>
              </span>
            ))}
          </p>
        </nav>

        {/* City grid by state */}
        {sortedStates.map((stateName) => (
          <div key={stateName} style={{ marginBottom: 40 }}>
            <h2 style={{ fontSize: 16, fontWeight: 800, color: "var(--uf-green-900)", margin: "0 0 14px", letterSpacing: "-0.2px" }}>
              <Link href={`/fire-number/states/${getStatePageSlug(byState[stateName][0].state)}`} style={{ color: "inherit", textDecoration: "none" }}>
                {stateName} →
              </Link>
              {TAX_ESTIMATES_AVAILABLE && byState[stateName][0] && STATE_TAX[byState[stateName][0].state]?.rate === 0 && (
                <span style={{ marginLeft: 8, fontSize: 11, fontWeight: 700, background: "var(--uf-green-100)", color: "var(--uf-green-900)", borderRadius: 4, padding: "2px 7px", letterSpacing: "0.05em", textTransform: "uppercase" }}>
                  No income tax
                </span>
              )}
            </h2>
            <div className="city-grid" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
              {byState[stateName].map((city) => (
                <Link
                  key={city.key}
                  href={cityPagePath(city.key)}
                  className="city-card"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    padding: "14px 16px",
                    background: "var(--uf-card)",
                    border: "1px solid var(--uf-border)",
                    borderRadius: 10,
                    textDecoration: "none",
                    transition: "border-color 0.15s, background 0.15s",
                  }}
                >
                  <Flag emoji={city.flag} size={16} />
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 14, fontWeight: 700, color: "var(--uf-green-900)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{city.name}</div>
                    <div style={{ fontSize: 12, color: "var(--uf-ink-3)", marginTop: 2 }}>
                      {formatMoney(city.col * 25)} target · {formatMoney(city.col)}/yr
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        ))}

        {/* Ranking links section */}
        <section style={{ marginTop: 48, marginBottom: 40 }}>
          <h2 style={{ fontSize: 22, fontWeight: 800, color: "var(--uf-green-900)", margin: "0 0 20px", letterSpacing: "-0.03em" }}>
            Compare cities by cost, strategy, or state
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 14 }}>
            {[
              { title: "Best States for FIRE", desc: "Tax-efficient + affordable states ranked", href: "/fire-number/best-states" },
              { title: "Cheapest Cities", desc: "Lowest cost of living for faster FIRE", href: "/fire-number/cheapest-cities" },
              { title: "Most Expensive Cities", desc: "Plan for high-cost living with exact targets", href: "/fire-number/most-expensive-cities" },
              { title: "No-Income-Tax States", desc: "Nine states where more income becomes savings", href: "/fire-number/no-income-tax-states" },
              { title: "FIRE by State", desc: "Compare all 50 states by retirement cost", href: "/fire-number/fire-by-state" },
            ].map((item) => (
              <Link
                key={item.title}
                href={item.href}
                style={{
                  textDecoration: "none",
                  background: "var(--uf-card)",
                  border: "1px solid var(--uf-border)",
                  borderRadius: 14,
                  padding: "18px 16px",
                  transition: "border-color 0.15s",
                }}
              >
                <div style={{ fontSize: 15, fontWeight: 700, color: "var(--uf-green-900)", marginBottom: 6 }}>
                  {item.title}
                </div>
                <div style={{ fontSize: 13, color: "var(--uf-ink-2)", lineHeight: 1.5 }}>
                  {item.desc}
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* FAQ Section */}
        <section style={{ marginTop: 48, background: "var(--uf-card)", border: "1px solid var(--uf-border)", borderRadius: 18, padding: "28px 24px" }}>
          <h2 style={{ fontSize: 24, color: "var(--uf-green-900)", margin: "0 0 18px", letterSpacing: "-0.02em" }}>
            FIRE number by city FAQ
          </h2>
          <div style={{ display: "grid", gap: 16 }}>
            <article style={{ borderTop: "1px solid var(--uf-border)", paddingTop: 16 }}>
              <h3 style={{ margin: "0 0 8px", color: "var(--uf-ink)", fontSize: 18 }}>Why does the FIRE number vary so much by city?</h3>
              <p style={{ margin: 0, color: "var(--uf-ink-2)", fontSize: 15, lineHeight: 1.75 }}>{VARY_ANSWER}</p>
            </article>
            <article style={{ borderTop: "1px solid var(--uf-border)", paddingTop: 16 }}>
              <h3 style={{ margin: "0 0 8px", color: "var(--uf-ink)", fontSize: 18 }}>Do I have to use the median cost of living for my city?</h3>
              <p style={{ margin: 0, color: "var(--uf-ink-2)", fontSize: 15, lineHeight: 1.75 }}>No. These pages show the baseline using each city&apos;s median cost of living, but your actual FIRE number depends on your desired retirement spending — which may be higher or lower than the median. Use the full <Link href="/fire-calculator" style={{ color: "var(--uf-green)", fontWeight: 700, textDecoration: "none" }}>FIRE calculator</Link> to input your specific number.</p>
            </article>
            <article style={{ borderTop: "1px solid var(--uf-border)", paddingTop: 16 }}>
              <h3 style={{ margin: "0 0 8px", color: "var(--uf-ink)", fontSize: 18 }}>What about state taxes — are they included?</h3>
              <p style={{ margin: 0, color: "var(--uf-ink-2)", fontSize: 15, lineHeight: 1.75 }}>The cost of living data is based on housing, food, transportation, and other cost factors, but does not embed income tax assumptions. States with no income tax (Florida, Texas, Nevada, Washington, etc.) have a structural tax advantage for retirees — something to consider when comparing cities across state lines.</p>
            </article>
            <article style={{ borderTop: "1px solid var(--uf-border)", paddingTop: 16 }}>
              <h3 style={{ margin: "0 0 8px", color: "var(--uf-ink)", fontSize: 18 }}>Can I use Lean FIRE or Fat FIRE targets instead?</h3>
              <p style={{ margin: 0, color: "var(--uf-ink-2)", fontSize: 15, lineHeight: 1.75 }}>Yes. Each city page shows Lean, Regular, and Fat FIRE targets as well as the monthly savings timeline to reach full FIRE in 10, 15, 20, or more years. Pick the variant that fits your desired lifestyle.</p>
            </article>
            <article style={{ borderTop: "1px solid var(--uf-border)", paddingTop: 16 }}>
              <h3 style={{ margin: "0 0 8px", color: "var(--uf-ink)", fontSize: 18 }}>How accurate is this for my exact situation?</h3>
              <p style={{ margin: 0, color: "var(--uf-ink-2)", fontSize: 15, lineHeight: 1.75 }}>These pages provide a realistic baseline, but your actual FIRE number depends on your specific spending, taxes, healthcare, Social Security timing, and withdrawal strategy. Use the full <Link href="/fire-calculator" style={{ color: "var(--uf-green)", fontWeight: 700, textDecoration: "none" }}>FIRE calculator</Link> and pressure-test your number with different assumptions before making major life decisions.</p>
            </article>
          </div>
        </section>

        {/* Bottom CTA */}
        <div style={{ marginTop: 48, background: "linear-gradient(135deg, var(--uf-green-900) 0%, var(--uf-green-700) 100%)", borderRadius: 16, padding: "32px 36px", textAlign: "center" }}>
          <h2 style={{ fontSize: 20, fontWeight: 800, color: "var(--uf-card)", margin: "0 0 10px" }}>
            Track your actual progress toward FIRE
          </h2>
          <p style={{ fontSize: 14, color: "rgba(255,255,255,0.75)", margin: "0 0 20px" }}>
            Log transactions, see your savings rate, and watch your FIRE date move closer every month.
          </p>
          <Link
            href="/?source=fire-number&start=onboarding"
            style={{
              display: "inline-block",
              background: "var(--uf-teal)",
              color: "var(--uf-green-900)",
              padding: "12px 28px",
              borderRadius: 8,
              fontSize: 14,
              fontWeight: 800,
              textDecoration: "none",
            }}
          >
            Start free — no credit card
          </Link>
        </div>
        <Sources keys={HUB_SOURCES} />
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: [
              {
                '@type': 'Question',
                name: 'Why does the FIRE number vary so much by city?',
                acceptedAnswer: { '@type': 'Answer', text: VARY_ANSWER },
              },
              {
                '@type': 'Question',
                name: 'Do I have to use the median cost of living for my city?',
                acceptedAnswer: { '@type': 'Answer', text: 'No. These pages show the baseline using each city\'s median cost of living, but your actual FIRE number depends on your desired retirement spending — which may be higher or lower than the median. Use the full FIRE calculator to input your specific number.' },
              },
              {
                '@type': 'Question',
                name: 'What about state taxes — are they included?',
                acceptedAnswer: { '@type': 'Answer', text: 'The cost of living data is based on housing, food, transportation, and other cost factors, but does not embed income tax assumptions. States with no income tax (Florida, Texas, Nevada, Washington, etc.) have a structural tax advantage for retirees — something to consider when comparing cities across state lines.' },
              },
              {
                '@type': 'Question',
                name: 'Can I use Lean FIRE or Fat FIRE targets instead?',
                acceptedAnswer: { '@type': 'Answer', text: 'Yes. Each city page shows Lean, Regular, and Fat FIRE targets as well as the monthly savings timeline to reach full FIRE in 10, 15, 20, or more years. Pick the variant that fits your desired lifestyle.' },
              },
              {
                '@type': 'Question',
                name: 'How accurate is this for my exact situation?',
                acceptedAnswer: { '@type': 'Answer', text: 'These pages provide a realistic baseline, but your actual FIRE number depends on your specific spending, taxes, healthcare, Social Security timing, and withdrawal strategy. Use the full FIRE calculator and pressure-test your number with different assumptions before making major life decisions.' },
              },
            ],
          }),
        }}
      />
    </>
  );
}
