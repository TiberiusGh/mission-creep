# 0008. Real maps in phase 1, from OpenStreetMap

- **Date:** 2026-11-29
- **Status:** Accepted. Supersedes the network part of [0003](0003-no-backend-in-phase-1.md): "The only network requests are for the app's own static files." The address-search part is superseded by [0009](0009-address-suggestions-with-photon.md).

## Context

The owner wants the background to be a real place: typed as an address, or picked with a Random place button. The hand-drawn GTA VI-style map couldn't reach the look (#12): what makes the game's map convincing is real-world detail, which a drawing written as code can't match.

The README had real maps in phase 2, and phase 1 made no network requests at all.

## Decision

Real maps move into phase 1, still without a backend.

- **Data and drawing:** OpenStreetMap vector data, drawn in the browser with MapLibre GL in our own GTA VI-like style (`src/render/mapStyle.ts`). Map pieces and label fonts come from OpenFreeMap, which is free and needs no account.
- **Loaded on demand:** MapLibre loads only when a real place is chosen, so the first page load stays as light as before.
- **Same pixels for preview and export:** the map is rendered off-screen at full export size and copied into our canvas, so [0004](0004-one-canvas-renderer-for-preview-and-export.md) still holds.
- **Random place:** picks from a hand-picked list of good-looking coastal spots. A truly random point lands in the sea most of the time.
- **Credit:** every image with a real map says "© OpenStreetMap contributors", as the data licence requires.
- **Fallback:** if the map can't load (offline, service down), the drawn map is used and the page says so.
- **Later steps:** address search via OpenStreetMap's Nominatim comes next (#48), then a plain note on the page about what is sent where (#49).

## Alternatives

- **Pre-render a few places when building the site.** No requests at run time, but no custom addresses, which is the point of the feature.
- **Ready-made map images (raster tiles).** Simpler, but they come in someone else's look, not ours.
- **Commercial map services.** Need accounts and keys, and cost money past a free tier.

## Consequences

- The app now makes network requests for map data. OpenFreeMap sees which area is being viewed; from step 2, a typed address goes to Nominatim. Photos still never leave the device. The page must say this plainly (#49).
- The real map depends on OpenFreeMap's free service. When it's down, the drawn map takes over.
- Choosing a real place downloads about 300 KB of map code, plus the map pieces for that area.
- Map icons and squares use the same water check on the real map, so they stay on land.
