# Design notes: "Visor" (opus-5.5, round two)

## The essential idea

Round one ("Contour") built the whole site out of Liam's avatar: the green
background with its topographic swirls, and the red heads-up display on the
visor. Then it buried that under machinery: a live contour-map canvas, HUD
frames, a Gantt timeline, a terminal, a custom reticle cursor, scan-line type,
a theme toggle.

With the machinery gone, what's left is the stronger idea:

**One field of the avatar's green. Big paper-white type. One red bar, the
visor, and it only ever marks what's happening now.**

That's the whole system. The red bar shows up in four places, and each one
means "current":

- next to the live New York clock on the home page
- next to the current job (Hampton Jitney, 9/2025 – Present)
- next to "Currently working on" on Projects
- under the current page in the nav (and as the hover state for links)

Everything else is green and paper, so the red is easy to spot.

## Hierarchy

Each page has one loud thing:

- **Home:** the name, set at up to 14rem. On wide screens it runs into the
  portrait. Experience and Certifications follow as plain ruled rows, with
  role and cert names large and dates and descriptions muted. The page ends
  with a single oversized "Get in touch".
- **About:** "Hey there!", then the photo and bio, with the one standout fact
  (35+ countries) set as a big number.
- **Projects:** the page title, then a two-column editorial layout. The section
  label sits in a narrow left column and the projects stack on the right.
  Project names are the big type, and tech stacks are a quiet line under each.
- **Contact:** the email address, as large as the viewport allows. Socials are
  a quiet list below it.
- **Privacy:** a readable document. The text is unchanged; the date is now a
  small meta line instead of a big italic.
- **404:** a huge "404" and two ways out.

There are three type sizes that matter: display, row titles, and body. Muted
text (#cad4d0 on #3d5b56, about 4.9:1) handles all secondary information.

## What I stripped (about 70% of round one)

- The animated topographic canvas and the red "sonar" glow under the cursor
- The HUD frame around the portrait and the scan-line fill on headings
- The custom reticle cursor
- The terminal easter egg (`/` shell, neofetch, and so on) and its `<dialog>`
- The dark/light theme toggle (now one confident palette, no toggle)
- The Gantt experience timeline (now plain dated rows)
- The tilting, holo-sheen cert cards (now rows with the real badge, linking to
  Credly or Microsoft Learn)
- The stack marquee, the "at a glance" strip, and the stats row
- The project case cards, Active/Archived badges, tech chips, numbering, and
  the homelab stack diagram
- The CLASSIFIED/redaction treatment on the review website
- The taped polaroid and the "Off the clock" cards on About
- The sticky TOC and numbered sections on Privacy
- The copy-to-clipboard button on Contact
- The second font (JetBrains Mono). It's one family now: Inter Tight.
- About 700 lines of JavaScript. `js/main.js` is now around 20 lines and only
  updates the clock.

## What remains

- The palette, sampled from the avatar: green `#3d5b56`, paper `#f3efe6`, red
  `#f05a4f`
- The avatar itself, with its square edges faded so it sits in the page
- One typeface (Inter Tight, 400 to 800)
- Thin rules between rows, and a brighter rule to open each split section
- The red bar as the only accent
- The favicon: the green square with the red visor bar

## Housekeeping

- Deleted `valentine.html`, `images/heart.gif`, `images/yippee.gif`,
  `images/valentine.jpg`, `sounds/love.mp3`, and `sounds/error.mp3`. Also
  removed the unused icon PNGs/SVGs (social icons, sun/moon).
- `CNAME` and `.github/workflows/static.yml` are untouched.
- Recompressed `logo.jpeg`, `image.jpg`, and `google-cybersecurity.png`.
- Every fact on the site comes from the original pages. No new claims.
- Accessibility: a skip link, one `h1` per page, `aria-current` in the nav,
  alt text on content images (badges are decorative next to their linked
  names), "opens in a new tab" hints on external links, visible
  `:focus-visible` rings, and a `prefers-reduced-motion` fallback for the few
  transitions.
- Tested locally. I reviewed it visually at 390, 1024, and 1440px and checked
  for horizontal overflow at 320, 768, and 1920px too (none on any page). An
  HTTP crawl of all 6 pages found no broken internal links or assets, and the
  only script (the clock) runs without errors.
