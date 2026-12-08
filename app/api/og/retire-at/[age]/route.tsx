import { BRAND, BRAND_LOCKUP_DATA_URI } from '@/lib/brand'
import { brandOgFonts } from '@/lib/brand-og'
import { formatMoney } from '@/lib/money'
import { EARLY_RATE, SPENDING_EXAMPLES, STANDARD_RATE, getRetireAtPage, numberNeeded, roundNeeded } from '@/lib/retire-at'
import { ImageResponse } from 'next/og'

export const runtime = 'nodejs'
export const revalidate = 86400 // Cache for 24 hours

/** /retire-at share image: the page's answer, "Retire at 45: $1.5M", on the yellow freedom card. */
export async function GET(_req: Request, { params }: { params: Promise<{ age: string }> }) {
  const { age } = await params
  const page = getRetireAtPage(age)
  if (!page) return new Response('Age not found', { status: 404 })

  // The same example the page leads with: the middle spending example at 4%.
  const spend = SPENDING_EXAMPLES[1]
  const needed = formatMoney(roundNeeded(numberNeeded(spend, STANDARD_RATE)), { style: 'compact' })
  const careful = formatMoney(roundNeeded(numberNeeded(spend, EARLY_RATE)), { style: 'compact' })

  const fonts = await brandOgFonts()
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%', height: '100%', display: 'flex', flexDirection: 'column',
          justifyContent: 'space-between', background: BRAND.yellow, color: BRAND.ink,
          padding: '58px 70px', fontFamily: 'Inter',
        }}
      >
        <img src={BRAND_LOCKUP_DATA_URI} width={216} height={42} alt="UntilFire" />
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', fontSize: 40, fontWeight: 700, marginBottom: 12 }}>
            Retire at {page.age}
          </div>
          <div style={{ display: 'flex', fontSize: 136, fontWeight: 800, lineHeight: 1, letterSpacing: '-5px' }}>
            {needed}
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 26, fontWeight: 700 }}>
          <span>at {formatMoney(spend)} a year · 4% rule · {careful} at {EARLY_RATE}%</span>
          <span>untilfire.com</span>
        </div>
      </div>
    ),
    { width: 1200, height: 630, fonts },
  )
}
