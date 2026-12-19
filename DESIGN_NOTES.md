# Design notes — round three

## Concept

A quiet, product-grade page: deep green, one mint accent, one typeface (Inter), and
the drifting contour map behind everything. The reference points are Linear, Stripe
and Apple, so the design leans on spacing, type scale and a few soft glassy cards
rather than decoration. Nothing blinks, scrambles or pretends to be a terminal.

- **Colour.** Near-black green base (`#060e0b`), mint accent (`#a6f0cd`), white and
  soft gray-green text. The only glows are green. There is no red, orange, coral or
  amber in the CSS, JS or favicon.
- **Type.** Inter only, self-hosted (`fonts/inter-latin.woff2`, one variable file,
  SIL Open Font License), so there is no request to Google Fonts. No monospace.
- **Motion.** Content eases up once on load, cards get a faint sheen under the
  pointer, buttons lift by a pixel. That is all of it.

## Background

The contour field is Opus's round-one idea, rebuilt here: marching squares over 3D
value noise on a canvas (`initContours()` in `js/main.js`). Tuned to be calm:

- Lines are mint at low opacity, every fourth one slightly heavier, like a real topo map.
- It morphs slowly and drifts sideways, capped at about 30fps, and pauses in
  background tabs.
- A CSS mask keeps it strongest in the top-right corner and quieter behind the copy.
- The pointer brightens the lines near it a little. No colour change.
- The terrain carries over between pages instead of jumping to a new map.
- `prefers-reduced-motion` gets a single still frame, and the load animations are off.

## What changed since round one

**Removed:** the red HUD accent everywhere, corner brackets, the scan-line over the
avatar, the reticle cursor, the command palette, sound, the name-decode effect, the
ticker, the "redacted / under wraps" stamp, the rack LEDs, mono labels and `/slash`
nav names, the live clocks, the light theme and its toggle, the Archivo and
JetBrains Mono fonts. `js/main.js` went from 573 lines to about 250.

**Home** is now one screen on a laptop (a short scroll on a phone) and holds only:
the "Now" line (IT Manager at Hampton Jitney, Sep 2025 – Present), the name, the
two-line intro, the **Get in touch** button, the avatar, and the three
certifications with their badge images, each linking to its credential. No social
links.

**About** has the photo, the full bio and the work history (moved off the home page).

**Projects** keeps every project and its text. The homelab services are a simple grid.

**Contact** is the only page with socials: email (with a copy button), GitHub,
X/Twitter @LeeJayCrypto, Instagram and Discord, all with the original URLs.

**Privacy** is restyled; the policy text is unchanged. **404** is kept.

The footer is one line: name, "Cybersecurity and IT · 2026", and the Privacy link.

## The goatee

`images/avatar-goatee.png` is generated from `images/logo.jpeg` by
`tools/make-avatar-goatee.py` (Pillow). The original file is untouched, and only a
74 × 60 px patch around the chin and upper lip differs from it.

How it is drawn, so it reads as part of the artwork and not a sticker:

- **Flat fill** in a dark brown a touch warmer than the head hair, with a **darker
  crescent** under the chin: the same two-tone cel shading the hair uses.
- The **chin outline is redrawn** about 2 px further out, in the original's heavy
  black line, so the beard has volume instead of sitting inside the old jaw.
- The cheek-side edge continues the existing lower-lip line back to the jaw, as a
  thin tapering dark line with two small tufts.
- The fill is multiplied by the ink that was already there, which keeps the
  original line work and its anti-aliasing on top of the beard.
- Shapes are splines rendered at 8× and scaled down, so edges match the softness of
  the source.
- **Moustache:** a slim, lighter-brown wedge resting on the mouth line, matching
  the lighter moustache in the real photo. Run the script with `--no-moustache` to
  drop it.

The site uses a WebP copy in the hero and a small head crop in the nav. The PNG is
the social-share image.

## Facts

Nothing was invented. All text comes from the existing pages. Two wording notes:

- The home page writes the third certification as "Microsoft Azure Fundamentals
  (AZ-900)", as in the brief; the badge alt text keeps "Microsoft Certified".
- Discord is labelled "Discord profile" because the site only has the numeric
  profile URL, not a handle.

## Worth checking

- The avatar artwork itself still has its red visor tag and beanie stripe. That is
  the drawing, not the site palette, so it was left alone. The same goes for the
  red CompTIA badge and the jersey in the About photo.
- The bio still says "26 year old", as written.
- `tools/` and this file are published along with the site, because the workflow
  uploads the whole repository.
