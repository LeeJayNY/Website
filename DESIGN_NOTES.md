# Design notes — "VISOR"

## Concept

The site is what Liam's avatar sees through its visor. Everything visual is lifted
from that one illustration: the deep forest green becomes the page, the swirling
sage lines behind the figure become a slow, living contour field, and the small red
HUD readout floating in front of the visor becomes the single accent colour, used
for anything "live" (current role, clocks, focus, hover). Heavy expanded Archivo
for names and headings, JetBrains Mono for readouts and labels, corner brackets as
the recurring motif. It is deliberately not the neon-green-terminal look that most
cybersecurity portfolios reach for.

Light mode is the same idea printed on sage paper rather than an inverted afterthought.

## What changed

**Structure**
- Same five URLs (`index`, `about`, `projects`, `contact`, `privacy`) plus a new `404.html`.
- Home: full-width name, avatar in a HUD frame with a live New York clock, a ticker
  of tools, **career timeline**, certifications, "currently building", contact CTA.
- Experience is now a gantt chart on a real 2013 → today axis. Bar positions are
  computed from the existing dates; the overlap (TenX Tools during Manor Abstract)
  and the two Cornerstone stints are visible at a glance. "Present" tracks today's date.
- Projects: the homelab paragraph became a **rack**. Each unit is one service from
  the original write-up with its purpose. The Review Website card is redacted,
  because the copy says it is under wraps.
- About: photo, the original bio split into paragraphs, and "off the clock" tiles
  pulled from that same bio (35+ countries, sports, games, guitar).
- Contact: big typographic rows instead of icon buttons. GitHub and Instagram were
  only on the home page before; they are listed here too. Copy-email button.
- Privacy: restyled as a numbered document. Text is unchanged.

**Interactions** (all optional, all progressive enhancement)
- Custom cursor reworked into a **reticle**: four brackets trail the pointer and lock
  on to whatever is clickable. The native cursor stays.
- Contour field bends away from the pointer and drifts with scroll.
- Command palette: `Ctrl/⌘ K` or `/`. Pages, theme, sound, copy email, socials.
- Theme toggle kept (same `localStorage` key, dark default), set before first paint.
- Live clock kept, including the "Currently … for me." line.
- Sound: tiny synthesized UI ticks, **off by default**, toggle in the footer. No audio files.
- Avatar tilts in 3D, name decodes on load, cards get a spotlight, cross-page view transitions.
- On phones the nav becomes a bottom dock.

**Housekeeping**
- Removed `valentine.html`, `images/heart.gif`, `images/yippee.gif`,
  `images/valentine.jpg`, `sounds/love.mp3`, `sounds/error.mp3` and the `sounds/` dir.
- Removed icon images that are no longer referenced (GitHub, X, Instagram, Discord,
  email, sun/moon). Links are typographic now; theme icons are inline SVG.
- `images/google-cybersecurity.png` (432 KB, mostly transparent margin) replaced by a
  trimmed 400px `google-cybersecurity.webp` (18 KB). Added `images/avatar.webp`
  (41 KB) for the hero; `logo.jpeg` is kept for the social-share image.
- Fixed the "Tessaract" typo (Tesseract OCR).
- Added meta description, Open Graph tags, JSON-LD Person, SVG favicon, skip link.
- `CNAME` and `.github/workflows/static.yml` are untouched.

**Accessibility and speed**
- Semantic landmarks, one `h1` per page, alt text, visible focus rings, AA contrast in both themes.
- `prefers-reduced-motion` turns off the reticle, tilt, decode, ticker scroll and
  field animation (the field renders one static frame).
- With JavaScript off every page still reads completely; JS-only controls stay hidden.
- No frameworks, no build. One CSS file, one JS file, two Google Fonts. The canvas
  runs at ~30fps, pauses in background tabs, and caps device pixel ratio.

## Facts

Nothing was invented. Jobs, dates, certifications, project descriptions and links
all come from the previous pages; some sentences were shortened or split.
Three things I derived rather than copied, so you can veto them:
- The hero readout says "Role: IT Manager, Hampton Jitney", taken from the experience list.
- Homelab "VM" tags are only on TrueNAS, Kali Linux and Ubuntu, the three the text calls VMs.
- Project chips say "In progress" / "Past project", mirroring the old
  "Currently Working On" / "Previously Worked On" headings.

## Worth checking

- The bio still says "26 year old". I left it as written; it may be out of date.
- The avatar is zoomed about 10% inside its frame, which crops the small sparkle
  mark in the bottom-left corner of the original image.
- The Discord link is shown as "Discord profile" because the site only has the
  numeric profile URL, not a handle.

## What I'd do next

- Per-project links (repos, write-ups, screenshots) once there is something public to point at.
- A one-page PDF résumé generated from the same content (a print stylesheet is already started).
- A proper 1200×630 social-share image instead of the square avatar.
- Self-host the two fonts to drop the Google Fonts request.
- A short homelab write-up with a real network diagram; the rack is ready to link to it.
