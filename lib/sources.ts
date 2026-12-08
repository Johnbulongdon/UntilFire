/**
 * External sources the site's pages already cite, in one place so a page can
 * list them under "Sources" without retyping URLs. Add a source here only
 * when the page's maths or data actually uses it.
 */
export const SOURCES = {
  bengen: {
    label: 'William P. Bengen, "Determining Withdrawal Rates Using Historical Data" (1994)',
    href: 'https://www.financialplanningassociation.org/sites/default/files/2021-04/MAR04%20Determining%20Withdrawal%20Rates%20Using%20Historical%20Data.pdf',
  },
  trinity: {
    label: 'Cooley, Hubbard and Walz, "Retirement Savings: Choosing a Withdrawal Rate That Is Sustainable" (Trinity Study, 1998)',
    href: 'https://www.aaii.com/journal/article/retirement-savings-choosing-a-withdrawal-rate-that-is-sustainable',
  },
  blsCpi: {
    label: 'US Bureau of Labor Statistics, Consumer Price Index',
    href: 'https://www.bls.gov/cpi/',
  },
  censusRent: {
    label: 'US Census Bureau, American Community Survey: gross rent for recent movers (B25113)',
    href: 'https://api.census.gov/data/2024/acs/acs5/groups/B25113.html',
  },
  irsEarlyWithdrawal: {
    label: 'IRS, Topic no. 557: Additional tax on early distributions from traditional and Roth IRAs',
    href: 'https://www.irs.gov/taxtopics/tc557',
  },
  irsBrackets: {
    label: 'IRS, Federal income tax rates and brackets',
    href: 'https://www.irs.gov/filing/federal-income-tax-rates-and-brackets',
  },
  ssaClaimingAge: {
    label: 'US Social Security Administration, Effects of early or delayed retirement on benefits',
    href: 'https://www.ssa.gov/benefits/retirement/planner/agereduction.html',
  },
} as const

export type SourceKey = keyof typeof SOURCES

/** The 4% rule and 25x target rest on these two studies. */
export const FOUR_PERCENT_RULE_SOURCES: SourceKey[] = ['bengen', 'trinity']
