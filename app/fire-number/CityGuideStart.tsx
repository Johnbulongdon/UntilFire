import type { City } from '@/lib/fire-data';
import { costRangeFor, isUS, US_CITY_COST_DATA_UPDATED } from '@/lib/fire-data';
import { formatMoney } from '@/lib/money';
import { getCityComparisons } from '@/lib/city-comparisons';
import CityComparisonMap from './CityComparisonMap';
import CityPlanLink from './CityPlanLink';
import './city-guide.css';

/** `explorer` replaces the comparison map for the location explorer pilot (Austin), so a page has one map. */
export default function CityGuideStart({ city, slug, explorer }: { city: City; slug: string; explorer?: React.ReactNode }) {
  const range = costRangeFor(city);
  const us = isUS(city.state);
  const cityName = city.name.split(',')[0];
  return <div className="city-guide-start">
    <section className="city-guide-hero">
      <h1>What would it take to retire in {city.name}?</h1>
      <div className="city-guide-freedom">
        <span className="city-guide-label">Freedom number · USD</span>
        <div className="city-guide-number">{formatMoney(city.col * 25)}</div>
        <span className="city-guide-sub">25× the city’s yearly spending</span>
      </div>
      <div className="city-guide-facts">
        <div><i aria-hidden="true">🏠</i><strong>{formatMoney(city.col / 12)}</strong><span>Monthly spending</span></div>
        <div><i aria-hidden="true">📊</i><strong>{range ? `${formatMoney(range.low, { style: 'compact' })}${range.capped ? '+' : `–${formatMoney(range.high, { style: 'compact' })}`}` : formatMoney(city.col, { style: 'compact' })}</strong><span>{range ? 'Yearly range' : 'Yearly spending'}</span></div>
      </div>
      <p className="city-guide-note">{us ? `Cost data: US Census Bureau rents (American Community Survey), reviewed ${US_CITY_COST_DATA_UPDATED}.` : 'Illustrative USD comparison baseline, not a local-currency household budget.'} {range && `Annual spending range: ${formatMoney(range.low)}${range.capped ? ' or more' : `–${formatMoney(range.high)}`}.`} <a href="#city-guide-sources">Sources & assumptions</a></p>
    </section>
    <section className="city-guide-product" aria-labelledby="city-plan-heading">
      <h2 id="city-plan-heading">That’s the city. Now see your own path.</h2>
      <ol className="city-guide-steps"><li>Start</li><li>Timeline</li><li>Progress</li></ol>
      <CityPlanLink cityKey={city.key} cityName={cityName} slug={slug} />
      <p className="city-guide-note">Explore your timeline first. Create an account when you want to save your plan.</p>
    </section>
    {explorer ?? <CityComparisonMap cities={getCityComparisons(city)} />}
    <details className="city-guide-details"><summary id="city-guide-sources">Data sources & assumptions</summary>
      <p>{us ? 'The US spending baseline combines Census median gross rent with a $34,000 national non-housing allowance. The range reflects renter medians and Census uncertainty; it is not a full local household budget.' : 'This international baseline is an illustrative spending estimate stored in US dollars. It is not a Census estimate or a live local-currency quote. Replace it with your actual spending in your personal plan.'}</p>
      <p>The target is annual spending × 25. Retirement length, taxes, healthcare and investment outcomes can change the amount you need.</p>
      {us && <p><a href="https://api.census.gov/data/2024/acs/acs5/groups/B25113.html">Census recent-mover rent table</a> · <a href="https://api.census.gov/data/2024/acs/acs5/groups/B25064.html">Census all-renter fallback table</a></p>}
    </details>
  </div>;
}
