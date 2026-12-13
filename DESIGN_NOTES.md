# Design notes — "Contour" (opus-5.5 branch)

## Concept

The whole site is built out of the LH avatar. That illustration has a deep-green
background with flowing topographic lines and a red heads-up display on the
visor. I turned those into the design system: a live **topographic contour map**
behind every page (marching squares over 3D noise, drawn on a canvas), forest
green with paper-white type, and **HUD red** for anything that's live, current
or interactive. Underneath it's a security-ops field manual: a "subject" frame
around the portrait, a service-record timeline, verified credentials, a
classified project, and a working terminal.

Type: **Bricolage Grotesque** for display and body (it has character without
being a gimmick) and **JetBrains Mono** for labels, data and nav. The surname
and page titles use a **scan-line fill**, so they read like a HUD readout.

## What changed

- **Removed** `valentine.html`, `images/heart.gif`, `images/yippee.gif`,
  `images/valentine.jpg`, `sounds/love.mp3`, `sounds/error.mp3` (and the empty
  `sounds/` dir). Nothing links to them. Also removed the PNG/SVG icons that
  nothing uses anymore (`github*.png`, `twitter.png`, `instagram.png`,
  `discord.png`, `email.png`, `moon/sun.png|svg`); icons are now inline SVG.
- **Untouched:** `CNAME`, `.github/workflows/static.yml`.
- **Home** (`index.html`): a big type hero with a HUD-framed avatar, an
  "at a glance" strip (live New York clock, current role, what I'm learning,
  certs), and a scrolling marquee of the stack. **Experience** is a to-scale
  Gantt timeline from 2013 to now. The overlapping TenX/Manor years and the
  split Cornerstone stints are finally easy to see, and the current bar grows
  with the calendar. Below that: **certifications** as tilting, holo-sheen
  cards that link to Credly and Microsoft Learn, an **On the bench** teaser of
  projects, and a "Say hello" CTA.
- **About:** the bio is split into a lead line and paragraphs (same facts),
  plus a taped polaroid of the photo, stats (26 / 35+ countries / 3 certs) and
  "Off the clock" cards (sports, games, guitar, travel).
- **Projects:** numbered case cards with Active/Archived badges and tech
  chips. The homelab gets a **stack diagram** showing each service and VM with
  its role. The review website is shown as a **CLASSIFIED** card with redaction
  bars, since its blurb says it's under wraps.
- **Contact:** a huge email address with a copy-to-clipboard button, plus
  cards for Email, Discord, X, GitHub and Instagram.
- **Privacy:** restyled as a document with a sticky table of contents and
  numbered sections. The text is unchanged.
- **New `404.html`**, which GitHub Pages serves for missing URLs. It uses
  root-absolute asset paths, so it works at any depth.
- **Terminal easter egg:** press `/` (or `` ` ``, or Ctrl/⌘+K, or the `>_`
  button) to open a real little shell. Commands: `help`, `whoami`, `ls`,
  `cd <page>`, `experience`, `certs`, `socials`, `email`, `neofetch`, `time`,
  `theme`, `clear`, `exit`, plus a few jokes (`sudo`, `rm`). It has history
  (↑/↓) and tab-completion.
- **Cursor:** the old laggy dot is gone. On mouse devices, a red reticle now
  follows *alongside* the native cursor and locks into a diamond over anything
  clickable. Under the cursor, the contour lines glow red like sonar.
- **Theme:** dark (forest night) and light (survey-chart paper). The choice is
  saved, and an inline head script applies it before first paint so there's no
  flash.
- **Images:** recompressed `logo.jpeg` (136K → 44K) and `image.jpg`
  (164K → 60K), and resized `google-cybersecurity.png` (424K → 36K).

## Accessibility and performance

- Semantic landmarks, a skip link, one `h1` per page, descriptive alt text,
  `aria-current` on the nav, and "opens in a new tab" hints for screen readers.
- Visible `:focus-visible` rings. The terminal is a native `<dialog>` that
  traps focus, closes with Esc, and returns focus when it closes.
- Colour contrast checked at roughly 5:1 or better for body and muted text in
  both themes.
- `prefers-reduced-motion` turns off the canvas animation (one static frame
  instead), the reticle, the tilt, scrambles, reveals and the marquee.
- Scrambled headings keep their real text in an `sr-only` span.
- No framework and no build step: one CSS file and one deferred JS file. The
  canvas runs at about 24fps, pauses when the tab is hidden, and starts during
  idle time.
- Verified at 1440px and 390px: no console errors, no broken
  images/links/anchors (103 refs checked), and no horizontal overflow.

## What I'd do next

- Self-host the two fonts (woff2 subsets) to drop the Google Fonts round-trip.
- Add a proper 1200×630 Open Graph card image. It currently uses the avatar.
- Write short case studies per project (screenshots of the homelab dashboard,
  a before/after title report), linked from the project cards.
- If Liam wants it, add a "Now" or "Writing" section for homelab and security
  notes. The design already has a slot for it in the home page rhythm.
