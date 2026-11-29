# 0009. Address suggestions with Photon

- **Date:** 2026-11-30
- **Status:** Accepted. Supersedes the address-search part of [0008](0008-real-maps-in-phase-1-from-openstreetmap.md), which named OpenStreetMap's Nominatim.

## Context

Address search shipped with Nominatim, searching only when Find is pressed. The owner wants suggestions while typing. Nominatim's usage policy forbids that outright: "you must not implement such a service on the client side using the API."

## Decision

Use **Photon by komoot** for address search, both for suggestions while typing and for Find.

- It's free, needs no account or key, uses the same OpenStreetMap data as our map, and lists type-ahead suggestions as a feature.
- **Being fair to a free service:** ask only after 3 characters and a pause of 0.3 s, cancel requests that are no longer needed, remember results, and ask for at most 5 suggestions. Typing "kalmar slott" letter by letter sends one request.
- **Results near the current map come first,** using Photon's position bias.
- Find and Enter take the first suggestion, so there's one search service instead of two.

## Alternatives

- **Keep Nominatim and add nothing.** Allowed, but no suggestions, which was the request.
- **A service that needs an account** (Geoapify, LocationIQ, MapTiler). Firmer limits and better uptime, but a sign-up, a key visible in the app, and terms to follow for each.

## Consequences

- Text typed in the address box goes to komoot's servers while typing, not only on Find. The note by the address box says so and suggests a landmark rather than a home address.
- Photon promises no availability: "extensive usage will be throttled" and terms "might be subject of change". If it slows down or stops, the search shows "Couldn't reach the place search". Switching to another service means changing `src/mission/placeSearch.ts`.
- Nominatim is no longer used.
