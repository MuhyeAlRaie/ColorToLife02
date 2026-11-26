# Vortigate — Interactive Coloring, 3D, AR & Educational Gaming Platform

**Color It. Bring It to Life. Play With It.**
**لوّنها، شاهدها تتحرك، والعب معها.**

A complete, mobile-first, **100% frontend** platform: children print free
coloring worksheets, color them, scan them with a phone camera, and their
exact colors flow into a 3D character they can rotate, place in AR (on
supported devices) and play real games with.

- No backend, no database, no accounts, no CMS — ever.
- Deploys as a static site to GitHub Pages.
- Installable as a PWA with offline fallback for cached content.
- White-label ready (`NEXT_PUBLIC_CLIENT_ID`).
- English + Arabic with automatic RTL.

## Quick start

```bash
npm install
npm run dev          # http://localhost:3000
```

Try the core loop on desktop: **Scan & Bring to Life → pick a sheet →
"Try a sample photo" → the real pipeline extracts the colors → View in 3D →
Play Game.**

## The journey

1. Pick an activity, download/print its worksheet (free).
2. Color the printed page with any crayons.
3. Open the platform on a phone: rear camera scan or photo upload.
4. The scanner detects the page corner markers, straightens it
   (perspective correction), decodes the printed worksheet-ID strip and
   extracts the color of every registered region — 100% on-device.
5. The colors apply to the exact 3D character parts; rotate, zoom, play
   animations.
6. Launch AR on supported devices, or play **My Character Adventure** — a
   real collect-and-run game using the character the child colored.

## Repository map

| Path | What |
| --- | --- |
| `src/lib/config/` | all content configuration (activities, characters, worksheets, games, books, clients) |
| `src/lib/scanner/` | camera + marker detection + homography + color extraction |
| `src/lib/engines/` | 3D viewer, AR, game engine, audio, character factory |
| `src/components/views/` | all public pages (hash-routed SPA) |
| `public/assets/` | worksheets, thumbnails, books, branding, optional audio |
| `tools/` | Python generators: worksheets + region masks, branding |
| `docs/` | full developer, white-label, reseller and deployment guides |

## Documentation

Start at **[docs/README.md](docs/README.md)**:

- Developer guide (setup, workflow, troubleshooting)
- Deployment to GitHub Pages (base path, custom domain)
- Content guides: characters, worksheets, animations, audio, environments,
  games, categories, languages, asset replacement, validation checklist
- White Label + Reseller (internal commercial guide)
- Maintenance & troubleshooting

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | local dev server |
| `npm run lint` | ESLint |
| `npx tsc --noEmit` | type check |
| `npm run build` | server build (managed previews) |
| `npm run build:static` | static export to `./out` for GitHub Pages |
| `npm run assets` | regenerate worksheets, regions, icons, covers |

## Environment variables (build time)

| Variable | Meaning |
| --- | --- |
| `NEXT_PUBLIC_CLIENT_ID` | active white-label client (`vortigate`, `client-a`, ...) |
| `NEXT_PUBLIC_BASE_PATH` | GitHub Pages subpath (`/<repo>`) |
| `NEXT_PUBLIC_OUTPUT=export` | static export mode (used by `build:static`) |

## Privacy by design

Photos are processed locally and never uploaded. LocalStorage holds only
language preference, last scan and per-character customizations. No
accounts, no tracking, no external calls.

---

Built and maintained by **Vortigate**.
