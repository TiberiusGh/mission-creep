# 0002. Host on Cloudflare Workers, deployed by GitHub Actions

- **Date:** 2026-11-29
- **Status:** Accepted

## Context

The app is a static site with no backend (see [0003](0003-no-backend-in-phase-1.md)). A broken push must never reach production. Nobody uses the site yet, so production can double as the place to test changes.

## Decision

Host the built site as **Cloudflare Workers static assets**. No Worker code runs; Cloudflare only serves the files in `dist/`.

Deploy from **GitHub Actions** with Wrangler, Cloudflare's command-line tool. The workflow in `.github/workflows/ci.yml` runs install, lint, format check, tests and build on every push. On `main`, if all of them pass, it runs `wrangler deploy`, and the change goes to production at https://mission-creep.tiberius-gherac.workers.dev. Pushes to other branches run the same checks without deploying.

## Alternatives

- **Cloudflare Pages.** It still works, but Cloudflare recommends Workers for new projects and puts new features there.
- **Cloudflare's dashboard Git integration (Workers Builds).** Simpler setup and no secrets in GitHub, but Cloudflare builds and deploys separately from our CI, the settings live in the dashboard instead of the repo, and the tests would run twice.
- **GitHub Pages.** Needs a paid plan for a private repo and has no branch previews.
- **A preview URL for every branch, with `wrangler preview`.** Tried and working, but it's an open beta command that needs extra config, and it isn't needed while nobody uses the site. Worth adding back once people do.

## Consequences

- The repo needs two secrets, `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. The token comes from the "Edit Cloudflare Workers" template and only covers Workers on one account.
- Wrangler is a pinned dev dependency, so local runs and CI use the same version. `pnpm exec wrangler dev` serves `dist/` the same way Cloudflare does.
- Changes are tested on production after they're merged. That includes sharing from a phone, since the Web Share API only works over HTTPS.
- The site uses the free `workers.dev` address until a domain is chosen.
