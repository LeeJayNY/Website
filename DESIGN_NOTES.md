# Design notes — round four

## Round six (avatar colour only)

- **Head hair is now a dark brown and the moustache and goatee are a darker brown.**
  Hair: every hair pixel keeps its original brightness pattern and takes a brown
  hue, so the mid tone goes from `rgb(99, 89, 87)` to `rgb(87, 54, 36)`, the shadow
  tone to `rgb(46, 29, 19)` and the highlights to `rgb(105, 67, 45)`; curls, black
  outlines and highlights are where they were. Facial hair: fill `rgb(80, 49, 34)`
  to `rgb(62, 38, 27)`, shadow band `rgb(52, 30, 21)` to `rgb(41, 23, 16)`. Only
  the colour changed; the shapes and the gap between moustache and goatee are the
  round-five ones. The hair mask was built from colour plus a box around the head,
  and no beanie, skin, visor, hoodie or background pixel was changed.
  `avatar-goatee.png` and `avatar-goatee.webp` were regenerated; `logo.jpeg` is
  untouched.

## Round five (two small changes)

- **Moustache and goatee are now two separate shapes.** The strip that joined them
  at the corner of the mouth is gone and the original `logo.jpeg` pixels are back
  in its place. The moustache ends in a rounded tip just past the mouth corner; the
  goatee has a rounded top corner. About 15 px of bare skin separates them in the
  1024 px artwork, which is about 9 px in the desktop hero and 5 px in the 120 px
  phone avatar. Colour, shading and outline style are unchanged.
  `avatar-goatee.png` and `avatar-goatee.webp` were regenerated.
- **Projects** now uses the approved text: Title Report, Self-Hosted AI Assistant,
  Smart-Glasses Voice Assistant, Smart Home & Wall Dashboard and the Homelab, with
  TenX Tools and Azeroth unchanged. The Review Website card and Immich, Pi-hole
  and Ollama are removed. The homelab card sits last so the four text cards pair
  up, and its grid is four columns wide for its eight entries.

## Concept

The round-three page, pushed toward **developer**: the calm of a product site with
the vocabulary of a dev tool. Reference points are GitHub, Vercel, VS Code and
Raycast. Deep green, one mint accent, the drifting contour map, and a small, fixed
set of code-flavoured details that repeat across pages. Nothing is typed into,
nothing blinks or scrambles, and there is no terminal.

- **Colour.** Near-black green base (`#060e0b`), mint accent (`#a6f0cd`), white and
  soft gray-green text. One extra green, `--comment` (`#86b59f`), for the comment
  labels. There is no red, orange, coral or amber in the CSS, JS or favicon.
- **Type.** Inter for everything you read. Geist Mono for small labels and metadata
  only: section labels, dates, handles, tags, status chips, the footer. Both are
  self-hosted variable fonts under the SIL Open Font License, so there is no request
  to a font CDN. Geist Mono adds 23 KB.
- **Shape.** Corners came in from 20px and full pills to 14px cards, 10px buttons
  and 6px chips, which is most of what makes it read "tool" instead of "brochure".
- **Motion.** Unchanged: content eases up once, cards get a faint sheen under the
  pointer, buttons lift by a pixel.

## The dev details (and where they stop)

Five things, used the same way everywhere:

1. **`<LH />` monogram** in the top-left, typeset in Geist Mono: white letters,
   mint brackets that part by a pixel on hover. It replaces the avatar thumbnail,
   links home, and is labelled "LH, Liam Halloran, home" for screen readers.
2. **Comment labels.** Every small section label is written as `// certifications`,
   `// experience`, `// currently working on`, `// email`. The slashes are hidden
   from screen readers, so they hear the plain heading.
3. **Commit history.** The home page "now" line is laid out like one entry in a
   commit log: node, ref, message, date. The work history on About uses the same
   idea as a vertical rail with one node per job, the current one filled in.
4. **Monospace metadata.** Dates, handles, tech tags, "view credential", the 404
   number (with its slashed zero) and the footer.
5. **One editor card**, on About only: `liam.json`, with a file tab, line numbers
   and two syntax colours from the green family. Every value in it is already on
   the page. To a screen reader it is a single image with a plain-language label.

Left out on purpose: anything you can type into, easter eggs, green-on-black text,
HUD brackets, scan-lines, glitch effects, a custom cursor, fake file paths or
prompts, and hacker wording. The email address on Contact was tried in monospace
and put back in Inter, because at that size it looked like a typewriter.

## Background

The contour field is unchanged from round three: marching squares over 3D value
noise on a canvas (`initContours()` in `js/main.js`), mint lines at low opacity,
about 30fps, paused in background tabs, a still frame under
`prefers-reduced-motion`.

## What changed since round three

- **Facial hair** redrawn darker, with a real moustache (next section).
- **Privacy links removed** from every footer, including the one on the privacy
  page itself. `privacy.html` is still there and still loads at its URL; nothing
  links to it.
- **Brand** is the `<LH />` monogram. `images/avatar-goatee-head.webp` is deleted
  because nothing used it any more.
- **X** now points to `https://x.com/LeeJay`, labelled "X" with the handle
  "@LeeJay". The old handle is gone everywhere.
- **`tools/` removed.** The script that draws the facial hair is no longer in the
  repository.
- **Home** has the same content and is still one screen on a laptop. The avatar is
  cropped a little tighter (and is slightly larger on phones) so the face reads.
- **About** gained a second row: the `liam.json` card beside the work history.
- **Footer** is one line of text.

## The goatee and moustache

`images/avatar-goatee.png` is `images/logo.jpeg` with a 79 × 66 px patch redrawn
around the mouth and chin. `logo.jpeg` itself is untouched. `avatar-goatee.webp`
is the same image at full size for the hero; the PNG is the social-share image.

- **Colour.** A deep, warm brown (`rgb(62, 38, 27)`) with a deeper shadow tone
  (`rgb(41, 23, 16)`), a step darker than the brown head hair (round six above).
- **Moustache.** A band about 11 px thick sitting on the mouth line, from the
  profile under the nose back past the corner of the mouth, where it ends in a
  rounded tip. It no longer joins the goatee (see round five above).
- **Drawn like the rest of the art.** Flat fill; a darker cel-shaded band along
  the bottom of the moustache and a darker crescent under the chin; the heavy
  black silhouette redrawn 1 to 2 px further out at the lip and chin so the hair
  has volume; one thin tapering outline along the cheek side. The fill is
  multiplied by the ink that was already there, so the original mouth and lip
  lines stay on top.
- Shapes are splines rendered at 8× and scaled down, so edges are as soft as the
  source.

It was made with a short Pillow script that was kept out of the repository.

## Facts

Nothing was invented. All text comes from the existing pages. Notes:

- `liam.json` restates the bio: name, role, company, "New York", the three things
  being learned from the home page intro, and sports, video games, guitar and
  travel from the About text.
- The home page writes the third certification as "Microsoft Azure Fundamentals
  (AZ-900)"; the badge alt text keeps "Microsoft Certified".
- Discord is labelled "Discord profile" because the site only has the numeric
  profile URL, not a handle.

## Worth checking

- `https://x.com/LeeJay` is linked as given; it was not opened to confirm it is
  the right account.
- The avatar artwork still has its red visor tag and beanie stripe. That is the
  drawing, not the site palette. The same goes for the red CompTIA badge and the
  jersey in the About photo.
- The bio still says "26 year old", as written.
- This file is published along with the site, because the workflow uploads the
  whole repository.
