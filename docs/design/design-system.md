# UntilFire Design System — Next Horizon

Approved by John, 29 October 2026. This replaces the v3 Warm presentation across the website, native app, public pages and admin. Historical choices remain in the decision log; this file defines the current visual contract.

## Brand

Black sunrise and winding path, paired with the outlined Inter UntilFire wordmark. Masters and exports live in `public/brand/`; compatible legacy logo URLs resolve to the new artwork. Use the supplied geometry, never redraw the mark or typeset an approximate lockup. Black artwork on light/yellow; white artwork on charcoal. Keep one mark-height of clear space. Do not distort, rotate, add shadows or gradients.

## Colours

| Role | Hex |
| --- | --- |
| Ink / primary action | #151719 |
| Freedom / main accent | #FFE58A |
| Mint | #E3F7EF |
| Lilac | #EEE9FA |
| Blue | #E8F3FF |
| Pink | #FBE7F2 |
| Ground | #F8F8FB |
| Card | #FFFFFF |
| Secondary ink | #5C6170 |

Pastels group content. They do not replace positive, warning or negative financial meanings. Use black text on pastel cards in either theme. Dark mode uses charcoal surfaces, readable light ink and the same accents. Dark accent fills: mint #213F35, lilac #363048, blue #26384D, pink #432C3D; use the `--uf-*` tokens, never hard-coded hexes. Large Home panels (Today, Until payday) go charcoal in dark mode with a small colour chip by the title, so the yellow freedom card stays the one big colour (D-141). Legacy `green` and `teal` token names remain compatibility aliases; they no longer mandate those hues.

Transaction amounts (31 October 2026): income uses `--uf-pos-ink` with +, spending uses `--uf-neg-ink` with −, and transfers use `--uf-move-ink` (blue, #2F5DA8 light / #9FC3F2 dark) with ⇄, because a transfer moves money between the user's own accounts and is neither in nor out. Each pairs colour with a sign so meaning never depends on colour alone; all pass 6:1 on cards in both themes.

## Category fills — lighter palette B

Approved 29 October: blue `#B9D9F7`, peach `#FFD4B8`, mint `#BCE9DA`, yellow `#FFE58A`, pink `#F4CEE3`, lime `#CDE6AE`, lilac `#D9CEF3`, rose `#F7C6CB`, neutral `#DED8CD`. Shared source: `lib/categories.ts`, used by web and phone. Use readable theme ink for labels; category fills are not text colors. Keep semantic loss/shortfall ink and patterns. Legacy saved hues map to their matching pastel family at display time without changing stored financial data.

## Type and shape

Inter 400, 500, 600, 700, 800, bundled locally on web and native. Tabular numerals for financial values. Clear bold headings, short labels, one idea per card. Rounded cards 24–28px; black pill actions; equal full-width welcome actions on phone. No serif display typography, heavy button lips, mascot, decorative glow or media-player controls.

## Journey

Goal → City → Pay frequency → Monthly income → Monthly expenses/saved → Saved and invested → Age → Worry → Housing → Investing → Freedom date → Life → Freedom number → Monthly picture → Try one improvement → Save account → Home. Optional questions allow Skip. Required money fields accept explicit numbers. Preserve the real projection, currency conversion and account saving; example data is labelled and only belongs on public examples.

Monthly savings is the default. A single improvement button says Use updated plan when changed and Use original plan at its original amount. No assumptions links or Change my answers prompt at the final review; inputs remain editable after Home. Bank connection remains optional after value. Typical city savings is a research to-do, never invented data.

## Motion and accessibility

Short coordinated transitions and reactions; reduced-motion support; numeric focus must survive edits. Keyboard access, labelled inputs, visible focus and sufficient contrast remain required. Use flexible layouts at 390px and desktop widths; never hide actual content behind a mock toolbar.

## Release

This migration is reviewed on `codex/next-horizon-rebrand`, based on origin/main d8ad674a71fddf284a96718ea8be7c3b30c57a2b. It is not a production release. Keep money logic and current security work separate. Native icon/splash changes need a store build and a separately authorized phone release.

## Until payday — C

Approved 29 October: show future cash from today to payday at real date spacing, with one readout above the chart and individually selectable bills. Mouse movement and horizontal touch dragging inspect points. Keep keyboard/screen-reader adjustment and Previous/Next buttons. No visible range slider, stacked category icons or +N aggregation. Keep Money navigation separate from inspection. Negative cash keeps an explicit shortfall label and zero reference. Shared presentation helpers: lib/payday-chart.ts. Money calculations remain lib/payday-line.ts / Until payday D-90; no changes to amounts or saved data.

## Browser interaction and motion

Short feedback, not constant movement: 120–160ms hover/press, 180ms disclosures, 240ms section/result entry, up to 300ms question choreography. Preserve focused fields, original answers and financial values. Animate section containers without remounting their editors. Respect system reduced motion and cancel active section motion if that preference changes. Decorative onboarding panels collapse at narrow widths; useful monthly numbers stay. Loading placeholders announce loading and never display invented balances. Public example controls are clearly labelled and use the existing engine; they do not save to an account.

## Browser calendar — marked dates B

Transactions calendar and Money → Calendar use the same marked month: Sunday-first, quiet date cells, pastel category payment labels, yellow incoming-payment labels and full selected-day details below. Keep every same-day payment. Narrow cells use compact amounts in the display currency, with exact amounts in accessible labels and details. Keep line/bars alternatives and the existing recorded/expected distinction, recurrence sources and cash/contribution actions. This browser presentation does not change native money logic or release the phone app.

Calendar clarification (29 October): only scheduled bills and income/payday appear in date cells and selected-day details. Do not fill the calendar with bank transactions. Preserve original occurrence dates as today advances. Forecast catch-up dates are for cash planning only, never for calendar placement.

## Public landing — connected example (30 October 2026)

John selected original landing option 2, with space reserved for directory badges. Use a centered hero, three pastel product regions (monthly picture, freedom projection, marked bills calendar), a single connected preview without Home/Money/Plan selectors and a separate extra-income-saved scenario. Keep public examples explicitly labeled and separate from saved accounts. Use the shared calculation helper, whole monthly amounts and the established logo/palette/type. Preserve all directory verification links and images in a wrapping Listed on tray near the footer, with readable link fallbacks when images fail. Preserve pricing, metadata, useful calculator/city navigation and the existing onboarding entry. John subsequently requested no landing FAQ or article appendage: end with grouped navigation and legal links, after the badge tray; keep detailed explanations on existing Learn/calculator pages. Remove FAQ schema when removing the FAQ. Implemented on `codex/landing-connected-preview`; review and publication pending.

Landing closing section follow-up: make the free starting plan a full mint invitation with an included-plan visual and a working onboarding action, using library icons and the approved logo. Keep Pro prices secondary and badges compact; preserve the rest of the approved landing.

Landing conversion selection: Include 1 (hero message), 2 (reassurance), 3 (multiple rotating user stories); skip 4 (founder) and 5 (savings-result redesign). Use genuine attributed quotes and approved portraits, never fabricated testimonials. Until supplied, the public story list is empty/hidden; localhost ?preview-stories=1 previews four visibly labeled placeholder cards. Superseded: the one-card rotator was rejected. Follow the approved compact multi-card mock: continuous right-to-left rail, three visible cards plus a next-card glimpse on desktop, one plus a glimpse on phone, drag/swipe and previous/pause/next. Pause on hover/focus and with reduced motion. Membership duration is optional and computed only from an approved date. Human presentation comes from real attribution and portraits when supplied.

Approved review-rail visual target: exec-30a09b8a-4004-4fc8-87de-a5f7ed32b35a.png from the task generated-images folder. Keep the section on the page base, using individual lilac, butter, mint and blue cards; no giant enclosing lilac panel. Fictional sample portraits and quotes match the local concept and remain behind the explicit localhost preview flag. The public approved story list remains empty pending genuine testimonials. Generated demo portrait asset: public/landing/testimonial-demo-portraits.webp, built-in ImageGen, four fictional candid portraits, never real customers.

Final review-rail refinement (30 October): remove all visible arrow/playback buttons and progress dots. Preserve continuous scrolling, hover/focus pause, card tap/click pause/resume, swipe/drag, Space pause/resume and arrow-key browsing. Reduced motion stops auto-scroll. Keep membership dates optional and approved. The labeled fictional demo is local-only; genuine public stories remain pending.

Landing refinement approved 30 October: the current hero wording is locked. Phone spacing is tighter with unboxed reassurance; savings interaction gets a direct drag prompt and short reduced-motion-aware result feedback. Free/Pro bank allowances are visual tiles (one vs unlimited) using existing pricing constants. Footer directory badges are small grayscale links with full-color hover/focus, preserved image URLs/attributes and no enclosing promotional panel.

Approved global-planning chapter: light mint/lilac interactive globe with yellow accent, city markers and short city-selection buttons; Different cities. Different living costs. See what could work for you. No currency pills or banking coverage promise. Example annual USD costs use the existing city dataset. Approved backdrop motion uses the existing artwork, no moving content, pointer and scroll response, a brief entrance and reduced-motion fallback.

## Remaining web surfaces — 31 October 2026
Explore city cards use mint, dark ink and yellow amount badges. Referral hero/closing bands use lilac/mint with fixed dark ink. Portfolio tools use shared theme tokens and supplied logo; exported graphics and the printable freedom report use the fixed light Next Horizon palette. Admin uses theme-aware panels, pill navigation/actions and readable fields. Import and budget dialogs inherit shared surfaces and semantic status ink rather than hard-coded dark backgrounds. Keep chart series and financial meaning distinguishable.

## Popups and confirms — 1 November 2026

Popups use `--uf-card` with a `--uf-border` line, `--uf-r-modal` corners, `--uf-scrim` behind and `Button` pills; never a hard-coded white box, so dark mode follows. Ask "are you sure?" with `ConfirmDialog` (components/ui), never the browser's `confirm()`; focus starts on the safe choice. Prefer Undo when the action is reversible. Tour and onboarding use product icons, not emoji.

## Date picker — 1 November 2026

Web date fields use `DateField` (components/ui), never `<input type="date">`, whose browser popup ignores our type, corners and dark mode. The field shows "Mon, Nov 30, 2026" with a calendar icon; the popup is a `--uf-card` panel with `--uf-r-card` corners, Sunday-first like the Calendar, today in freedom yellow with fixed dark ink, the chosen day in ink, and a black Today pill (plus Clear when the date is optional). Value stays a "YYYY-MM-DD" string. Keyboard: arrows, Page Up/Down, Enter, Esc. Styles: `.uf-date-*` in app/globals.css.

## Checkbox — 1 November 2026

Web tick boxes use `Checkbox` (components/ui), never a bare `<input type="checkbox">`, whose browser square ignores our corners and dark mode. It is a real checkbox underneath, so labels, keyboard and screen readers work unchanged. Unticked: a 20px box with 6px corners, `--uf-border-2` edge on `--uf-card`. Ticked: an `--uf-ink` box with a `--uf-card` tick, so it flips correctly in dark mode. `size="sm"` (16px) for dense rows such as Leave out. Disabled fades to 45%. Focus ring 2px `--uf-ink`. Put the label text after the box with a 10px gap, one option per row. Styles: `.uf-check` in app/globals.css.

## Native supporting surfaces

31 October refinement: Money shortcuts and Plan tools use multiple approved pastel fills, with fixed dark ink in either theme. Profile uses pastel settings/FIRE-type icon wells. Summary chips use yellow freedom, blue budget and mint safety. Black primary actions and existing semantic financial status colours remain distinct. Contribution rungs retain numbers and labels alongside decorative pastel bars; unfilled steps use theme ink. See mobile-pastels/README.md for implementation checks and device limitations.

## Yellow means freedom; public pages share the night sky (8 Dec 2026)

Taste audit, approved by John. `PageSky` is yellow only with `tone="freedom"` (the Freedom Date). Every other page header is the plain card (`.uf-sky--plain`, `--uf-card`, charcoal in dark mode). Public calculator pages (`/fire-calculator`, salary and retire-at pages) open with `PublicSkyBand`: night sky, Bean, the page H1 and one main number in `#FFE58A`, in both themes. Public input labels use `Field plain` (sentence case, 14px/600), not the small all-caps label. One main button per screen; repeats are text links. No emoji in the UI: add new glyphs to `EmojiIcon`.
