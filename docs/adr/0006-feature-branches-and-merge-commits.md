# 0006. Feature branches, pull requests and merge commits

- **Date:** 2026-11-29
- **Status:** Accepted

## Context

A push to `main` deploys to production (see [0002](0002-host-on-cloudflare-workers-deployed-by-github-actions.md)). The repo will also be read by potential employers, so its history should show how the work was planned and done.

## Decision

- Every change goes on a feature branch and reaches `main` through a pull request. Nothing is committed or pushed to `main` directly.
- Each pull request is checked by CI and gets a preview URL before it's merged.
- Pull requests are merged with a merge commit that keeps every branch commit. Squash and rebase merging are turned off in the repo settings, so there's only one way to merge.
- Merged branches are deleted automatically.
- Work starts from a GitHub issue, written from the owner's request at the time it's asked for, and filed under the "Phase 1 MVP" milestone. The pull request that finishes it closes the issue.

## Alternatives

- **Squash merging.** Gives a tidier `main`, with one commit per pull request, but hides the individual steps. The original commits stay visible only on the pull request page.
- **Planning every issue up front from the README's milestone list.** Tried and dropped the same day. Issues written in one batch don't reflect real requests, and the bottom-up order left nothing to look at until the renderer existed. The list stays in the README as a roadmap.
- **Committing straight to `main`.** Faster for a solo project, but every commit would go live without being tested on a branch first, and the history would show no review step.

## Consequences

- Commits on a branch should be small and say what they do, because they all end up on `main`.
- GitHub can't enforce this yet: branch rules (rulesets) need GitHub Pro or a public repo. Until then it's a working rule, written in `CLAUDE.md`. When the repo goes public, add a ruleset that requires a pull request and requires the "Check and deploy" check to pass. Don't require an approval, because GitHub doesn't let you approve your own pull request.
