# 0007. GTA VI's mission style, built from original work

- **Date:** 2026-11-29
- **Status:** Accepted

## Context

Mission Creep exists because people already edit GTA screenshots into joke missions. The look is the joke: if an image doesn't read as a GTA VI mission at a glance, it doesn't land.

Take-Two enforces its rights actively. On 24 November 2026 its DMCA notice led GitHub to disable 3,007 repositories tied to an unofficial GTA VI PC port. Those projects reproduced Take-Two's code and game files. The product also must not suggest it's made or endorsed by Rockstar.

## Decision

Aim for the feel of GTA VI's map and mission screens, and build it entirely from original work.

- **Take the feel:** a stylised map, a pin with a short label, a dark mission card with an accent bar, condensed uppercase titles and a short, deadpan briefing.
- **Never take the assets:** use only our own map illustrations, icons and colour presets, and open-licensed fonts (Barlow Condensed and Inter). No screenshots, map images, logos, icons or fonts from the game, and no copying their UI element by element.
- **Name the inspiration only in internal docs** such as the README and these records. It never appears in the product UI, the site's title or metadata, the domain, or the repo's name, description or topics.
- **The footer says** "Not affiliated with Rockstar Games or Take-Two Interactive."

## Alternatives

- **A faithful copy, using screenshots, the game's fonts or a traced map.** Closest to the real thing, but it infringes their copyright and invites a takedown.
- **A generic map style with no game reference.** Safe, but it loses the joke, which is the reason anyone would use it.

## Consequences

- Designs are judged on "reads as a GTA VI mission", not on "matches it pixel for pixel".
- Every visual asset must be original, so it can be shown to be ours if anyone asks.
- If the repo goes public, naming GTA VI in the README makes it easier to find in searches. That's a descriptive reference, not a claim of affiliation, but check it again before going public. This record is not legal advice.
