# Night to Dawn — a proposed future look (not adopted)

**Status:** Proposed, parked. Recorded 2026-10-26 so the idea is not lost.
John chose to improve the current v3 Warm look first; nothing here changes the
design system, the default theme or the copy until a decision says so.

## What it is

A cinematic, dark-first look where progress lights the sky. You start at night;
each saved month warms the horizon and the sun rises toward the freedom date.
Finished Today days could show as stars (a count, never a streak).

- **Ground:** near-black navy (#070B16) with deep indigo surfaces and thin lines.
- **Accent:** dawn gold (#FFD6A0) and a soft sun (#FFC985); teal stays for
  progress; green stays the only action colour (#2FA383 on dark).
- **Type:** a serif display for headlines and the date (mocked in Instrument
  Serif), a clean sans for UI (mocked in Geist), mono for every number.
- **Motion:** slow and purposeful — lines draw in, bars fill, the sun drifts,
  the reveal turns night to dawn. Reduced motion shows final states.

Mocks: the "UntilFire Motion Directions" canvas (claude.ai artifact, private to
John). The Directions page compares A Paper Sunrise, B Night to Dawn and C
Ember; the "B · App pages" page applies B to the website, web Home and phone
Home, Money, Plan and the first result. B was judged the most premium.

## The copy idea that came with it

Lead with personal finance, keep freedom as the horizon. "Find the day work
becomes optional" undersells an app that budgets, tracks and plans every day.

- Website headline: "Your money, with a direction." Then budgeting, tracking
  and planning, with the freedom year getting closer as you use it.
- First result: "Your plan so far: you're on track for work to be optional by
  2041. That's with what you save today." Then "You can do more" and moves.
- Home: this month first (spent, safe to spend, Today), the horizon beneath.

## What adopting it would reverse

- **Cream by default** for every visitor (`app/layout.tsx`, theme script
  comment). B makes dark the default and light the option.
- **"Lead with freedom and the guided path"** (CLAUDE.md product constraints).
  The copy idea leads with personal finance instead.
- **v3 Warm design system** (`docs/design/design-system.md`): new fonts and a
  new dark palette, mirrored in `mobile/src/theme/colors.ts`.

Each needs its own entry in [the decision log](../DECISIONS.md) before work
starts.

## If it is picked up

Structure, navigation, data and maths stay; the visual layer changes. Most
colour flows through `var(--uf-…)` tokens, so a large part is token values;
the real design work is the landing page, onboarding, the freedom-date reveal
and Home's freedom card; hard-coded colours need a screen-by-screen sweep.
Suggested order: agree tokens and fonts for both themes, rebuild those four
surfaces, sweep the rest, flip the default to dark last. Scripted Rive files
need a signed `.riv` (Rive login) before the web runtime will run them.
