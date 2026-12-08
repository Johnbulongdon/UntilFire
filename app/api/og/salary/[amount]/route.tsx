import { BRAND, BRAND_LOCKUP_DATA_URI } from '@/lib/brand'
import { brandOgFonts } from '@/lib/brand-og'
import { compactTarget, getSalaryPage } from '@/lib/salary-fire'
import { ImageResponse } from 'next/og'

export const runtime = 'nodejs'
export const revalidate = 86400 // Cache for 24 hours

/** Salary page share image: "$60k salary: FIRE in about 15 years at 50% saved", on the yellow freedom card. */
export async function GET(_req: Request, { params }: { params: Promise<{ amount: string }> }) {
  const { amount } = await params
  const page = getSalaryPage(amount)
  if (!page) return new Response('Salary not found', { status: 404 })

  // The page's own 50% row, the same figures as its "save half" sentence.
  const half = page.rows.find((r) => r.ratePct === 50)
  if (!half || half.years == null) return new Response('Salary not found', { status: 404 })
  const years = Math.round(half.years)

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
            {page.label} salary, saving 50%
          </div>
          <div style={{ display: 'flex', fontSize: 120, fontWeight: 800, lineHeight: 1, letterSpacing: '-4px' }}>
            FIRE in ~{years} years
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 26, fontWeight: 700 }}>
          <span>FIRE number {compactTarget(half.target)} · {compactTarget(half.spending)} a year spent</span>
          <span>untilfire.com</span>
        </div>
      </div>
    ),
    { width: 1200, height: 630, fonts },
  )
}
