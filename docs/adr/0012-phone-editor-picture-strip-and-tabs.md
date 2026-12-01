# 0012. Phone editor: a picture strip, three tabs and a bottom bar

- **Date:** 2026-12-01
- **Status:** Accepted

## Context

Most people will make missions on a phone. On a phone the editor was one long form with the picture under it, so every change meant scrolling down to see it and back up to edit. The owner chose the direction on the design canvas from a few mock-ups.

## Decision

- **The picture stays in view.** On screens narrower than 800 px, where the form and the picture don't fit side by side, the live preview is a full-width strip stuck to the top while the page scrolls. The logo bar and the strip take half the screen; the fields get the other half. The strip is cut so the pin and the card sit in its middle (`stripImageTop`, tested); an image shorter than the strip is centred in it.
- **Pulling the handle down makes the strip as tall as the screen allows,** keeping the tabs and the bottom bar on screen. The picture always fills the width, with no bars at the sides; a Story picture taller than the space is cut at the top and bottom, centred on the pin like the strip. Pulling it up, tapping it, choosing a tab, or scrolling down (a swipe up, or the mouse wheel) goes back to editing.
- **Three tabs: Card, Map, Style.** Card holds what the card shows (title, tag line, briefing, photo). Map holds the place and the pin, because the pin lives on the map. Style holds the colour, day or night, and the format. The editor opens on Card.
- **One bar at the bottom:** Share, Save (a download icon) and Invite link. Where the browser can't share files, the bar shows "Save image" and Invite link.
- **No footer on phones.** The status bar would sit wherever a tab's fields end, floating above the bottom bar. About moves to the logo bar and opens as a sheet with everything the footer had: the credit, Made by Tiberius and the small print. Big screens keep the status bar.
- **Invite link and About open a native `<dialog>`** (one shared `ModalSheet`), a bottom sheet on phones and a centred panel on big screens. The browser gives the dimmed backdrop, Esc to close and focus handling. Making the link starts when the panel opens.
- **One page for both sizes.** The same form is laid out by CSS: from 800 px the tab buttons are hidden and all three groups show in order, beside the picture as before. Side by side never wraps; the picture shrinks first, so there's no in-between layout with the form above the picture.

## Alternatives

- **The picture in a drawer** that opens over the form. It hides the picture while editing, which is the problem we're solving.
- **A Full screen button** on the strip. Pulling the handle down does the same without another button.
- **Four tabs, with Pin on its own.** The Pin tab held only three fields, and the pin is part of the map.
- **The footer always under the bottom bar.** Always visible, but it takes about 40 px from the fields on every tab.
- **A quieter footer at the end of each tab.** It still moves with each tab's length.
- **A separate phone component tree.** Two forms to keep in step; CSS alone can move the same fields.
- **A scrolling panel inside a fixed-height page.** Page scrolling copes better with phone keyboards and browser bars.

## Consequences

- Each change shows in the strip while you type, on any phone.
- The logo bar's height (64 px) and the room kept for the tabs and the bottom bar (160 px) are numbers in the CSS; changing the header, the tabs or the bar means checking them.
- On big screens the tabs are hidden, so the panels keep their tab roles with no visible tabs. Screen readers still read each group's name.
