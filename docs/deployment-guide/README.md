# Deployment Guide — GitHub Pages

The platform is a static, backend-free app. This guide deploys it to GitHub
Pages (works identically for any static host).

## 0. What you need

- The repository with this project.
- Node.js 20+ installed.
- Decision: **user/organization site** (`https://<user>.github.io/`) or
  **project site** (`https://<user>.github.io/<repo>/`).

## 1. Configure the base path (project sites only)

For a project site, set the base path at build time:

```bash
NEXT_PUBLIC_BASE_PATH=/<repo>
```

Example: repo `color-platform` under user `vortigate`:

```bash
NEXT_PUBLIC_BASE_PATH=/color-platform npm run build:static
```

For a user/organization site, omit `NEXT_PUBLIC_BASE_PATH` entirely.

The code reads the base path everywhere through `assetPath()` in
`src/lib/router.ts` and registers the service worker with the matching
scope — no manual URL editing is needed.

## 2. Build the static export

```bash
npm ci
NEXT_PUBLIC_BASE_PATH=/<repo> npm run build:static
```

Output lands in `./out/`:

- `out/index.html` — the SPA
- `out/manifest.webmanifest` — generated from the active client config
- `out/sw.js`, `out/offline.html`, `out/icons/`, `out/assets/`
- `out/<route>/index.html` — fallback HTML files for every hash-route

No server runtime is produced; nothing reads a database or API.

## 3. Publish with GitHub Pages

### Option A — deploy from a branch (simplest)

```bash
cd out
git init
git checkout -b gh-pages
git add -A
git commit -m "Deploy"
git remote add origin https://github.com/<user>/<repo>.git
git push -f origin gh-pages
```

Then in the repository: **Settings → Pages → Source: Deploy from a branch →
Branch: gh-pages → /(root)** → Save.

### Option B — GitHub Actions

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to GitHub Pages
on:
  push:
    branches: [main]
permissions:
  contents: read
  pages: write
  id-token: write
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm ci
      - run: npm run build:static
        env:
          NEXT_PUBLIC_BASE_PATH: /${{ github.event.repository.name }}
      - uses: actions/upload-pages-artifact@v3
        with:
          path: out
  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

## 4. Verify the deployment

- Open `https://<user>.github.io/<repo>/` — the home page loads.
- Navigate with the menu; URLs change like `/#/explore` — refresh anywhere:
  no 404 (hash routes never hit the server).
- Download + Print a worksheet.
- Open **Scan** on a phone → camera permission → capture: camera requires
  HTTPS, which GitHub Pages provides.
- Run one scan with a bundled sample photo on desktop.
- Check the manifest: DevTools → Application → Manifest shows the client
  name and theme color.
- Install the PWA (Chrome: install icon in the address bar; iOS Safari:
  Share → Add to Home Screen).

## 5. Custom domain

1. Add a `CNAME` file at the repository root (or in `public/` so it is
   copied into `out/` automatically) containing exactly:
   `platform.example.com`
2. In **Settings → Pages → Custom domain**, enter the same domain and save.
3. At your DNS provider add:
   - `CNAME platform → <user>.github.io.` for subdomains, or
   - four `A` records for apex domains: `185.199.108.153`, `185.199.109.153`,
     `185.199.110.153`, `185.199.111.153`.
4. Wait for the DNS check to pass, then enable **Enforce HTTPS**.
5. Rebuild WITHOUT `NEXT_PUBLIC_BASE_PATH` (custom domains sit at the root).

## 6. Updating a deployment

1. Make changes, run the validation checklist, bump `VERSION` in
   `public/sw.js` (e.g. `vortigate-v1` → `vortigate-v2`).
2. Rebuild and push `out/` again (Option A) or merge to main (Option B).
3. Visitors get the "new version available" toast and refresh into the new
   version. Offline users keep the last cached version until they reconnect.

## 7. Client (white label) deployments

Set the client id during the build so branding, contact details and the PWA
manifest are generated for that client:

```bash
NEXT_PUBLIC_CLIENT_ID=client-a NEXT_PUBLIC_BASE_PATH=/client-a npm run build:static
```

Full procedure: [White Label Guide](../white-label-guide/README.md).

## 8. Known constraints

- Camera scanning works only on HTTPS (or localhost). GitHub Pages is HTTPS.
- WebXR AR requires an ARCore-capable Android browser; desktops show the 3D
  viewer fallback automatically.
- Everything offline is limited to what the service worker actually cached;
  do not advertise full offline gameplay.
