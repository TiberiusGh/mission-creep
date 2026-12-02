# Design history

Screenshots of the boards on the design canvas where Mission Creep's look was worked out, round by round, in the order they were made. Many show options that were turned down, so this folder records how the decisions were made. It isn't a spec: the [README](../../README.md) and the live app are.

- Each round starts with the problem and ends with the outcome.
- The sticky notes from the canvas (questions and answers between the owner and the assistant) are left out.
- Some boards had a test portrait photo that wasn't ours to publish; a plain silhouette stands in for it.

## 1. What the app made at the start

Real exports from the app on the drawn map, put on the canvas to review the look as a whole.

<table>
<tr><td valign="top"><img src="01-starting-point/main.webp" width="200" alt="Story · 1080×1920 · live now"></td><td valign="top"><img src="01-starting-point/post.webp" width="300" alt="Post · 1080×1080 · live now"></td></tr>
<tr><td valign="top">Story · 1080×1920 · live now</td><td valign="top">Post · 1080×1080 · live now</td></tr>
<tr><td valign="top"><img src="01-starting-point/wide.webp" width="400" alt="Wide · 1920×1080 · live now"></td></tr>
<tr><td valign="top">Wide · 1920×1080 · live now</td></tr>
</table>

**Outcome:** The starting point for the rounds below.

## 2. A drawn map in the GTA VI style (issue #12)

An original drawn map in the game's colours, based on screenshots the owner shared.

<table>
<tr><td valign="top"><img src="02-drawn-map-draft/map-story.webp" width="200" alt="Draft: Story with the GTA VI-style map"></td><td valign="top"><img src="02-drawn-map-draft/map-post.webp" width="300" alt="Draft: Post with the GTA VI-style map"></td></tr>
<tr><td valign="top">Draft: Story with the GTA VI-style map</td><td valign="top">Draft: Post with the GTA VI-style map</td></tr>
<tr><td valign="top"><img src="02-drawn-map-draft/map-wide.webp" width="400" alt="Draft: Wide with the GTA VI-style map"></td></tr>
<tr><td valign="top">Draft: Wide with the GTA VI-style map</td></tr>
</table>

**Outcome:** Parked: issue #12 was closed as not planned. Real places from OpenStreetMap came instead ([ADR 0008](../../docs/adr/0008-real-maps-in-phase-1-from-openstreetmap.md)).

## 3. How to group the form

Sections (Card, Pin, Image), or a flat list with each sub-field attached to its field.

<table>
<tr><td valign="top"><img src="03-form-grouping/form-sections.webp" width="220" alt="Option A: Card / Pin / Image sections"></td><td valign="top"><img src="03-form-grouping/form-flat.webp" width="220" alt="Option B: flat, sub-fields attached"></td></tr>
<tr><td valign="top">Option A: Card / Pin / Image sections</td><td valign="top">Option B: flat, sub-fields attached</td></tr>
</table>

**Outcome:** B, the flat list ([#46](https://github.com/TiberiusGh/mission-creep/pull/46)). Phones later got tabs instead (rounds 9 and 10).

## 4. Footers for the editor and the invite page

Three footer styles, shown on both pages.

<table>
<tr><td valign="top"><img src="04-footers/footer-a-editor.webp" width="260" alt="A · Editor: one quiet line"></td><td valign="top"><img src="04-footers/footer-b-editor.webp" width="260" alt="B · Editor: a real footer"></td><td valign="top"><img src="04-footers/footer-c-editor.webp" width="260" alt="C · Editor: game status bar"></td></tr>
<tr><td valign="top">A · Editor: one quiet line</td><td valign="top">B · Editor: a real footer</td><td valign="top">C · Editor: game status bar</td></tr>
<tr><td valign="top"><img src="04-footers/footer-a-invite.webp" width="260" alt="A · Invite page: one quiet line"></td><td valign="top"><img src="04-footers/footer-b-invite.webp" width="260" alt="B · Invite page: a real footer"></td><td valign="top"><img src="04-footers/footer-c-invite.webp" width="260" alt="C · Invite page: game status bar"></td></tr>
<tr><td valign="top">A · Invite page: one quiet line</td><td valign="top">B · Invite page: a real footer</td><td valign="top">C · Invite page: game status bar</td></tr>
</table>

**Outcome:** C, the game-style status bar ([#62](https://github.com/TiberiusGh/mission-creep/pull/62)). The invite page later traded its footer for map prompts ([#65](https://github.com/TiberiusGh/mission-creep/pull/65)), and phones traded it for About in the logo bar (round 12).

## 5. The invite card

How the mission card should sit on the invite page, with the same see-through style as the image.

<table>
<tr><td valign="top"><img src="05-invite-card/invite-card-a.webp" width="200" alt="Card A: where it is, restyled"></td><td valign="top"><img src="05-invite-card/invite-card-b.webp" width="200" alt="Card B: slides up over the map"></td><td valign="top"><img src="05-invite-card/invite-card-c.webp" width="200" alt="Card C: sits on the map, like the image"></td><td valign="top"><img src="05-invite-card/invite-card-d.webp" width="200" alt="Card D: square 1:1, like the Post picture"></td></tr>
<tr><td valign="top">Card A: where it is, restyled</td><td valign="top">Card B: slides up over the map</td><td valign="top">Card C: sits on the map, like the image</td><td valign="top">Card D: square 1:1, like the Post picture</td></tr>
<tr><td valign="top"><img src="05-invite-card/invite-card-d-about.webp" width="200" alt="Card D: About open"></td></tr>
<tr><td valign="top">Card D: About open</td></tr>
</table>

**Outcome:** D was built and tried, but it didn't feel like an improvement, which led to round 6.

## 6. The invite page: other directions

Different ways to use the whole screen on the invite page.

<table>
<tr><td valign="top"><img src="06-invite-page-directions/invite-e.webp" width="200" alt="E: full-screen map (phone)"></td><td valign="top"><img src="06-invite-page-directions/invite-e-desktop.webp" width="640" alt="E: full-screen map (big screen)"></td></tr>
<tr><td valign="top">E: full-screen map (phone)</td><td valign="top">E: full-screen map (big screen)</td></tr>
<tr><td valign="top"><img src="06-invite-page-directions/invite-f.webp" width="200" alt="F: the shared image and a game menu"></td><td valign="top"><img src="06-invite-page-directions/invite-g.webp" width="200" alt="G: square map and a readable briefing"></td></tr>
<tr><td valign="top">F: the shared image and a game menu</td><td valign="top">G: square map and a readable briefing</td></tr>
</table>

**Outcome:** E, the full-screen map with game-style prompts ([#65](https://github.com/TiberiusGh/mission-creep/pull/65)).

## 7. The editor on a phone

On a phone the picture sat under a long form. Two ways to keep it in sight while editing.

<table>
<tr><td valign="top"><img src="07-editor-on-a-phone/editor-sticky-top.webp" width="200" alt="1 · Picture stays in view (top of the page)"></td><td valign="top"><img src="07-editor-on-a-phone/editor-sticky-map.webp" width="200" alt="1 · Picture stays in view (scrolled to Map)"></td><td valign="top"><img src="07-editor-on-a-phone/editor-drawer-closed.webp" width="200" alt="2 · Picture first, drawer closed"></td><td valign="top"><img src="07-editor-on-a-phone/editor-drawer-map.webp" width="200" alt="2 · Picture first, drawer open on Map"></td></tr>
<tr><td valign="top">1 · Picture stays in view (top of the page)</td><td valign="top">1 · Picture stays in view (scrolled to Map)</td><td valign="top">2 · Picture first, drawer closed</td><td valign="top">2 · Picture first, drawer open on Map</td></tr>
</table>

**Outcome:** 1, the picture stays in view.

## 8. Option 1, revised

A full-width picture, no Full screen button and a tidier menu.

<table>
<tr><td valign="top"><img src="08-option-1-revised/editor-revised-top.webp" width="200" alt="1 revised · Top of the page: the whole picture"></td><td valign="top"><img src="08-option-1-revised/editor-revised-card.webp" width="200" alt="1 revised · Scrolled: full-width strip, Card tab"></td><td valign="top"><img src="08-option-1-revised/editor-revised-map.webp" width="200" alt="1 revised · Scrolled: full-width strip, Map tab"></td></tr>
<tr><td valign="top">1 revised · Top of the page: the whole picture</td><td valign="top">1 revised · Scrolled: full-width strip, Card tab</td><td valign="top">1 revised · Scrolled: full-width strip, Map tab</td></tr>
</table>

**Outcome:** Led to the tabs in round 9.

## 9. Tabs, the pull-down and the invite link

What each tab holds, the menu pulled down to show the whole picture, and the Invite link panel.

<table>
<tr><td valign="top"><img src="09-four-tabs/editor-tab-card.webp" width="200" alt="Opens on Card"></td><td valign="top"><img src="09-four-tabs/editor-tab-pin.webp" width="200" alt="Pin tab"></td><td valign="top"><img src="09-four-tabs/editor-tab-map.webp" width="200" alt="Map tab"></td><td valign="top"><img src="09-four-tabs/editor-tab-style.webp" width="200" alt="Style tab"></td></tr>
<tr><td valign="top">Opens on Card</td><td valign="top">Pin tab</td><td valign="top">Map tab</td><td valign="top">Style tab</td></tr>
<tr><td valign="top"><img src="09-four-tabs/editor-pulled-down.webp" width="200" alt="Menu pulled down: the whole picture"></td><td valign="top"><img src="09-four-tabs/editor-invite-sheet.webp" width="200" alt="After pressing Invite link"></td></tr>
<tr><td valign="top">Menu pulled down: the whole picture</td><td valign="top">After pressing Invite link</td></tr>
</table>

**Outcome:** The Pin tab held too little, so the pin moved into Map and four tabs became three (round 10).

## 10. Three tabs: Card, Map and Style

Card for what the card shows, Map for the place and the pin, Style for the look.

<table>
<tr><td valign="top"><img src="10-three-tabs/editor-three-card.webp" width="200" alt="Three tabs · Card"></td><td valign="top"><img src="10-three-tabs/editor-three-map-initials.webp" width="200" alt="Three tabs · Map, pin as initials"></td><td valign="top"><img src="10-three-tabs/editor-three-map-icon.webp" width="200" alt="Three tabs · Map, pin as an icon"></td><td valign="top"><img src="10-three-tabs/editor-three-style.webp" width="200" alt="Three tabs · Style"></td></tr>
<tr><td valign="top">Three tabs · Card</td><td valign="top">Three tabs · Map, pin as initials</td><td valign="top">Three tabs · Map, pin as an icon</td><td valign="top">Three tabs · Style</td></tr>
<tr><td valign="top"><img src="10-three-tabs/editor-three-invite.webp" width="200" alt="Invite link panel, clearer note"></td></tr>
<tr><td valign="top">Invite link panel, clearer note</td></tr>
</table>

**Outcome:** Built in [#74](https://github.com/TiberiusGh/mission-creep/pull/74), without the note under the invite link.

## 11. Picture size on phones

The logo and the picture take half the screen. Then: a smaller card and pin, with the map zoomed out.

<table>
<tr><td valign="top"><img src="11-picture-size/size-today-strip.webp" width="200" alt="Today · strip at half the screen"></td><td valign="top"><img src="11-picture-size/size-smaller-strip.webp" width="200" alt="Smaller card and pin, map zoomed out · strip"></td><td valign="top"><img src="11-picture-size/size-today-whole.webp" width="200" alt="Today · whole picture"></td><td valign="top"><img src="11-picture-size/size-smaller-whole.webp" width="200" alt="Smaller · whole picture"></td></tr>
<tr><td valign="top">Today · strip at half the screen</td><td valign="top">Smaller card and pin, map zoomed out · strip</td><td valign="top">Today · whole picture</td><td valign="top">Smaller · whole picture</td></tr>
</table>

**Outcome:** The smaller card and pin, in [#74](https://github.com/TiberiusGh/mission-creep/pull/74). It changed the exported images too.

## 12. The footer on phones

With tabs, the footer floated above Share wherever a tab's fields ended.

<table>
<tr><td valign="top"><img src="12-phone-footer/footer-phone-today.webp" width="200" alt="Today · footer floats above Share (Style tab)"></td><td valign="top"><img src="12-phone-footer/footer-phone-a-style.webp" width="200" alt="A · Footer always under the bar (Style)"></td><td valign="top"><img src="12-phone-footer/footer-phone-a-card.webp" width="200" alt="A · Footer always under the bar (Card)"></td><td valign="top"><img src="12-phone-footer/footer-phone-b-style.webp" width="200" alt="B · No footer: About in the logo bar"></td></tr>
<tr><td valign="top">Today · footer floats above Share (Style tab)</td><td valign="top">A · Footer always under the bar (Style)</td><td valign="top">A · Footer always under the bar (Card)</td><td valign="top">B · No footer: About in the logo bar</td></tr>
<tr><td valign="top"><img src="12-phone-footer/footer-phone-b-about.webp" width="200" alt="B · About opened"></td><td valign="top"><img src="12-phone-footer/footer-phone-c-style.webp" width="200" alt="C · Quiet footer at the end of each tab"></td></tr>
<tr><td valign="top">B · About opened</td><td valign="top">C · Quiet footer at the end of each tab</td></tr>
</table>

**Outcome:** B: no footer on phones, and About in the logo bar ([#74](https://github.com/TiberiusGh/mission-creep/pull/74)).
