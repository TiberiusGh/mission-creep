# Design canvas

The design canvas where Mission Creep's look was worked out with the assistant on claude.ai: the "what's next" canvas, copied here so the history stays with the code. Many boards show options that were turned down. It's a record, not a reference to match; the [README](../../README.md) and the live app are the source of truth.

## Open it

Open `index.html` in a browser. It lays every board out where it sits on the canvas, under its row title, with zoom buttons at the top. Each board is a live HTML page, so you can also open one on its own from `boards/`.

## What's here

- `canvas.json`: the canvas layout: where each board sits, its size and title, and the row titles.
- `boards/`: one HTML file per board, as made for the canvas (`.dc.html`). They point to the canvas's own script, `support.js`, which belongs to claude.ai and isn't copied; the boards show the same without it.
- `images/`: the screenshots and exports the boards show. On the canvas these were uploaded files; here they have readable names.

## What's different from the canvas

- The sticky notes (questions and answers between the owner and the assistant) are left out. The row titles stay.
- Some boards used a test portrait photo that wasn't ours to publish. A plain silhouette (`images/portrait-placeholder.jpg`) stands in for it, also where the photo was part of two screenshots (`export-story-real-map.jpg`, `export-post-real-map.jpg`).
