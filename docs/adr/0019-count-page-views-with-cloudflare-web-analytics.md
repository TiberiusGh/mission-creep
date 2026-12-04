# 0019. Count page views with Cloudflare Web Analytics

- **Date:** 2026-12-04
- **Status:** Accepted (#109).

## Context

The owner wants to see whether anyone uses the site, where visitors come from and how fast pages load for them. After the move to `mission-creep.tiberiusgh.com` ([0018](0018-host-on-a-subdomain-of-tiberiusgh-com.md)), Cloudflare already added its Web Analytics script to the pages by itself, through the owner's `tiberiusgh.com` zone. Browser visits to the editor and to invite pages carried it before the About text said so.

## Decision

- **Cloudflare Web Analytics, with Cloudflare's automatic setup.** Cloudflare adds its script (`static.cloudflareinsights.com/beacon.min.js`) to the HTML as it passes through. Nothing in the code loads it, so pull request Previews and local development don't count.
- **No cookies, no local storage, no fingerprinting:** it counts page views, referrers, countries and page speed (Core Web Vitals), sent to `/cdn-cgi/rum` on the site itself.
- **The About texts say so,** in the editor and on invite pages, and the README lists it among the network calls.

## Alternatives

- **No analytics.** No way to tell whether a LinkedIn post brought anyone.
- **Count in the Worker** (a request counter in D1 or Analytics Engine). No script at all, but more code, and it would count bots too. It's still the way to count Save and Share later, which Web Analytics doesn't see.
- **Google Analytics, Plausible and similar.** Cookies, a consent banner, or a paid plan.

## Consequences

- Ad blockers block the script, so the numbers are low.
- Page paths include invite codes (`/i/<code>`), so the analytics dashboard lists them. Only the account owner sees it, and the owner can read the invites anyway.
- If the zone's Web Analytics setting changes, this site's counting changes with it. To stop counting this site only, add a Web Analytics rule for the hostname or turn its automatic setup off.
