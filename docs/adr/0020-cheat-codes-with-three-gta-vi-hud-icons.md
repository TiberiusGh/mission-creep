# 0020. Cheat codes, with three GTA VI HUD icons

- **Date:** 2026-12-04
- **Status:** Accepted (#90). Makes one exception to [0007](0007-gta-vi-style-built-from-original-work.md) ("take the feel, never the assets").

## Context

The owner wanted cheat codes: typing a word triggers a special effect. From the mockups they picked two, PAYDAY (money in the top right) and FBI (the Federal Bureau of Invitations comes after you), only one at a time, drawn into the pictures and carried by invite links. Phones have no keyboard and the controller's buttons already do things, so the codes need another way in there too.

For the HUD the owner chose three icons from GTA VI, as found on gtabase.com: the hollow wanted star, the BuckMe app and pocket cash. Original look-alikes were drawn and offered first; the owner decided to use the real ones.

## Decision

- **Two cheats, `PAYDAY` and `FBI`, one at a time.** Typing another replaces the active one; typing the same one again switches it off (`toggledCheat`).
- **Three ways in:** type the word anywhere outside a text field; enter it in the box in About (the way in on phones, hinted at with a joke); or press Select (Share, View, −) on a controller, which opens About at that box. Button sequences were rejected: the face buttons and the D-pad already act on both pages.
- **The cheat is part of the mission** (`cheat: 'payday' | 'fbi' | null`), so the renderer draws its HUD, and for FBI a red glow along the left and top edges and a blue one along the right and bottom, into every picture (preview, saved image, the invite page's Save image, the link preview picture), and invites store and validate it like the other fields. The invite page starts with the invite's cheat; visitors can switch it for themselves.
- **The HUD:** top right, clear of the map icons. PAYDAY: `$67 000` then the BuckMe icon, `$4 200` then the pocket cash icon, both rows the same size. FBI: five hollow stars. Only there: a row of them inside the mission card was built and turned down, so the card stays as it is.
- **It stays until switched off.** While a cheat is on, "CHEAT ACTIVATED" stays top left; FBI keeps flashing red and blue around all four edges (under 2 flashes a second, steady with reduced motion) and keeps the banner "The Federal Bureau of Invitations is on its way. Attendance is mandatory. Resistance is futile." in the middle of the screen. Switching off shows "CHEAT DEACTIVATED" briefly.
- **The three icons are Rockstar's artwork, served from this site** (`src/render/hud/`), not linked from gtabase.com, so visitors don't load anything from another site. About credits them: "The cheat code icons are © Rockstar Games."

## Alternatives

- **Our own look-alike icons** (a purple coin with "$", a wallet badge, plain hollow stars): no copyright question, offered and turned down by the owner.
- **Link the images from gtabase.com:** every visitor would load from a third site, and the icons would break if that site changed.
- **Button sequences on the controller:** would fire the prompts and the editor's navigation along the way.

## Consequences

- The project now ships three images it doesn't own. Rockstar or Take-Two could ask for their removal (for example with a DMCA notice to GitHub or Cloudflare). If that happens, replace the three files in `src/render/hud/` with original drawings; nothing else depends on them.
- Invites made before this have no cheat.
- The cheat is the only mission field that changes the picture without a form control.
