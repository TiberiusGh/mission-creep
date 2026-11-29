# 0002. Host on Cloudflare Workers, deployed by GitHub Actions

- **Date:** 2026-11-29
- **Status:** Accepted

## Context

The app is a static site with no backend (see [0003](0003-no-backend-in-phase-1.md)). We want every push to be testable on a real phone, and a broken push must never reach production.

## Decision

Host the built site as **Cloudflare Workers static assets**. No Worker code runs; Cloudflare only serves the files in `dist/`.

Deploy from **GitHub Actions** with Wrangler, Cloudflare's command-line tool. The workflow in `.github/workflows/ci.yml` runs install, lint, format check, tests and build on every push. Only if all of them pass does it deploy:

- a push to `main` runs `wrangler deploy` and goes to production at https://mission-creep.tiberius-gherac.workers.dev;
- a push to any other branch runs `wrangler preview` and gets its own URL, such as `https://<branch>-mission-creep.tiberius-gherac.workers.dev`.

## Alternatives

- **Cloudflare Pages.** It still works, but Cloudflare recommends Workers for new projects and puts new features there.
- **Cloudflare's dashboard Git integration (Workers Builds).** Simpler setup and no secrets in GitHub, but Cloudflare builds and deploys separately from our CI, the settings live in the dashboard instead of the repo, and the tests would run twice.
- **GitHub Pages.** Needs a paid plan for a private repo and has no branch previews.

## Consequences

- The repo needs two secrets, `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. The token comes from the "Edit Cloudflare Workers" template and only covers Workers on one account.
- Wrangler is a pinned dev dependency, so local runs and CI use the same version. `pnpm exec wrangler dev` serves `dist/` the same way Cloudflare does.
- `wrangler preview` is in open beta. It needs a `previews` block in `wrangler.jsonc`, even an empty one.
- Branch previews matter most in milestone 6: the Web Share API only works over HTTPS on a real phone, so a preview URL is the only place to test sharing before production.
- The site uses the free `workers.dev` address until a domain is chosen.
