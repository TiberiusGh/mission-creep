# CLAUDE.md

Read `README.md` first. It is the spec.

`design/` holds the visual references. Open the HTML files to see the intended look, then match it. Don't copy their code structure.

## Before writing code

- Ask the user to settle the open decisions in the README that block the work, React or Web Components first, before scaffolding.
- Work through the milestones in the README in order. Stop after each milestone, summarise what changed and how to run it, and wait for the user.

## Rules

- Build phase 1 only, unless the user asks for more. No backend, no accounts, no uploads.
- Never use `innerHTML`, except when defining a `<template>`.
- TypeScript in strict mode. Write Vitest tests for the pure functions (layout, wrapText, contrast, slug).
- The preview and the export use the same canvas renderer.
- Self-host Barlow Condensed and Inter (SIL Open Font License).
- No Rockstar or GTA assets, fonts, logos or names in the product.
- Ask before adding a dependency that isn't listed under tech stack in the README.
- Every change goes on a feature branch and reaches `main` through a pull request. Never commit or push to `main` directly: a push to `main` deploys to production.
- Each milestone has a GitHub issue. The pull request that finishes it says `Closes #N`.
- Record each significant decision as a numbered file in `docs/adr/` (see its README), in the same pull request as the change it explains.
