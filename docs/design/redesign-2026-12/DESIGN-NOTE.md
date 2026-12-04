# Website look + mascot: decision (John, 2026-12-04)

## Direction
Consumer (ToC) money app with a mascot. Keep fintech discipline, add warmth.
- Rejected: pastel colour swaps (v1), abstract concepts road/almanac/sunrise (v2), B2B fintech (v3, "too ToB"), flame Ember (v4).
- Keep: one real chart per page, big tabular numbers (small cents), colour only for meaning, thin line icons (no emoji as icons), label + value rows.
- Warmth: cream page #FFF8F0, white cards 26px radius with soft shadow, purple accent #5B4BC4, friendly sentences from the mascot.

## Mascot: Bean the firefly (option B3)
- Simple blob body + big eyes do all the talking + leaf-ear wings + glow from inside (belly fades to mint).
- Colours: body #5B4BC4, glow #7FF0C4, wings #C9C0FF, eyes white.
- Moods: hello (happy), you did it (cheer + sparkles), add data (puzzled tilt + ?), nothing yet (sleep).
- Buddies: same shape, own body/glow/wing colours (Sam = orange). Optional single accessory later.
- Principles taken from Dots and Grok Bot: one simple shape, eyes carry mood, readable at 24px, motion shows state, one family. Not copied.
- Where it lives: Home greeting bubble, top of the freedom chart, buddy card (you + buddy), empty states, logo mark in the sidebar.

## Files (this folder)
- final/bean-final.png: sheet (moods, buddies, sizes, night, colours)
- final/home-*.png + final/home.html: Home mock (light/dark, desktop/390)
- final/bean.js: SVG generator; final/bean-layers.svg: named layers for Rive
- v5/rive-plan.md: state machine (mood 0-3, tap, progress) and runtime notes

## Rive
- Animations are built in the Rive editor by John or a Rive animator (~half a day) from final/bean-layers.svg.
- Web: @rive-app/react-canvas. Phone: needs a new store build (not Expo Go / JS update).
- Stopgap: SVG Bean with CSS (web) / Reanimated (phone) float, blink, glow pulse.

## Next
Restyle the web app to this look page by page, starting with Home + buddy card (MR !33), then phone.
