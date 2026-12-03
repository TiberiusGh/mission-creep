# 0015. Open on a real place, with Spawn point instead of the drawn map

- **Date:** 2026-12-03
- **Status:** Accepted. Changes "Loaded on demand" in [0008](0008-real-maps-in-phase-1-from-openstreetmap.md): the real map now loads on every visit.

## Context

The editor opened on the hand-drawn map, which the owner had already set aside as the look to aim for (#12). Real places look much better, but a visitor had to find Random place or the search first. The owner also wanted a quick way to put the pin where they are, without the browser asking for their location the moment the page opens.

## Decision

- **The editor opens on a random place** from the Random place list. `defaultMission` stays as it is (its place is still `null`), because invite checks fall back to it; the editor adds the random place when it starts.
- **Spawn point replaces Drawn map** in the Map tab, with a crosshair. It asks the browser for the location only when pressed and puts the pin **exactly** there, as a place named "your spawn point". No rounding and no warning, by the owner's choice. Invites already store coordinates to five decimals (about a metre).
- **The drawn map stays as a hidden fallback.** It has no button, but it still shows when the real map can't load (no WebGL, offline, OpenFreeMap down), with the note the preview already gives.
- **About says** that the map comes from OpenFreeMap, and that the location is used only to place the pin and leaves the device only in an invite the visitor creates.

## Alternatives

- **Keep opening on the drawn map.** The first impression would stay the weakest look.
- **Ask for the location on load and open on it.** A permission prompt before the visitor has seen anything, which most people refuse.
- **Round the location, or warn in the invite panel.** Turned down by the owner: the warning read as clutter, and rounding moves the pin and the directions off the real spot.
- **Name the spot by reverse geocoding** (Photon's reverse search). It would send exact coordinates to another service just to get a street name.

## Consequences

- Every visit loads MapLibre (about 300 KB compressed) and the map pieces for the starting place, so the first visit is heavier and the picture takes a moment longer to appear.
- Every visitor's browser contacts OpenFreeMap, not only those who pick a real place.
- Every image shows "© OpenStreetMap contributors" unless the real map fails.
- An invite made from Spawn point can show where someone lives. Anyone with the link can see it; deletion stays by email.
