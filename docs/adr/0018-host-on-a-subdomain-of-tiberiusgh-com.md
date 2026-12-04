# 0018. Host on a subdomain of tiberiusgh.com

- **Date:** 2026-12-04
- **Status:** Accepted. Settles the open domain question in the README (#116).

## Context

The site ran at `mission-creep.tiberius-gherac.workers.dev`, and that address appears in every invite link and link preview. The candidates were a domain of its own (`missioncreep.lol`, `missioncreep.app`). The owner already has `tiberiusgh.com`, with their other projects on subdomains, and its DNS is on Cloudflare.

## Decision

- **`mission-creep.tiberiusgh.com`**, attached to the Worker as a Cloudflare Custom Domain (`routes` in `wrangler.jsonc`). Cloudflare creates the DNS record and the certificate.
- **The old address redirects.** Every page request on `mission-creep.tiberius-gherac.workers.dev` (`GET`/`HEAD`, not `/api/*`) gets a 301 to the same path on the new address, so invite links already shared keep working. `/api/*` keeps answering on both, so a page still open on the old address doesn't break. To redirect the editor too, `/` now runs the Worker first, which then serves `index.html`.
- **Pull request Previews stay on `workers.dev`** (their own addresses, which don't redirect), where Cloudflare marks them `noindex`.
- **A canonical link** to `https://mission-creep.tiberiusgh.com/` in `index.html`; invite pages get their own address as canonical. `security.txt` names the new address.
- The custom domain was attached before the redirect was merged (`wrangler triggers deploy`), so no deploy could redirect to an address that didn't work yet. Deploys that keep the same domain don't need the token's Workers Routes permission.

## Alternatives

- **A domain of its own.** A product feel and a short name, but a yearly cost and a renewal to remember. For a portfolio piece, the owner's own domain says who made it.
- **A path, `tiberiusgh.com/mission-creep`.** The app expects to live at the root (`/i/…`, `/api/…`, `/assets/…`), and the main site would have to route to it.
- **Turn `workers.dev` off.** Every invite link already shared would break.

## Consequences

- Invite links and previews show the owner's domain.
- Every visit to the editor at `/` now counts as a Worker request (the free plan allows 100,000 a day).
- The site lives in the same Cloudflare zone as the owner's other projects, so zone-wide settings apply to it too. If Web Analytics is turned on for the zone, Cloudflare may add its script to these pages, and the About text must then say so (#109).
