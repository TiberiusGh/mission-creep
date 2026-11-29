# 0001. Use React for the UI

- **Date:** 2026-11-29
- **Status:** Accepted

## Context

Phase 1 is a single page: a form with about ten linked fields and a live canvas preview. Some fields depend on each other. The pin is either initials or an icon, the briefing has a character counter, and one tap on an example mission fills the whole form. Every change has to redraw the preview.

The project bans `innerHTML` outside `<template>` definitions, so whichever UI layer we pick has to build the DOM without it.

## Decision

Use React (with Vite and TypeScript) for the UI.

The form state lives in one mission object. Every change produces a new object, and the preview redraws from it. The canvas renderer and the layout code stay plain TypeScript with no React imports, so they can be tested and reused on their own.

## Alternatives

- **Plain Web Components.** No framework runtime and the smallest possible bundle. But every field would need hand-written wiring: cloning a `<template>`, finding elements with `querySelector`, adding event listeners and keeping attributes in sync. That's a lot of code to read for a form this size, and it's easy to get subtly wrong.

## Consequences

- JSX builds the DOM without `innerHTML`, so the rule holds without effort. An ESLint rule also blocks `innerHTML` and `dangerouslySetInnerHTML`.
- React adds about 60 KB of gzipped JavaScript. The placeholder build is 69 KB gzipped, almost all of it React. That's acceptable for a tool people open on purpose.
- More developers can read and change React code than hand-rolled Web Components.
