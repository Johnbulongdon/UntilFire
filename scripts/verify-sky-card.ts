/**
 * Sky card (D-157): the picture shows days only, from 1 to 365.
 * Run: npm run test:sky-card
 */
import { readFileSync } from 'node:fs'
import { skyCardDays, skyCardLines, SKY_SHARE_URL } from '../lib/sky-card.ts'

const checks: { name: string; ok: boolean }[] = []
const check = (name: string, ok: boolean) => checks.push({ name, ok })

check('0 days has no card', skyCardDays(0) === null)
check('missing or NaN has no card', skyCardDays(null) === null && skyCardDays(NaN) === null && skyCardDays(undefined) === null)
check('negative has no card', skyCardDays(-3) === null)
check('whole days pass', skyCardDays(23) === 23 && skyCardDays(23.9) === 23)
check('capped at 365', skyCardDays(900) === 365)
check('singular for one day', skyCardLines(1).unit === 'day of every year.' && skyCardLines(2).unit === 'days of every year.')
check('link tags the source and carries nothing else', SKY_SHARE_URL === 'https://www.untilfire.com/?source=share-sky')
const button = readFileSync(new URL('../app/components/SkyShareCard.tsx', import.meta.url), 'utf8')
check('the share event never sends the count', !/trackSkyCardShared\([^)]*(count|days)/.test(button))

const failed = checks.filter((c) => !c.ok)
for (const c of checks) console.log(`${c.ok ? 'PASS' : 'FAIL'}  ${c.name}`)
if (failed.length) process.exit(1)
