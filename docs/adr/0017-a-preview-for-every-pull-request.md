# 0017. A preview for every pull request

- **Date:** 2026-12-04
- **Status:** Accepted. Reverses the "no previews for now" part of [0002](0002-host-on-cloudflare-workers-deployed-by-github-actions.md).

## Context

Every change was first seen running on production, right after its merge. Now that people use invite links, the owner wants to see a change running before it's merged (#98).

## Decision

**Cloudflare Worker Previews**, made by `wrangler preview` (open beta) in a GitHub Actions workflow (`.github/workflows/preview.yml`):

- **One Preview per pull request,** named `pr-<number>`, at `pr-<number>-mission-creep.<subdomain>.workers.dev`. Every push to the pull request updates it, and the workflow keeps one comment on the pull request with its link. When the pull request closes (merged or not), the Preview is deleted.
- **Its own database.** The `previews` block in `wrangler.jsonc` binds `DB` to `mission-creep-previews` (a second D1 database, also in the EU) and gives the invite rate limit its own counter (namespace `1002`). The build output keeps that block, and a test Preview was checked to bind the previews database. Test invites never reach the real database.
- **Migrations first.** Before each Preview, the workflow applies the branch's migrations to the previews database through `wrangler.preview-migrations.jsonc`, which only names that database. A pull request can't touch production's tables.
- **`preview_urls` is on,** so Previews get a `workers.dev` address. Cloudflare sends `X-Robots-Tag: noindex` on Preview addresses.
- **No Preview for pull requests from forks.** They get no secrets, so the job is skipped.

## Alternatives

- **Production as the test environment** (until now). Simple, but every mistake reached people first.
- **A second Worker with its own environment (`--env staging`).** One fixed staging address instead of one per pull request, and a second Worker to keep in step.
- **Version URLs with `wrangler versions upload`.** They run against production's database and rate limit.
- **Protect Previews with Cloudflare Access.** Not needed while Previews hold only test data; easy to add later.

## Consequences

- `preview_urls: true` also turns on Version URLs for production versions (`<version>-mission-creep.<subdomain>.workers.dev`). They run old production code against the real database. Their addresses are hard to guess and aren't published anywhere.
- All Previews share one previews database. A migration from an abandoned pull request stays there; if that gets in the way, the previews database can be emptied and migrated again.
- `wrangler preview` is in open beta, so its output or options may change; the workflow reads the link from its JSON output.
- The free plan keeps up to 100 Previews; Cloudflare deletes the oldest beyond that.
- The GitHub token needs to be allowed to comment on pull requests (`pull-requests: write`, in the workflow only).
