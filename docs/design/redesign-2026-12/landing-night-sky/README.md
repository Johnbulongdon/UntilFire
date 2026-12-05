# Night-sky landing page (step 6)

Approved by John, 5 Dec 2026. The page is built in `app/components/landing/NightSky*.tsx`
and `night-sky.css`, ported from two prototypes:

- Full page: https://claude.ai/artifact/4gef12XwnaUSa35f6ywHoo ("UntilFire Landing Page")
- Hero only: https://claude.ai/artifact/Hg9EPZjZPsgNuRK3Ptk5Ay ("Bean Lantern Prototype"). The same
  hero as the full page, with `position: fixed` in place of the in-page hero section.

The two files were read from the artifacts and ported to React. The canvas sky is a
line-for-line port of the prototype's script (see `NightSkyHero.tsx`).

Changes from the prototype, all asked for by the coordinator:

- No "no sign-up" lines; under the buttons it says only "2 minutes".
- "Light up my real sky" and "Find my freedom age" start the free, no-login calculator.
- The real `DirectoryBadges` tray replaces the placeholder badges.
- Footer has Log in, Google Play, Privacy, Terms and Delete account.
