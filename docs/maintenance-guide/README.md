# Maintenance Guide & Troubleshooting

## Daily development

```bash
npm run dev            # local dev server (http://localhost:3000)
npm run lint           # must pass before commit
npx tsc --noEmit       # type safety
```

Check `dev.log` at the project root when the dev server misbehaves; most
issues appear there first (module not found, compile errors).

## Fixing issues (triage tree)

**A visual/content bug** → fix the view or config → lint + typecheck →
re-verify in the browser (walk the
[validation checklist](../content-management/validation-checklist.md) for the
affected flow only).

**A scanner bug** → reproduce with the bundled sample photos first
(`#/scan?sheet=<id>` → Try a sample photo). Samples exercise markers,
homography, strip decoding and extraction deterministically. Fix in
`src/lib/scanner/`, re-run both sample variants (palette + alt), then a real
phone scan.

**A 3D/game bug** → check the engine files in `src/lib/engines/`; dispose
paths matter (every geometry/material must be disposed — see `dispose()` in
each engine class) or memory grows on long sessions.

**A PWA/caching bug** → service worker logic is in `public/sw.js`. During
development, unregister SW + clear caches from DevTools → Application, or
bump `VERSION`. Never cache-bust by editing cached files in place without a
version bump — visitors keep the old copy.

## Updating shared platform features

1. Branch → implement → lint/typecheck → local QA (checklist subset).
2. Bump `VERSION` in `public/sw.js`.
3. Update any `/docs` procedure the change affects — docs must match code.
4. Rebuild every client version from the shared core (white-label promise).
5. Deploy per [Deployment Guide](../deployment-guide/README.md).

## Performance maintenance

- **Images**: worksheets print at 1654x2336 (needed for print quality);
  previews and thumbnails are small — never reference the print file in UI.
- **3D models**: keep GLBs ≤ 30k triangles, textures ≤ 1024px. The engine
  clamps pixel ratio and disables shadows on low-end devices
  (`isLowEndDevice` in `three-setup.ts`) — do not remove this.
- **Lazy loading**: viewer/AR/game are React.lazy code-splits; three.js only
  downloads when a child opens those views. Keep new heavy deps out of
  eagerly-loaded views.
- **Audio**: synthesized by default; registered files lazy-load on gesture.
- Test on a real low-end Android per quarter (2GB RAM class).

## Browser compatibility matrix (maintained quarterly)

| Capability | Chrome/Android | Safari/iOS | Desktop |
| --- | --- | --- | --- |
| Site + PWA install | ✅ | ✅ (A2HS) | ✅ (Chrome/Edge) |
| Camera scanning | ✅ rear preferred | ✅ rear preferred | ✅ (upload path) |
| 3D viewer + games | ✅ | ✅ | ✅ |
| WebXR AR | ✅ ARCore devices | ❌ (viewer fallback) | ❌ (viewer fallback) |

Update this table in the docs when support changes; the app detects
capabilities at runtime and never shows dead buttons.

## Versioning & release management

- Platform releases: semantic-ish notes in the repo; the SW `VERSION` is the
  user-visible release marker.
- Client releases: `vortigate-vN-<clientid>`; keep per-client release notes.
- Rollback: redeploy the previous `out/` artifact (see reseller guide).
- Hotfix path: fix on main → bump version → rebuild affected clients →
  deploy; do not hot-patch one client's copy of a shared file.

## Common issues & fixes

| Issue | Cause | Fix |
| --- | --- | --- |
| Update toast loops | SW version not bumped or `skipWaiting` blocked | bump `VERSION`; verify `applyUpdate()` reloads |
| Stale assets after content change | cache-first SW | version bump + redeploy |
| Camera black on Android | another app holds the camera | close other apps; `stop()` runs on unmount — check for leaked `MediaStream` |
| Scan finds no markers on glossy print | glare/shadows | matte paper, diffuse light; detector needs solid black squares |
| Strip decodes wrong sheet | pages printed scaled down (`fit to page` off) | print at 100% / A4 |
| Region colors bleed between parts | region `exclude` list missing an overlap | fix generator shapes, rerun `npm run assets` |
| Character drifts in game | dt spikes when tab hidden | engine clamps dt (0.05s) — keep the clamp |
| Memory growth in viewer | missing dispose on unmount | check `dispose()` coverage for new scene objects |
| Hydration warnings | reading `window` during render | use `useSyncExternalStore` (see `router.ts`) |

## Long-term care

- Keep `tools/generate_worksheets.py` and `regions.ts` in lockstep — the
  scanner depends on their agreement.
- Re-run the full validation checklist for every major browser release.
- Review LocalStorage keys if new persistence is added (privacy: no personal
  data, ever).
