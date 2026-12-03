# 0014. Log only the invite Worker's errors

- **Date:** 2026-12-03
- **Status:** Accepted. Changes "nothing about visitors is stored" in [0011](0011-invites-stored-in-cloudflare-d1.md): error lines are now kept for a short time.

## Context

When saving or opening an invite fails on the server, nobody finds out. The visitor sees "Couldn't load this invite" or a failed invite link, and the owner has no way to see what went wrong. Cloudflare's Workers Logs can keep what the Worker writes to the console, but by default it also keeps one "invocation log" for every request, with the request's details.

The site promises that nothing about visitors is stored, so the About text has to change before any logging starts.

## Decision

- **Workers Logs on, invocation logs off** (`observability.logs` in `wrangler.jsonc`: `enabled: true`, `invocation_logs: false`). Ordinary requests leave no trace in the logs.
- **The Worker writes a line only when something fails.** `handleRequest` catches any unexpected error (a database error, a bug), logs `The invite API failed (<action>)` with the error, and answers with a JSON 500 instead of Cloudflare's error page. Refusals the Worker meant to give (a bad mission, too many invites, an unknown code) aren't logged. The line has the action (`create`, `read` or `photo`) but not the invite code, the mission or the photo.
- **About says so, in parentheses,** on the editor and on the invite page: errors are logged and kept for seven days, and Cloudflare may attach details from the request to them. Cloudflare's docs don't list which request details come with a console line when invocation logs are off, so the text says "may" rather than naming them.
- **Cost:** from 1 December 2026 Workers Logs uses Cloudflare Observability pricing. The Free plan includes 0.5 GB of logs a day, shared across the account, kept for seven days. A few error lines a day are far below that, and on Free, going over stops new logs until midnight UTC rather than billing.

## Alternatives

- **Invocation logs on, sampled.** Useful for traffic numbers, but it stores request details for ordinary visits, which the site promises not to do. Page views are a separate decision (Cloudflare Web Analytics, #109).
- **An error service (Sentry and the like).** Another third party, an SDK and a new line in the privacy text, for a Worker with three endpoints.
- **No logging.** Failures would stay invisible until someone emails.

## Consequences

- The owner can read failures in the Cloudflare dashboard (Workers → mission-creep → Logs) for seven days.
- "Nothing about visitors is stored" is no longer strictly true: an error line may carry request details for seven days. The README and both About texts say so.
- Failures in the browser (the map, the place search) still aren't reported; only the Worker's are.
