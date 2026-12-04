# Decision records

Each file here records one decision that shapes the project: what we chose, what we turned down and why. They follow the [Architecture Decision Record](https://adr.github.io/) format.

| # | Decision | Date |
|---|---|---|
| [0001](0001-use-react-for-the-ui.md) | Use React for the UI | 2026-11-29 |
| [0002](0002-host-on-cloudflare-workers-deployed-by-github-actions.md) | Host on Cloudflare Workers, deployed by GitHub Actions | 2026-11-29 |
| [0003](0003-no-backend-in-phase-1.md) | No backend in phase 1 | 2026-11-29 |
| [0004](0004-one-canvas-renderer-for-preview-and-export.md) | One canvas renderer for the preview and the export | 2026-11-29 |
| [0005](0005-no-licence.md) | No licence (all rights reserved) | 2026-11-29 |
| [0006](0006-feature-branches-and-merge-commits.md) | Feature branches, pull requests and merge commits | 2026-11-29 |
| [0007](0007-gta-vi-style-built-from-original-work.md) | GTA VI's mission style, built from original work | 2026-11-29 |
| [0008](0008-real-maps-in-phase-1-from-openstreetmap.md) | Real maps in phase 1, from OpenStreetMap | 2026-11-29 |
| [0009](0009-address-suggestions-with-photon.md) | Address suggestions with Photon | 2026-11-30 |
| [0010](0010-invite-links-without-a-server.md) | Invite links without a server | 2026-11-30 |
| [0011](0011-invites-stored-in-cloudflare-d1.md) | Invites stored in Cloudflare D1 | 2026-11-30 |
| [0012](0012-phone-editor-picture-strip-and-tabs.md) | Phone editor: a picture strip, three tabs and a bottom bar | 2026-12-01 |
| [0013](0013-editor-keyboard-and-controller-navigation.md) | Keyboard and controller navigation in the editor | 2026-12-01 |
| [0014](0014-log-only-the-invite-workers-errors.md) | Log only the invite Worker's errors | 2026-12-03 |
| [0015](0015-open-on-a-real-place-with-spawn-point.md) | Open on a real place, with Spawn point instead of the drawn map | 2026-12-03 |
| [0016](0016-link-previews-from-the-worker.md) | Link previews from the Worker, with a stored picture | 2026-12-04 |
| [0017](0017-a-preview-for-every-pull-request.md) | A preview for every pull request | 2026-12-04 |
| [0018](0018-host-on-a-subdomain-of-tiberiusgh-com.md) | Host on a subdomain of tiberiusgh.com | 2026-12-04 |
| [0019](0019-count-page-views-with-cloudflare-web-analytics.md) | Count page views with Cloudflare Web Analytics | 2026-12-04 |
| [0020](0020-cheat-codes-with-three-gta-vi-hud-icons.md) | Cheat codes, with three GTA VI HUD icons | 2026-12-04 |

## Adding a record

Copy the shape of an existing file and give it the next number. Add it in the same pull request as the change it explains, and list it in the table above.

Each record has:

- **Status:** Accepted, or Superseded by a later record. Records aren't edited after the fact; a changed decision gets a new record that supersedes the old one.
- **Context:** the situation and the constraints that forced a choice.
- **Decision:** what we chose.
- **Alternatives:** what we turned down and why.
- **Consequences:** what follows from it, good and bad.
