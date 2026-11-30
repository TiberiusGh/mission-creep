# 0011. Invites stored in Cloudflare D1

- **Date:** 2026-11-30
- **Status:** Accepted. Supersedes [0010](0010-invite-links-without-a-server.md) (the mission travelling inside the link) and the no-backend part of [0003](0003-no-backend-in-phase-1.md).

## Context

Invite links carried the whole mission and a small photo after the `#`. With a photo they were about 2,800 characters, too long for a Discord message (2,000). Smaller photos fitted, but the owner didn't like how they looked. The owner wants the photo always included when one is added, with no checkbox, and a short link.

A short link needs the invite stored somewhere. The owner prefers to start small: store invites, keep a good rate limit, and add automatic deletion, reporting and stricter limits only if people actually use it.

## Decision

**A Cloudflare Worker in front of the static site, with a D1 database** created with `--jurisdiction eu`, so invites and photos are stored only in EU data centres. Invites are saved when the creator taps "Create invite link", and the link is `/i/<code>`.

- **Code:** 16 random bytes from `crypto.getRandomValues`, written as 22 URL-safe characters. Counting IDs (1, 2, 3…) would let anyone walk through every invite, because the link is the only key. There's no endpoint that lists invites.
- **Endpoints:** `POST /api/invites` (create), `GET /api/invites/<code>` (the mission), `GET /api/invites/<code>/photo` (the photo). The Worker only runs for `/api/*`. Everything else is static files, and `/i/<code>` gets the app's page, which reads the code from the address.
- **What's stored:** the mission as JSON (text cut to the form's limits, the place to about a metre), the photo and its type, and the creation date. Nothing about the visitor.
- **The photo:** a 160×160 copy made in the browser (WebP, or JPEG where the browser can't make WebP), with colour profiles and Exif stripped. The server refuses anything that isn't JPEG or WebP, or is over 60 KB. Whatever the visitor picks, only this small copy is sent.
- **Shared checks:** the server and the invite page use the same mission validator (`inviteMissionFrom`).
- **Rate limit:** Cloudflare's rate limiting binding allows 20 new invites a minute per visitor (by IP address). Cloudflare keeps that count in memory for the minute. Nothing about visitors is stored in our database. Reading invites isn't limited; codes can't be guessed.
- **Deleting:** the editor, the privacy section and the invite page say to email the owner to have an invite deleted. The owner asks for the right command when needed. No automatic deletion yet. Every invite has a creation date, so adding it later is one query.
- **The long links are gone:** the `#invite=` code (compression, link encoding, the photo checkbox) is removed and stays in git history (merge `e5e12d7`). Long links already sent stop working and show "This invite doesn't exist".

## Alternatives

- **Supabase.** Postgres, file storage and logins, with a good dashboard. It would mean a second platform and a new dependency, and the security depends on Row Level Security rules being right, because the browser holds the access key. Free projects are paused after 7 days of low activity, which would break every invite link of a quiet portfolio site until someone resumes it.
- **Keep the long links.** No server, but too long for Discord, and the photo had to shrink.
- **Text in the link, only the photo stored.** Links would still be about 450 characters, and there would be two systems to keep in step.
- **Fall back to long links when the server says no.** Rejected by the owner: two ways of making a link to keep track of.
- **Daily limits per visitor and a site-wide cap, with hashed IP addresses.** Left for later. The Workers Free plan can't be billed; going over its daily limits makes the database refuse writes until midnight UTC.

## Consequences

- Photos are uploaded when an invite is created, so "your photo is never uploaded" no longer holds. The page says when it's uploaded and how to have it deleted.
- Invites are personal data stored on Cloudflare. For now the safeguards are unguessable codes, no listing, nothing stored about visitors, and deletion on request.
- The owner's email address is public on the site.
- Invite pages need the Worker and D1 to be up.
- Local development needs the table once: `pnpm db:migrate:local`. Deploys apply new migrations before deploying, so the GitHub Actions token needs D1 permission.
- RSVP can use the same Worker and database.
