# Mission Creep: the spec

The detailed spec: scope, behaviour, look and conventions. The [README](../README.md) is the short version.

- **Working name:** Mission Creep
- **Domain:** `mission-creep.tiberiusgh.com`, a subdomain of the owner's site, like their other projects ([ADR 0018](adr/0018-host-on-a-subdomain-of-tiberiusgh-com.md)). The old `workers.dev` address redirects to it.
- **Status:** live, with every phase 1 must-have built (see the [roadmap](#roadmap)).

---

## How it works

```mermaid
flowchart LR
    browser["Browser<br/>editor and invite page"]
    subgraph cloudflare["Cloudflare"]
        files["Static files<br/>HTML, JS, CSS, fonts"]
        worker["Worker<br/>invite API and pages"]
        database[("D1 database<br/>invites")]
    end
    openFreeMap["OpenFreeMap<br/>map tiles"]
    photon["komoot Photon<br/>address suggestions"]

    browser -- "pages" --> files
    browser -- "/api/*, /i/*, unknown" --> worker
    worker --> database
    browser --> openFreeMap
    browser --> photon
```

- **The image is made in the browser.** The form edits a `Mission`; `layout()` (pure and tested) works out where everything goes, and `draw` paints it on a canvas at full export size. The preview is that canvas scaled down, so Save and Share export exactly what you see.
- **Real maps** are drawn by MapLibre from OpenFreeMap's data, in our own style, and load only when a real place is chosen.
- **Invite links** go through the Worker: it checks the mission, the 160-px photo and the link preview picture, limits each IP to 20 invites a minute, and stores them in D1 under a random code. `/i/<code>` loads them back. The Worker also answers `/i/*` itself: it writes the invite's link preview tags into the page with HTMLRewriter, because link-preview bots don't run JavaScript, and sends a real 404 for a broken link. Addresses that match no file get the app's page with a 404 too. The editor at `/` also runs the Worker, so the old `workers.dev` address can redirect every page to `mission-creep.tiberiusgh.com` ([ADR 0018](adr/0018-host-on-a-subdomain-of-tiberiusgh-com.md)). The Worker writes a log line only when something fails (Cloudflare Workers Logs, kept seven days). Everything else is served as static files without running the Worker ([ADR 0016](adr/0016-link-previews-from-the-worker.md)).
- **Deploys:** every push runs lint, tests and the build in GitHub Actions. A push to `main` also applies database migrations and deploys with Wrangler.

---

## Design reference

| File | What it shows |
|---|---|
| [`design/image-maker.html`](../design/image-maker.html) | Phase 1: the image maker. Open it in a browser. It's interactive: type in the form, add a photo, switch formats. |
| [`design/invite-page.html`](../design/invite-page.html) | The invite page a friend opens on their phone. Built in phase 1 without RSVP; RSVP is phase 2. |

The live design canvas (private to the owner) is at https://claude.ai/artifact/1pc3M7TsAeufbUyfyqrLRh

The later "what's next" canvas, where most design rounds happened, is copied into [`design/canvas/`](../design/canvas/README.md): open its `index.html` in a browser to see every board.

The HTML files at the top of `design/` are visual references for layout, spacing, colours and tone. They are not production code. Match their look; don't copy their structure. `design/canvas/` is different: a record of options, many turned down, not a reference to match.

Not in the mockups yet, but in scope for phase 1: icon pins, tag-line icons and the night map theme (see the scope below).

---

## Phases

1. **Phase 1, image maker (MVP).** Make a mission, download or share a PNG, or create a short invite link. The image is made in the browser; invites are stored by a small Cloudflare Worker in a D1 database ([ADR 0011](adr/0011-invites-stored-in-cloudflare-d1.md)).
2. **Phase 2, RSVP (later).** "I'm in" or "Can't make it" on the invite page, with the answers shown to the creator. Uses the same Worker and database.

Only phase 1 is being built now.

---

## Phase 1: MVP scope

### Must have

- [x] **Form**, every text field with a character counter. The editor opens on one of twelve preset missions (`src/mission/presets.ts`, written as deadpan game-style jokes about everyday plans), picked at random on each visit
  - title (max 28 characters, rendered uppercase)
  - tag line (max 40, optional) with an icon: heart, info, cash, clock
  - briefing (max 160)
  - pin: initials (max 2) **or** an icon (the switch shows only the chosen one's field): question mark, bolt, heart, cart, wrench, coffee, star. Without a photo, the card's portrait square shows the same initials or icon
  - label under the pin (max 18, free text, e.g. `0.63 mi` or `Sat 19:00`)
  - portrait photo (optional, with a thumbnail and Remove; falls back to the initials or the icon on an accent square)
- [x] **Editor on phones** (and any window too narrow for the form and the picture side by side): the logo and the picture take the top half of the screen, the picture as a full-width strip cut so the pin and the card sit in its middle; pulling the handle down, or dragging down on the editing panel once it's at its top, makes the picture as tall as the screen allows, with the tabs still in view. The fields sit in three tabs, **Card** (title, tag line, briefing, photo), **Map** (place, pin, label under the pin) and **Style** (colour, day or night, format), opening on Card. While the place search has focus, the picture strip steps aside so the field and its suggestions sit under the tabs, above the keyboard; picking a place closes the keyboard and brings the picture back. Share, Save and Invite link stay at the bottom of the screen. There is no footer on phones: About sits in the logo bar and opens as a sheet. On big screens the form and the picture sit side by side and all three groups show in that order ([ADR 0012](adr/0012-phone-editor-picture-strip-and-tabs.md)).
- [x] **Keyboard and game controller in the editor.** Tab reaches everything; on the Card · Map · Style tabs the arrow keys, Home and End switch tabs; Esc closes a panel or the big picture. With a controller, the D-pad or left stick moves between fields and buttons (up and down by row, left and right within a row), Cross/A presses, Circle/B goes back, L1/R1 switch tabs and Triangle/Y shows the big picture on phones. The editor shows no button symbols ([ADR 0013](adr/0013-editor-keyboard-and-controller-navigation.md)).
- [x] **Live preview** that is pixel-identical to the export
- [x] **Formats:** Story 1080×1920, Post 1080×1080, Wide 1920×1080
- [x] **Map themes:** Day and Night (original illustrations)
- [x] **Real map:** a real place in our own GTA VI-like style, found by address with suggestions while typing (komoot's Photon: after 3 letters and a short pause, stale requests cancelled, results remembered) or picked with Random place; "© OpenStreetMap contributors" on every image that uses it. The editor opens on a random place from that list, and **Spawn point** (beside Random place, with a location arrow) puts the pin exactly where you are; the browser asks for your location only when it's pressed. The drawn map is no longer offered: it only stands in when the real map can't load ([ADR 0015](adr/0015-open-on-a-real-place-with-spawn-point.md))
- [x] **Accent colour:** 3 presets, the game's mission colours
- [x] **Save the image** as a PNG (the download button beside Share, or "Save image" where the browser can't share files). File name is the title as a slug, e.g. `meet-tiberius.png`
- [x] **Share** via the Web Share API with the image file when `navigator.canShare({ files })` is true; otherwise download
- [x] **Invite link:** the Invite link button saves the mission, the place, the photo (if added, always included) and a 1200×630 picture of the mission for the link's preview, and opens a panel with a short link, `/i/<code>`: Copy, Share link (where the browser can share) and Open the invite. Pressing it again after a change makes a new link; earlier links keep what they showed. Without a real place, the panel offers to pick one. The invite page is a full-screen real map under the logo bar, in the style of the Post image, on phones and big screens alike, at the Story image's scale (on a phone narrower than the Story's drawing frame, the map zooms out and the card shrinks by the same amount, so it looks like the Story shown full width): the pin, the mission card beside it (it moves with the pin, and fades from dark by the pin to see-through on the right, like the image's card), and map icons: about five near the pin, plus about 240 across the world from 4 km out (beyond the first view) that thin out with distance. There are no scattered squares. Zoomed out past level 12, each icon becomes a dot in its own colour, and back again when zoomed in. An icon shows only once it's confirmed on land, fading in. They're MapLibre layers on one GeoJSON source, not page elements. Under the logo bar there is no footer; game-style text prompts sit at the bottom right of the map: About ○, Save image △ (a PNG of the map as the friend sees it, at their position and zoom, with the card open, drawn on their device by the editor's renderer; nothing new is stored), How far is it? □ (worked out on the friend's device; the prompt itself then shows the distance, e.g. `8,008 km away`, and pressing it again finds you again) and Set destination ✕ (Google Maps driving directions). The button symbols are PlayStation buttons from Kenney's Input Prompts (CC0), drawn as white circles with black symbols. With a game controller the face buttons do what the prompts say (Gamepad API), and the symbols switch to Xbox or Nintendo when such a controller is detected; PlayStation is the default. While About is open, the map and the prompts are locked; a click beside the panel, Esc or Circle/B closes it. The logo, and a "Make your own mission" link in About, open the editor. An unknown or damaged invite link, and any unknown address like `/asdf`, shows one of three 404 pages on a real map, sent with a 404 status: MISSION FAILED over the blurred map, a card SEIZED by the "Federal Bureau of Invitations", or Off the map (zoomed out, a "?" pin labelled 404). The link decides which one, so a broken link always shows the same page, and its preview in a chat matches it. Invite pages and 404 pages are sent with `X-Robots-Tag: noindex`, so a link posted in public doesn't end up in search results; `robots.txt` allows everything, because a bot that may not fetch a page never sees its noindex.
- [x] **Link previews for invites:** an invite link pasted into Discord, WhatsApp, iMessage and the like shows the mission's title and tag line, its briefing and the stored picture of the mission (drawn by the same renderer as the images, from the same layout rules, at 1200×630 with the map credit), with Discord's side bar in the mission's colour (`theme-color`). Invites made before the picture existed show text only. A broken invite link previews its 404 page, from three pictures in `public/previews/`.
- [x] **Link preview for the site:** a link to the site shows `public/previews/site.jpg` (1200×630): the name, "Turn anything into a mission.", a loading-screen tip ("The group chat will never pick a place. Send them a mission instead.") and an invite page on a phone, under the title "Mission Creep · Turn anything into a mission". The tags sit in `index.html`; on invite pages and broken invite links the Worker removes them and writes the page's own.
- [x] **Credit line** low in the bottom-right corner of every image and of the invite page's map, one line on a faint see-through chip: `Mission Creep · OpenFreeMap © OpenMapTiles © OpenStreetMap contributors` (just `Mission Creep` on the drawn map; the name is one config constant). On the invite page the credits link to their sites, in place of MapLibre's own credit box
- [x] **Cheat codes:** type `PAYDAY` or `FBI` anywhere outside a text field, enter one in the box in About (the way in on phones), or press Select (Share, View, −) on a controller to open that box. One cheat at a time: another one replaces it, the same one again switches it off (or reload the page). PAYDAY puts `$67 000` and `$4 200` in the top right, each followed by its icon; FBI puts five hollow stars there, flashes red and blue around all four edges and shows the banner "The Federal Bureau of Invitations is on its way. Attendance is mandatory. Resistance is futile." in the middle of the screen. Everything stays on screen, with "CHEAT ACTIVATED" top left, until the cheat is switched off; "CHEAT DEACTIVATED" then shows briefly. The top-right HUD, and for FBI the red and blue glow around the edges, are drawn into every saved, shared and preview picture (the mission card stays as it is), and an invite carries the cheat that was on (its visitors can switch it too). About hints at them: one of them is your **pay day**; the other calls the **F**ederal **B**ureau of **I**nvitations, by its initials. ([ADR 0020](adr/0020-cheat-codes-with-three-gta-vi-hud-icons.md))
- [x] **Footer:** a game-style status bar (the Mission Creep mark, About, "Crafted by Tiberius" linking to LinkedIn). About opens over the whole screen like the invite page's About: a dark panel with the mission's colour bar on top and a "Back ○" prompt (Esc, a click beside it, or Circle/B also close it). "Not affiliated with Rockstar Games or Take-Two Interactive." sits at the end of About, on big screens and phones alike. The invite page has no footer; its About (opened from the map prompts) holds the credits and the small print, including "Not affiliated with … Sony Interactive Entertainment" for the PlayStation symbols.
- [x] **Private by design.** No accounts. Photos stay on the device unless an invite link is created; then the mission, its place, a 160-px copy of the photo and the link preview picture are stored on Cloudflare, readable by anyone with the link. Nothing about visitors is stored, except that the invite Worker logs its errors: Cloudflare keeps each line for seven days and may attach details from the request to it ([ADR 0014](adr/0014-log-only-the-invite-workers-errors.md)). Page views are counted with Cloudflare Web Analytics, which uses no cookies and doesn't identify visitors ([ADR 0019](adr/0019-count-page-views-with-cloudflare-web-analytics.md)). To have an invite deleted, people email the owner (shown on the page). The address box sends the typed text to komoot's Photon search while typing (so the page suggests a landmark rather than a home address), and the map loads map pieces from OpenFreeMap, and Spawn point uses the device's location only to place the pin (it leaves the device only in an invite). Say all of this in the About panel, opened from the footer's status bar on big screens and from About in the logo bar on phones (which have no footer). It also credits OpenFreeMap, OpenMapTiles and OpenStreetMap. Every image with a real map, and the invite page's map, shows "© OpenStreetMap contributors" itself, because a shared image travels without the page.

### Nice to have (only after the must-haves ship)

- Remember the last mission in `localStorage` (text only, not the photo)
- A small "support" link after a download (Buy Me a Coffee or Ko-fi). A link, not a banner.
- Count exports and shares per format (page views are already counted with Cloudflare Web Analytics, [ADR 0019](adr/0019-count-page-views-with-cloudflare-web-analytics.md); this would need a small counter in the Worker). No personal data.

### Out of scope for phase 1

Accounts, RSVP, public galleries or feeds. (Real maps moved into phase 1: see [ADR 0008](adr/0008-real-maps-in-phase-1-from-openstreetmap.md).)

---

## Mission model

```ts
type PinIcon = 'question' | 'bolt' | 'heart' | 'cart' | 'wrench' | 'coffee' | 'star';
type TagIcon = 'info' | 'heart' | 'cash' | 'clock';

interface Mission {
  title: string;       // max 28, rendered uppercase
  tagIcon: TagIcon;
  tagLine: string;     // max 40, may be empty
  briefing: string;    // max 160
  pinStyle: 'initials' | 'icon';
  pinInitials: string; // max 2, kept while the icon is shown, so switching back keeps it
  pinIcon: PinIcon;
  pinLabel: string;    // max 18
  format: 'story' | 'post' | 'wide';
  mapTheme: 'day' | 'night';
  accent: string;      // one of the presets
  place: Place | null; // name, latitude and longitude; null means the drawn map (only a fallback now)
  cheat: 'payday' | 'fbi' | null; // the active cheat code, drawn into the picture and carried by invites
}
```

The portrait photo stays in memory, outside the model, and leaves the device only with an invite.

---

## Rendering and export

- **One renderer.** Draw the image with the Canvas 2D API at full export size (e.g. 1080×1920). The preview is the same canvas scaled down with CSS, so the preview always matches the export.
- **Pure layout.** `layout(mission, format)` returns positions and sizes for the map, pin, info box and wrapped text lines. It has no DOM access and is unit-tested.
- **Text wrapping** with `ctx.measureText`, clamped to a max number of lines per format.
- **Fonts:** `await document.fonts.load(...)` before the first draw, so the first render uses the right fonts.
- **Portrait:** cover-cropped into a square with rounded corners.
- **Map:** original SVG illustrations (day and night) drawn with `drawImage`. Start from the SVG map in `design/image-maker.html`.
- **Export:** `canvas.toBlob(..., 'image/png')`. Then share with `navigator.share({ files: [file] })` or download.

---

## Look and feel

The target is the look of GTA VI's map and mission screens, the thing people already edit screenshots of. An image made here should read as a GTA VI mission at a glance, but everything in it is our own work: original map art, icons and colours, and open-licensed fonts. Take the feel, never the assets. See [ADR 0007](adr/0007-gta-vi-style-built-from-original-work.md).

- **Fonts** (both under the SIL Open Font License; self-host them):
  - Barlow Condensed 600/700 for titles, pin initials and pin labels
  - Inter 400–600 for body text and UI
- **Accent presets**, like the game's mission types: pink `#F078A8` (default, story missions), lavender `#C6A2F0`, green `#B8E0B8`. No yellow: the screenshots never use it for missions, only for map icons. Measured from screenshots of the game's map screen; Rockstar publishes no official values. Picked with a row of colour buttons in the form. The mission colour only colours the image (pin, card bar, portrait square); the app itself stays orange. Pick the text colour on the accent by luminance: dark `#14110F` if relative luminance > 0.18, otherwise white. The logic is in the design file.
- **Info box:** sits right of the pin, vertically centred on it (sliding just enough to stay inside the image and clear of the watermark); see-through slate panel that fades from `rgba(26,29,38,0.92)` by the pin to `rgba(26,29,38,0.62)` on the far side, so the map shows through more on the right, like the game's card, 4.5 px accent bar running straight across the top, with a thin (0.8 px) black border drawn inside it all the way round, square corners (like the game's card) and a square 38 px portrait, uppercase title.
- **Pin:** like the game's pin: a round marker (28 px) with a small point at the bottom, filled with the mission colour, thin dark outline, initials or icon in the text colour that suits the mission colour, a thin broken white ring around it, and the label below as typed, white with a dark outline.
- **Day map:** land `#E6E9EC`, blocks `#D5DAE0`, parks `#B3D9A6`, water `#6CC3D1`, roads white, highway `#F2E2A4`, labels `#5B6475`.
- **Night map:** a dark navy and purple variant of the same scene, for the drawn map and the real map: land `#1C2034`, blocks `#262B42`, parks `#203D37`, water `#0B2A48`, roads `#555B7C`, highway `#957BB9`, place names `#9AA3C7`. Every colour keeps the water check working (blue clearly above red only for water); `src/render/mapStyle.test.ts` checks both schemes.
- **App UI:** dark, with one fixed orange accent `#EA580C` for buttons, focus rings and the logo. Background `#0E1016`, panels `#171A23`, borders `#232838` / `#2A2F3D`, text `#E8EAF0`, muted `#A3A9B8`.
- **Accessibility:** text contrast ≥ 4.5:1, real `<button>`, `<label>` and `<input>` elements, visible focus rings, and respect for `prefers-reduced-motion`.

### Don't

- No Rockstar or GTA assets: no screenshots, map images, logos, icons or their fonts. The one exception, the owner's decision: the three GTA VI HUD icons the cheat codes use, credited in About ([ADR 0020](adr/0020-cheat-codes-with-three-gta-vi-hud-icons.md)).
- No "GTA", "Grand Theft Auto", "Rockstar", "Vice City" or "Leonida" in the name, logo, domain or product UI, the site's title or metadata, or the repo's name, description or topics. Naming GTA VI as the inspiration in internal docs like this one is fine.

---

## Tech stack

- Vite + TypeScript (strict)
- Node 26, pinned in `.nvmrc`; GitHub Actions reads it too
- UI: React
- Canvas 2D for rendering and export
- MapLibre GL for real maps, loaded only when a real place is chosen; map data from OpenFreeMap (OpenStreetMap)
- Vitest for unit tests (layout, text wrapping, slug, contrast)
- Playwright smoke test later (the export produces a PNG of the right size)
- ESLint + Prettier
- Lighthouse, run now and then on the live site (#106); each run's scores and what it flagged are logged in that issue
- GitHub Actions: check the Worker's types are current, lint, test, build and deploy on every push
- Invites: a Cloudflare Worker (`worker/`) with a D1 database (`migrations/`) and Cloudflare's rate limiting binding. `@cloudflare/vite-plugin` runs both inside `pnpm dev`.
- Hosting: Cloudflare Workers static assets, deployed with Wrangler (Cloudflare's CLI). A push to `main` goes to production, but only if lint, test and build pass. Pushes to other branches run the same checks without deploying.
- Previews: every pull request gets its own Cloudflare Worker Preview at `pr-<number>-mission-creep.<subdomain>.workers.dev`, posted as a comment on the pull request and deleted when it closes. Previews use their own D1 database (`mission-creep-previews`, migrated through `wrangler.preview-migrations.jsonc`) and their own rate limit, so test invites never reach the real database ([ADR 0017](adr/0017-a-preview-for-every-pull-request.md)).

### Conventions

- Never use `innerHTML`, except when defining a `<template>`. Use `textContent`, `createElement` or the framework's rendering.
- Keep layout and text logic pure and tested. Canvas and DOM side effects stay at the edges.
- No runtime network calls except the app's own static assets, map data for a real place (OpenFreeMap map pieces and label fonts), address suggestions while typing (komoot's Photon, OpenStreetMap data; see [ADR 0009](adr/0009-address-suggestions-with-photon.md)), the app's own invite API (`/api/invites`, see [ADR 0011](adr/0011-invites-stored-in-cloudflare-d1.md)) and Cloudflare Web Analytics' script and page-view beacon (`static.cloudflareinsights.com`, see [ADR 0019](adr/0019-count-page-views-with-cloudflare-web-analytics.md)). See [ADR 0008](adr/0008-real-maps-in-phase-1-from-openstreetmap.md).

### Development

```sh
pnpm install            # install dependencies
pnpm db:migrate:local   # create the local invites table (once, and after new migrations)
pnpm dev                # dev server with hot reload, the Worker and a local database
pnpm test               # unit tests
pnpm lint               # ESLint
pnpm format             # Prettier
pnpm build              # type-check and build into dist/
pnpm preview           # serve the build the way Cloudflare will
pnpm types:worker       # regenerate the Worker's types after changing wrangler.jsonc (CI fails if you forget)
```

### Suggested structure

```
src/
  mission/   model, defaults, invites (validation, codes, requests)
  render/    layout.ts (pure), draw.ts (canvas), maps/ (day.svg, night.svg), icons/
  ui/        form, preview, format picker, export and share
  lib/       slug.ts, contrast.ts, wrapText.ts
worker/      the invite API (Cloudflare Worker)
migrations/  D1 database tables
public/fonts/
design/      mockups (reference only)
docs/adr/    decision records (see docs/adr/README.md)
```

---

## Roadmap

Every phase 1 must-have is built and live. What's next is in the open [issues](https://github.com/TiberiusGh/mission-creep/issues) under the Phase 1 MVP milestone. Work happens one issue at a time, written when the owner asks for it.

---

## Phase 2: RSVP (later, not now)

- "I'm in" and "Can't make it" on the invite page, and the creator sees the answers.
- Builds on the invite Worker and D1 database. Needs a new decision record for how answers are stored and shown, and probably automatic deletion and reporting once people use it (answers, addresses and photos are personal data).

---

## Open decisions

- [x] React or Web Components: **React**
- [x] Domain: `mission-creep.tiberiusgh.com`, with the old `workers.dev` address redirecting to it.
- [x] Licence: MIT, or none (all rights reserved): **none**
- [ ] Support link: Buy Me a Coffee or Ko-fi, or none

---

## Security

To report a security problem, see [SECURITY.md](../SECURITY.md). The site also serves [`/.well-known/security.txt`](../public/.well-known/security.txt); a monthly GitHub Action opens an issue one to two months before its `Expires` date.

---

## Legal

This is not legal advice. Mission Creep is an independent, fan-inspired project. It is not affiliated with, endorsed by or connected to Rockstar Games or Take-Two Interactive.
