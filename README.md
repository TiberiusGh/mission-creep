# Mission Creep

> Turn anything into a mission.

**Try it:** https://mission-creep.tiberiusgh.com

Make a plan, a chore or an inside joke look like a mission from an open-world game: a pin on a real map and a mission card with a title, a tag line and a briefing. Save it as a picture, or send it as an invite link that friends open on their phones.

![The editor on a big screen: the form on the left, the live preview of a Story image on the right](docs/screenshots/editor.png)

| The editor on a phone | The invite page a friend opens |
|---|---|
| <img src="docs/screenshots/editor-phone.png" alt="The editor on a phone: the picture on top, the Card, Map and Style tabs below" width="300"> | <img src="docs/screenshots/invite-phone.png" alt="The invite page on a phone: a night map of Miami Beach with the pin, the mission card and game-style prompts" width="300"> |

## What you can do

- **Write the mission:** a title, a tag line, a short briefing, and a photo or initials for the portrait. The editor opens on one of ten preset missions.
- **Put it on a real map:** search an address, pick a random place, or press Spawn point to drop the pin where you are. Day or night.
- **Save or share the picture:** Story (1080×1920), Post (1080×1080) or Wide (1920×1080), as a PNG.
- **Send an invite link:** friends see the mission on a live map, with the distance and directions. In chats, the link shows a picture of the mission.
- **Play it with a controller:** the editor and the invite page both work with a game controller.
- **Find the cheat codes:** About has a hint. One of them is your pay day.

## How it works

```mermaid
flowchart LR
    browser["Browser<br/>editor and invite page"]
    subgraph cloudflare["Cloudflare"]
        files["Static files<br/>HTML, JS, CSS, fonts"]
        worker["Worker<br/>invite API and pages"]
        database[("D1 database<br/>invites")]
    end
    openFreeMap["OpenFreeMap<br/>map tiles"]
    photon["komoot Photon<br/>address suggestions"]

    browser -- "pages" --> files
    browser -- "/api/*, /i/*, unknown" --> worker
    worker --> database
    browser --> openFreeMap
    browser --> photon
```

- **The picture is drawn in the browser.** A pure, tested `layout()` works out where everything goes, and `draw` paints it on a canvas at full size. The preview is that same canvas, so what you see is what you save.
- **The maps** are OpenStreetMap data from OpenFreeMap, drawn by MapLibre in our own style.
- **Invites** are stored by a small Cloudflare Worker in a D1 database. The Worker also writes each invite's link preview into the page, and answers broken links with a real 404.
- **Private by design:** no accounts and no cookies. A photo leaves the device only in an invite link you create.
- **Shipping:** every pull request gets its own preview with its own database. A push to `main` deploys once lint, tests and the build pass.

## Built with

React 19 and TypeScript (strict), Vite, Canvas 2D, MapLibre GL, Vitest, ESLint and Prettier, Cloudflare Workers and D1, GitHub Actions.

## Run it locally

```sh
pnpm install
pnpm db:migrate:local   # once: creates the local invites table
pnpm dev                # http://localhost:5173, with the Worker and a local database
```

Also: `pnpm test`, `pnpm lint`, `pnpm format`, `pnpm build` and `pnpm preview`.

## Read more

- [The spec](docs/spec.md): scope, the mission model, rendering, look and feel, conventions and the roadmap
- [Decision records](docs/adr/README.md): why things are the way they are
- [Design canvas](design/canvas/README.md): every design round, including the options turned down
- [Security](SECURITY.md): how to report a problem

## Legal

Not legal advice. Mission Creep is an independent, fan-inspired project. It is not affiliated with, endorsed by or connected to Rockstar Games or Take-Two Interactive.
