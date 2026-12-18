# Design notes — round two

## Concept

**The name is the design.** "LIAM HALLORAN" is set as large as the screen allows, edge to
edge, and everything else gets out of its way. One typeface (Archivo, heavy and wide),
the three colours from the avatar (forest, sage, coral), a lot of empty space, and thin
rules. No panels, no frames, no effects.

Round one told a story about a visor and decorated every corner to sell it. This round
keeps the palette and the weight of the type that made round one feel right, and drops
the story. What is left is a poster with a résumé under it.

## The three details I kept

Everything on the site is either one of these or plain type on a grid.

1. **The name at full width, with the avatar standing on it.** "HALLORAN" fills the row
   exactly. "LIAM" is shorter, and the avatar stands on its baseline in the space it
   leaves open, lined up with the right edge of the "N". The same heavy type is the page
   title on every other page and the single big link that closes each page.
2. **Coral means "now", and nothing else.** The current job and its bar, the live New
   York clock, the "currently working on" label, the page you are on, and whatever you
   are pointing at or focused on. If it is coral, it is happening now. That one rule is
   the whole colour system.
3. **Every job on one time axis.** The experience list keeps its bars on a shared
   2013 → now axis, because that is information, not decoration: you can see the two
   Cornerstone stints, and TenX Tools running alongside Manor Abstract, at a glance.
   Now it is just thick bars. No tick marks, no year scale, no animation.

## What I stripped

- The visor/HUD narrative: scan line, readout panel, clocks in three places.
- Corner brackets, everywhere they appeared.
- The animated contour-field canvas behind the page.
- The reticle cursor (and the original trailing-circle cursor).
- The command palette and its keyboard shortcuts.
- Synthesized UI sounds and the sound toggle.
- 3D avatar tilt, name "decode" effect, card spotlights, staggered reveals, view
  transitions. The only motion left is a 150ms colour change on hover.
- The scrolling ticker of tools.
- Section index numbers, side notes, chips, tags and "verify" footers on cards.
- Card boxes, borders, shadows and glass panels. Rows are separated by one thin rule.
- The homelab "rack" graphic. It is a plain two-column list now.
- The "off the clock" tiles on About. One fact survives as a single huge "35+".
- The home page "currently building" list and the call-to-action panel, which repeated
  the Projects and Contact pages. Each page now ends with one big "next" link instead.
- The second typeface (JetBrains Mono) and the Google Fonts request. Archivo is
  self-hosted as one variable font file (`fonts/`, with its OFL licence).
- The mobile bottom dock. The header is one row at every size.
- `js/main.js` went from about 680 lines to about 50.

## What remains

- The same five URLs (`index`, `about`, `projects`, `contact`, `privacy`) plus `404.html`.
- **Home:** name, avatar, the original one-sentence intro, the live clock
  ("Currently … for me."), three social links, experience, certifications.
- **Projects:** current and previous projects, title on the left, substance on the right.
- **About:** the photo, the original bio split into four paragraphs, and "35+".
- **Contact:** five big rows — Email, GitHub, X / Twitter, Instagram, Discord.
- **Privacy:** the policy text, unchanged, in a readable column.
- **404:** a very large "404" and a link home.
- Light/dark toggle, dark by default, remembered under the same `localStorage` key
  (`theme`) and applied before first paint.
- Left column for the title, right column for the substance, on every inner page.

## Housekeeping

- Removed `valentine.html`, `images/heart.gif`, `images/yippee.gif`,
  `images/valentine.jpg`, `sounds/love.mp3`, `sounds/error.mp3` (and the empty `sounds/`).
- Removed icon images that are no longer referenced (GitHub, X, Instagram, Discord,
  email, sun/moon). Links are typographic; the theme icon is inline SVG.
- `images/google-cybersecurity.png` (432 KB) replaced by a trimmed 400px
  `google-cybersecurity.webp` (18 KB). Added `images/avatar.webp` (41 KB) for the hero.
  `logo.jpeg` is kept as the social-share image.
- Added `favicon.svg`, meta descriptions, Open Graph tags and a skip link.
- `CNAME` and `.github/workflows/static.yml` are untouched.

## Accessibility and robustness

- Semantic landmarks, one `h1` per page, alt text, visible focus rings, a skip link.
- Text contrast is AA or better in both themes (lowest pair is 4.8:1).
- Works without JavaScript: the theme button and clock simply do not appear, and the
  timeline is drawn in CSS.
- No frameworks, no build step, no third-party requests. The home page is eight files
  (HTML, CSS, JS, one font, four images) plus the favicon; the other pages are four or five.
- Checked from 320px to 2560px wide: no horizontal scroll, no console errors, every
  internal link resolves.

## Facts

Nothing was invented. Jobs, dates, certifications, project descriptions and links all
come from the previous pages. Things I changed or derived, so you can veto them:

- Dates are written "Sep 2025 – Present" instead of "9/2025 - Present".
- The homelab paragraph is the same content as a list: first sentence kept, then one
  row per service with the purpose the paragraph gave it.
- Project titles with a dash are split into a title and a subtitle
  ("Homelab" / "Proxmox Bare-Metal Server").
- Fixed "Tessaract" → "Tesseract", and the capitalisation of JavaScript and TypeScript.
- Contact lists GitHub and Instagram too; they were only on the home page before.
  The handles shown are the ones in the existing links.
- "35+ countries visited, and counting." restates the sentence in the bio.

## Worth checking

- The bio still says "26 year old". Left as written; it may be out of date.
- The avatar is cropped by a tenth at the bottom (not zoomed), which hides the small
  sparkle mark in the corner of the original image.
- Discord is shown as "Profile" because the site only has the numeric profile URL.
- `404.html` uses root-relative paths so it works at any depth on liamhalloran.com.
  Python's `http.server` does not serve it for missing URLs; GitHub Pages does.
