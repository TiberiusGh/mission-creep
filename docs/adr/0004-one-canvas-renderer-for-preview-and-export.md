# 0004. One canvas renderer for the preview and the export

- **Date:** 2026-11-29
- **Status:** Accepted

## Context

The live preview has to look exactly like the PNG people download or share. If the preview and the export are drawn by different code, they drift apart: text wraps at different points, fonts fall back, spacing shifts.

## Decision

Draw the image with the Canvas 2D API at full export size, for example 1080×1920 for a story. The preview is that same canvas, scaled down with CSS. The export is `canvas.toBlob()` on it.

- `layout(mission, format)` is a pure function. It returns positions and sizes for the map, pin, info box and wrapped text lines, with no DOM access, and it is unit-tested.
- Text is wrapped with `measureText` and clamped to a maximum number of lines per format.
- Fonts are loaded with `document.fonts.load()` before the first draw.

## Alternatives

- **An HTML and CSS preview, with a separate export step** (drawing again on a canvas, or converting the DOM with a library such as html2canvas). The preview would be easier to style, but it would never be guaranteed to match the export.

## Consequences

- The preview can't drift from the export, because they're the same pixels.
- Text layout is our own code instead of CSS, so wrapping and clamping need their own tests.
- The first draw has to wait for fonts, or the first image renders in a fallback font.
- The pulsing ring on the pin exists only in the live UI and is never drawn into the exported image.
