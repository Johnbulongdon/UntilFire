# UntilFire new look — build spec (approved by John 2026-12-04)

Source mocks: `docs/design/redesign-2026-12/` (copied from the design thread).
- `yellow/` = the APPROVED look (b.css tokens, home/freedom/budget, starlight Free days).
- `pages/` = layout reference for the other pages (older purple colours: re-colour them with yellow/b.css tokens).
- `final/` = Bean mascot (bean.js generator, bean-layers.svg for Rive later).
- `*.png` next to each html = what it must look like.

## Rules
- Main colour: logo yellow #FFE58A, ink #151719. Logo unchanged.
- Bean mascot: purple body #5B4BC4, mint glow #7FF0C4, wings #C9C0FF. Moods: happy, cheer, think, sleepy. Bean only at key moments (greeting, empty states, Free days, celebrations). Never on every card.
- Tokens: take every CSS var from `yellow/b.css` (light `:root` and `.dark`). Web: put them in the existing global CSS variables (replace Next Horizon values, keep the var names the code already uses where possible). Phone: same values in the mobile theme file.
- Page shape: a "sky" hero at top (yellow radial gradient, faint dot grid, huge number 76px/700, -0.055em), then a white "sheet" of 28px-radius cards that overlaps the sky by 56px.
- Numbers: Inter, tabular, big. One real chart per page with gradient fill.
- Line icons only, no emoji in UI. Colour only for meaning (green in, red out, blue transfer stays).
- Glass tab bar on phone (blur, 24px radius, floating 16px from edges).
- Free days card = `yellow/starlight.html` exactly: black ceiling, one tiny gold star per free day in a galaxy band, faint cool stars for the rest, shooting star, thin Inter 200 number, sleepy Bean, footer "Jan 1 — <today>" and "+N this month". Stars placed with a seeded blue-noise sampler so they never move between renders. Respect reduced motion; gentle twinkle only.
- Motion: CSS (web) / Reanimated (phone) float + blink + glow for Bean. Rive comes later; keep Bean as one component so it can be swapped.
- Do NOT change any money math, data loading, or copy meaning. Style only.
- Check light + dark, 390px + desktop.

## Order (one MR each, web + phone matched)
1. Tokens + Bean component + Home (incl. starlight Free days).
2. Freedom age, Budget, Transactions.
3. Calendar, Net worth, Contributions, Insights, Profile.
4. Landing + sign-up.
5. Freedom buddy cards (MR 33, branch claude/freedom-buddy) restyled.
