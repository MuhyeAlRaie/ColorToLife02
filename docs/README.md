# Vortigate Platform — Documentation Index

Welcome to the Vortigate Interactive Coloring, 3D, AR & Educational Gaming
Platform. Everything here is written for the developers who maintain,
customize, duplicate and resell the platform. There is **no backend, no CMS
and no database**: all content lives in source code, configuration files and
asset folders, and every task below is a repeatable source-code procedure.

## Start here

| Guide | What it covers |
| --- | --- |
| [Developer Guide](developer-guide/README.md) | Project structure, local setup, run/build, safe updates, troubleshooting |
| [Deployment Guide (GitHub Pages)](deployment-guide/README.md) | Static export, repository subpath, custom domain, HTTPS camera notes |
| [Maintenance Guide](maintenance-guide/README.md) | Fixing issues, updates, performance, versioning, release management |

## Content management (per-task guides)

| Guide | What it covers |
| --- | --- |
| [Adding a Character](content-management/adding-character.md) | Maya/Blender prep, Character_* naming, registration, GLB or procedural |
| [Adding a Worksheet](content-management/adding-worksheet.md) | Drawing regions, generating print/preview/masks, scanner wiring |
| [Adding an Animation](content-management/adding-animation.md) | Clip naming, registration, loops/transitions, characters without clips |
| [Adding Audio](content-management/adding-audio.md) | Formats, folders, optional music files, synth sound effects |
| [Adding an Environment](content-management/adding-environment.md) | Environment config, prop sets, linking to viewer/game |
| [Adding a Game](content-management/adding-game.md) | Game registration, objectives, controls, completion |
| [Adding a Category](content-management/adding-category.md) | Explore filters, localized titles, ordering |
| [Adding a Language](content-management/adding-language.md) | Translation files, RTL/LTR, testing |
| [Replacing / Updating Assets](content-management/replacing-assets.md) | Safe swaps, keeping references intact, regression testing |
| [Content Validation Checklist](content-management/validation-checklist.md) | Publish gate — run before every release |

## Business guides

| Guide | What it covers |
| --- | --- |
| [White Label Guide](white-label-guide/README.md) | Client configurations, branding isolation, building a client version |
| [Reseller Guide](reseller-guide/README.md) | Internal commercial guide: packages, pricing framework, delivery workflow |

## Where things live

```
/public/assets/...            all runtime assets (worksheets, characters, audio, books)
/src/lib/config/              ALL content configuration (activities, characters, ...)
/src/lib/scanner/             worksheet scanning + color extraction pipeline
/src/lib/engines/             3D viewer, AR, game engine, audio
/src/components/views/        page views (SPA over hash routes)
/tools/generate_worksheets.py worksheet + region-mask generator
/tools/generate_branding.py   PWA icons, logo, book covers
/docs/                        this documentation
```

Golden rule: **if a child can see it or scan it, it is registered in
`/src/lib/config/` — never hardcode content inside components.**
