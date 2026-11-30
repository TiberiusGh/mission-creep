# 0010. Invite links without a server

- **Date:** 2026-11-30
- **Status:** Accepted. Moves invite links from phase 2 into phase 1, without RSVP. Builds on [0003](0003-no-backend-in-phase-1.md): still no backend.

## Context

The owner wants a shareable link: a friend opens it on their phone and sees the mission on a real map, with a **Set destination** button that opens Google Maps. The README planned this for phase 2, stored on a server and opened through an unguessable link, together with RSVP buttons. That needs a backend, a database, abuse handling and GDPR work. Most of the invite page already exists in phase 1: the real map, the place search and the exact spot.

## Decision

**The link carries the mission itself.** The mission text, pin, colour, map theme and place go into the link after `#invite=` as JSON, compressed with the browser's built-in deflate (`CompressionStream`, no dependency) and written in URL-safe base64. Compression takes a typical mission from 538 to about 360 characters. Browsers never send the part after `#` to a server, so nothing is stored anywhere and our hosting never sees it.

- **The photo, small:** a full photo is far too big for a link, so a small copy goes after `&photo=`, unless the creator unticks "Include a small copy of my photo". The PNG the creator shares already shows the photo, so this shares nothing new.
  - WebP, or JPEG where the browser can't make WebP. Images are already compressed, so deflate wouldn't help; the copy is made smaller instead.
  - Chrome adds a 456-byte colour profile to every WebP it saves, saying "these are normal sRGB colours", which browsers assume anyway. It's stripped (and Exif and colour profiles from JPEGs), which often halves the photo.
  - The editor makes copies from sharpest to smallest: 96×96 at quality 0.8 down to 0.2, then 80 and 64 px. The link takes the sharpest copy that keeps the whole link within **1,950 characters**, under Discord's 2,000-character message limit with room for a few words. A short mission leaves more room, so the photo gets better quality. If no copy fits, the smallest is used.
  - The invite page only shows it if it really is a JPEG or WebP under 8 KB.
- **What's left out:** the format (the invite page has its own layout).
- **Untrusted input:** anyone can edit a link, so every value is checked when the page opens. A link that would unpack into more than 4 KB is refused. Text is cut to the form's limits, unknown icons, colours and themes fall back to the defaults, and a bad place or a damaged link shows a "This invite link is broken" page. Nothing from the link is ever written into the page as HTML.
- **Versioned:** the link holds `version: 1`, so a later format can still read or reject old links.
- **Distance on the friend's device:** "How far is it?" asks for their location only when tapped, and works out the distance in the browser. The location goes nowhere.
- **Directions:** Set destination opens `https://www.google.com/maps/dir/?api=1&destination=LAT,LNG&travelmode=driving`.

## Alternatives

- **Phase 2 as written** (stored links on a server, with RSVP). It's the only way to collect RSVPs, but it's a much bigger job with personal data to look after, before we know people use invite links at all.
- **Short links through our own storage** (Cloudflare KV, D1 or R2, with only a short code in the link). About 60 characters, but photos would be uploaded, which breaks "never uploaded", and it brings GDPR work, deletion and the risk of hosting whatever images people upload. It needs the same backend as RSVP, so it belongs with phase 2.
- **A link shortener.** Shorter links, but the shortener would store the whole link, photo and place included, at a third party.
- **Packing more data into each character with Unicode.** Fewer characters, but chat apps often break such links.

## Consequences

- No server, no database and no personal data stored by us. The site stays static.
- Anyone who has the link can read the mission and the place. The editor says so.
- Links are long: about 400 characters without the photo, and up to 1,950 with it (1,906 measured with a real photo, which got the 96-px copy). Only a mission with every field at its limit and a very busy photo could go over, because the smallest photo is then used anyway.
- A link can't be changed or deleted after it's sent. Editing the mission makes a new link.
- Link previews in chat apps show the site's general title, because the mission is after the `#` and preview robots don't see it.
- RSVP stays in phase 2 and will need its own decision record and a backend.
