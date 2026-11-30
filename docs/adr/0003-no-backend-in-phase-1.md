# 0003. No backend in phase 1

- **Date:** 2026-11-29
- **Status:** Accepted. The network part is superseded by [0008](0008-real-maps-in-phase-1-from-openstreetmap.md): real maps load map data from OpenFreeMap. The no-backend part is superseded by [0011](0011-invites-stored-in-cloudflare-d1.md): invites are stored in Cloudflare D1.

## Context

People will add personal photos and inside jokes to their missions. The product promises that photos never leave the device. Phase 1 only needs to make an image and hand it to the phone's share sheet or a download.

## Decision

Everything in phase 1 runs in the browser. No server, database, accounts or uploads.

- The portrait photo is held in memory only and is never stored or sent anywhere.
- The only network requests are for the app's own static files. Fonts are self-hosted instead of loaded from Google Fonts.
- If privacy-friendly analytics are added later, they count exports and shares only, with no personal data.

## Alternatives

- **A small backend from the start**, to save missions or prepare for invite links. It would bring hosting costs, personal data to protect under GDPR, and abuse handling, all before the core idea is proven.

## Consequences

- "Photos never leave your device" is true by construction, and the page can say so.
- Hosting stays static and free (see [0002](0002-host-on-cloudflare-workers-deployed-by-github-actions.md)).
- Missions can't be saved across devices or shared as links. Sharing means sharing the PNG.
- Phase 2 invite links need a backend. That will be a new decision record when phase 2 starts.
