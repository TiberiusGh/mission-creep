# CLAUDE.md

Read `docs/spec.md` first. It is the spec; `README.md` is the short version.

`design/` holds the visual references. Open the HTML files to see the intended look, then match it. Don't copy their code structure.

## Before writing code

- Ask the user to settle the open decisions in the spec that block the work, React or Web Components first, before scaffolding.
- Work one GitHub issue at a time. Issues come from the user's requests: write them in the user's words and file them under the "Phase 1 MVP" milestone. The pull request that finishes an issue says `Closes #N`. Stop after each pull request, summarise what changed and how to test it, and wait for the user.

## Rules

- Build phase 1 only, unless the user asks for more. No accounts. The only backend is the invite Worker and its D1 database (ADR 0011); photos are uploaded only when an invite is created.
- Never use `innerHTML`, except when defining a `<template>`.
- TypeScript in strict mode. Write Vitest tests for the pure functions (layout, wrapText, contrast, slug).
- The preview and the export use the same canvas renderer.
- Self-host Barlow Condensed and Inter (SIL Open Font License).
- No Rockstar or GTA assets, fonts, logos or names in the product. The one exception, the owner's decision: the three GTA VI HUD icons the cheat codes use (ADR 0020).
- Ask before adding a dependency that isn't listed under tech stack in the spec.
- Every change goes on a feature branch and reaches `main` through a pull request. Never commit or push to `main` directly: a push to `main` deploys to production.
- Record each significant decision as a numbered file in `docs/adr/` (see its README), in the same pull request as the change it explains.
