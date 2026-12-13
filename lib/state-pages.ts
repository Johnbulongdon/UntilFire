import { CITIES, STATE_TAX, isUS } from '@/lib/fire-data'
import { fireNumberTitle } from '@/lib/seo'
import { formatMoney } from '@/lib/money'

export const STATE_NAMES: Record<string, string> = {
  ca: 'California',
  ny: 'New York',
  nyc: 'New York City',
  tx: 'Texas',
  fl: 'Florida',
  wa: 'Washington',
  or: 'Oregon',
  co: 'Colorado',
  il: 'Illinois',
  ma: 'Massachusetts',
  ga: 'Georgia',
  nc: 'North Carolina',
  az: 'Arizona',
  nv: 'Nevada',
  tn: 'Tennessee',
  mi: 'Michigan',
  pa: 'Pennsylvania',
  oh: 'Ohio',
  mn: 'Minnesota',
  ut: 'Utah',
  in_us: 'Indiana',
  mo: 'Missouri',
  wi: 'Wisconsin',
  ne: 'Nebraska',
  dc: 'Washington D.C.',
  md: 'Maryland',
  ct: 'Connecticut',
  ri: 'Rhode Island',
  va: 'Virginia',
  la: 'Louisiana',
  id: 'Idaho',
  nm: 'New Mexico',
  sc: 'South Carolina',
  al: 'Alabama',
  ar_us: 'Arkansas',
  ia: 'Iowa',
  nd: 'North Dakota',
  ok: 'Oklahoma',
  ks: 'Kansas',
  vt: 'Vermont',
  me: 'Maine',
  nj: 'New Jersey',
  nh: 'New Hampshire',
  ms: 'Mississippi',
  wy: 'Wyoming',
  ak: 'Alaska',
  sd: 'South Dakota',
  wv: 'West Virginia',
  mt: 'Montana',
  hi: 'Hawaii',
  ky: 'Kentucky',
  de_us: 'Delaware',
}

/**
 * City tax keys are sometimes more specific than the state geography used by
 * the SEO reference. New York City has its own tax key, but it is still part
 * of New York when we aggregate and publish state comparisons.
 */
export function stateReferenceKey(stateKey: string): string {
  return stateKey === 'nyc' ? 'ny' : stateKey
}

export function formatStateAbbreviation(stateKey: string): string {
  if (stateKey === 'nyc') return 'NY'
  return stateKey.replace(/_us$/, '').toUpperCase()
}

const STATE_SLUG_MAP: Record<string, string> = {
  california: 'ca',
  texas: 'tx',
  florida: 'fl',
  newyork: 'ny',
  washington: 'wa',
  oregon: 'or',
  colorado: 'co',
  illinois: 'il',
  massachusetts: 'ma',
  georgia: 'ga',
  northcarolina: 'nc',
  arizona: 'az',
  nevada: 'nv',
  tennessee: 'tn',
  michigan: 'mi',
  pennsylvania: 'pa',
  ohio: 'oh',
  minnesota: 'mn',
  utah: 'ut',
  indiana: 'in_us',
  missouri: 'mo',
  wisconsin: 'wi',
  nebraska: 'ne',
  maryland: 'md',
  connecticut: 'ct',
  rhodeisland: 'ri',
  virginia: 'va',
  louisiana: 'la',
  idaho: 'id',
  newmexico: 'nm',
  southcarolina: 'sc',
  alabama: 'al',
  arkansas: 'ar_us',
  iowa: 'ia',
  northdakota: 'nd',
  oklahoma: 'ok',
  kansas: 'ks',
  vermont: 'vt',
  maine: 'me',
  newjersey: 'nj',
  newhampshire: 'nh',
  mississippi: 'ms',
  wyoming: 'wy',
  alaska: 'ak',
  southdakota: 'sd',
  westvirginia: 'wv',
  montana: 'mt',
  hawaii: 'hi',
  kentucky: 'ky',
  delaware: 'de_us',
}

function slugToState(slug: string): string | null {
  return STATE_SLUG_MAP[slug.toLowerCase()] || null
}

function stateToSlug(stateKey: string): string {
  const name = STATE_NAMES[stateKey]
  if (!name) return stateKey
  return name.toLowerCase().replace(/\s+/g, '').replace(/\./g, '')
}

export function getStatePageSlug(stateKey: string): string {
  // NYC's tax key is its own, but its state page is New York's. Without this
  // the NYC and Brooklyn pages linked /states/newyorkcity, a redirect.
  return stateToSlug(stateReferenceKey(stateKey))
}

export function getCitiesForState(stateKey: string): typeof CITIES {
  return CITIES.filter((city) => isUS(city.state) && stateReferenceKey(city.state) === stateKey)
}

export interface StatePage {
  stateKey: string
  slug: string
  stateName: string
  cities: typeof CITIES
  fireTarget: number
  avgCityColAccross: number
  cheapestCity: (typeof CITIES)[number]
  mostExpensiveCity: (typeof CITIES)[number]
  noIncomeTax: boolean
  taxRate: number
  taxLabel: string
  title: string
  description: string
  canonicalUrl: string
  heroTitle: string
  /** "1 city" or "12 cities": a count that reads right for states with one. */
  cityCountLabel: string
}

// Generate all state pages
const allStates = new Set(CITIES.filter((c) => isUS(c.state)).map((c) => stateReferenceKey(c.state)))

export const statePages: StatePage[] = Array.from(allStates)
  .map((stateKey) => {
    const cities = getCitiesForState(stateKey)
    if (cities.length === 0) return null

    const slug = getStatePageSlug(stateKey)
    const stateName = STATE_NAMES[stateKey] || stateKey
    const citiesByCost = [...cities].sort((a, b) => a.col - b.col)
    const avgCol = Math.round(cities.reduce((sum, c) => sum + c.col, 0) / cities.length)
    const fireTarget = avgCol * 25
    const taxInfo = STATE_TAX[stateKey]
    const noIncomeTax = taxInfo?.rate === 0
    const cityCountLabel = cities.length === 1 ? '1 city' : `${cities.length} cities`

    return {
      stateKey,
      slug,
      stateName,
      cities: [...citiesByCost].reverse(),
      fireTarget,
      avgCityColAccross: avgCol,
      cheapestCity: citiesByCost[0],
      mostExpensiveCity: citiesByCost[citiesByCost.length - 1],
      noIncomeTax,
      taxRate: taxInfo?.rate ?? 0,
      taxLabel: taxInfo?.label ?? 'State taxes apply',
      cityCountLabel,
      // Answer in the title (D-158): the average FIRE target the page shows.
      title: fireNumberTitle(stateName, fireTarget),
      description: `${formatMoney(fireTarget, { style: 'compact' })} is the average FIRE number across ${cityCountLabel} in ${stateName}: 25× an average local cost of living of ${formatMoney(avgCol)} a year. ${noIncomeTax ? 'No state income tax.' : `State tax: ${taxInfo?.label || 'state taxes apply'}.`} See the target for each city.`,
      canonicalUrl: `https://www.untilfire.com/fire-number/states/${slug}`,
      heroTitle: `FIRE Number & Cost of Living in ${stateName}`,
    }
  })
  .filter((p): p is StatePage => p !== null)

export function getStatePage(slug: string): StatePage | null {
  return statePages.find((p) => p.slug === slug) || null
}

