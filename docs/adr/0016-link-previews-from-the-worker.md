# 0016. Link previews from the Worker, with a stored picture

- **Date:** 2026-12-04
- **Status:** Accepted. Extends [0011](0011-invites-stored-in-cloudflare-d1.md): the Worker now also answers invite pages and unknown addresses.

## Context

An invite link pasted into Discord, WhatsApp or iMessage showed only "Mission Creep". Those apps build a preview from the page's Open Graph tags (`og:title`, `og:description`, `og:image`), and their bots don't run JavaScript, so the React app can't fill the tags in. Every unknown address also answered "200 OK" with the editor, so broken links never showed up as broken (#92).

The owner compared three invite previews on the design canvas (text only, the photo or initials beside the text, or a big picture of the mission) and picked the big picture. For broken links they agreed that the link itself decides which of the three 404 pages it gets, so its preview and its page match. The site's own preview (for a link to `/`) waits for a picture the owner will make.

## Decision

- **The Worker answers `/i/*`** (added to `run_worker_first`). It reads the invite from D1 and writes the preview tags, the page title, the description and `theme-color` (the mission's colour, which Discord uses for its side bar) into the app's `index.html` with Cloudflare's HTMLRewriter. Text from the mission is escaped before it goes into an attribute. The invite data itself still comes from `/api/invites/<code>`.
- **The picture is made in the editor, when the invite is created,** by the same canvas renderer and layout rules as the images, on a 1200×630 frame of its own with the real map and the map credit. It's a JPEG at quality 0.8, about 135 KB. The server accepts only JPEG, up to 300 KB, and serves it at `/api/invites/<code>/preview`. If the picture can't be made within 8 seconds, the invite is saved without it and its preview is text only.
- **Real 404s.** A broken invite link gets the 404 page with a 404 status and the preview of its 404 version. The version comes from the address (`notFoundVariantFor`), on the server and in the page alike. The three 404 pictures are screenshots of the 404 pages in `public/previews/`. Addresses that match no file now also run the Worker, which sends the app's page with a 404; the app shows its 404 page there. `not_found_handling` is no longer `single-page-application`.
- **noindex from the Worker.** `public/_headers` doesn't apply to responses from the Worker, so the Worker sets `X-Robots-Tag: noindex` on invite pages and 404s itself, and the `/i/*` rule leaves `_headers`.

## Alternatives

- **Text only, or the photo beside the text.** Nothing new stored, but a far smaller preview. The owner picked the big picture.
- **Draw the picture in the Worker.** Workers have no canvas or MapLibre; it would need a second renderer or a headless browser, against [0004](0004-one-canvas-renderer-for-preview-and-export.md).
- **Store the pictures in R2.** Ten times the free storage, but a second storage service. D1 is enough for now (see below).
- **Send broken links with "200 OK" and noindex,** so every app is sure to show their preview. Rejected: #92 asked for a real 404, and search engines and link checkers should see broken links as broken.
- **A static `404.html` (`not_found_handling: "404-page"`).** No Worker for unknown addresses, but the Vite dev server has no `404.html`, so dev and production would behave differently.

## Consequences

- Each invite now takes about 135 KB instead of a few KB. The Workers Free plan caps a D1 database at 500 MB, so about 3,500 invites. Before that: move the pictures to R2, make them smaller, or delete old invites.
- Creating an invite link waits for the picture: about half a second when the editor's map is already loaded, at most 8 seconds.
- Invites made before this have no picture; their previews are text only.
- Some apps may not show a preview for a page sent with a 404 status. Discord's Embed Debugger shows what Discord sees.
- On Android Chrome, the browser's toolbar on an invite page takes the mission's colour, from `theme-color`.
- Unknown addresses now run the Worker (each counts towards the daily request limit); real files, the editor at `/` and `/assets/*` still don't.
- The About text and the invite page's privacy note say the picture is stored.
