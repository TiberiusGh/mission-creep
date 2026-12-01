# 0013. Keyboard and controller navigation in the editor

- **Date:** 2026-12-01
- **Status:** Accepted

## Context

The owner wants the editor usable with a keyboard and a game controller, without adding button symbols to it. The invite page already reads a controller's face buttons through the Gamepad API (`useGamepad`). On phones the picture strip, the tabs and the bottom bar are pinned in place, so on screen they overlap fields that are further down the page.

## Decision

- **Keyboard:** the browser's Tab order reaches everything already. The Card · Map · Style tabs follow the standard tabs pattern: only the selected tab is in the Tab order, and the arrow keys, Home and End switch tabs. Esc closes an open panel (the browser does this for `<dialog>`) or the big picture.
- **Controller:** `useGamepad` now reports the D-pad, the left stick (pushed past 60 %, its stronger direction only), the shoulder buttons and the face buttons. The invite page still listens to the face buttons only.
  - The D-pad or stick moves focus. **Up and down go to the previous or next row in page order; left and right move within a row** (`nextFocusIndex`, tested). A row is a run of neighbouring fields and buttons with the same parent that sit side by side on screen, like the tabs, the icon choices or the format buttons. Up or down lands on the item nearest across.
  - Cross/A presses the focused item, Circle/B closes an open panel or the big picture, L1/R1 switch tabs and focus the tab's first field, and Triangle/Y shows or hides the big picture on phones.
  - While a panel is open, focus moves only inside it.
  - A controller press shows the orange focus ring on buttons; a tap or click hides it again.
- **Phones:** the page keeps room for the pinned strip, tabs and bar when the browser scrolls a field into view (`scroll-padding`). That also helps when a tap on a field opens the keyboard.

## Alternatives

- **Moving by distance on screen** (nearest item in the pressed direction). Pinned elements overlap other rows on screen, so it skipped fields hidden behind the bottom bar.
- **Button symbols in the editor,** as on the invite page. The owner asked for the behaviour only.
- **Spatial navigation in the browser.** It isn't shipped in any major browser.

## Consequences

- Any new row of buttons should share a parent element, or the controller treats each button as its own row.
- Holding the stick or D-pad moves once; moving again needs another push.
