# Vortigate Reseller & Commercial Deployment Guide

**Internal document — not a public website page.**
Audience: Vortigate commercial team packaging, selling, customizing,
deploying and supporting client versions of the platform.

---

## 1. Target customer segments

| Segment | Typical fit | Notes |
| --- | --- | --- |
| Schools & kindergartens | Package B/C | Curriculum-aligned worksheets |
| Nurseries | Package A/B | Simple characters, big buttons |
| Educational centers | Package B/C | Multi-activity library |
| Museums | Package C/D | Exhibition content, learning stations |
| Children's activity centers | Package C | Birthday/event modes |
| Retail & family entertainment | Package C/D | Kiosk hardware pairing |
| Educational publishers | Package B + licensing | Worksheets from publisher IP |
| Event organizers | One-off Package C | Short deployment windows |
| Government educational initiatives | Package D | Arabic-first, scale deployments |
| Corporate family events | Package C (one-off) | Branded for the event |

## 2. Product packages

**Package A — Branded Platform**
Client logo, colors, platform name, homepage content, contact information,
basic content selection from the existing library.

**Package B — Educational Platform** (A +)
Custom coloring worksheets (client topic/IP), selected 3D characters,
educational activities, basic games, language customization.

**Package C — Interactive Experience** (B +)
Custom 3D characters, custom animations, custom environments, AR
experiences, customized gameplay.

**Package D — Complete Institutional Solution**
Full white-label experience, custom educational content, multiple activities
and games, AR experiences, optional interactive displays and hardware,
deployment, staff training, support and maintenance.

> Pricing: the framework below is intentional. Vortigate fills in prices per
> scope, market and segment. Do NOT publish fixed prices to clients without
> internal approval.

## 3. Pricing framework

Price every project across six buckets:

1. **One-time implementation fee** — base platform branding + build + deploy
   (A: minimal, D: full).
2. **Custom content production** — priced per unit:
   worksheets, 3D characters, animation sets, environments, games, AR
   experiences, extra languages.
3. **Optional annual maintenance** — updates, fixes, compatibility sweeps,
   small content batches. Optional, not automatic.
4. **Hosting & domain** — GitHub Pages is free; custom domains/DNS are
   client-billed at cost; Vortigate-managed hosting is a separate line.
5. **Additional feature development** — anything beyond the packages
   (new game types, integrations, kiosk modes).
6. **Hardware & installation** — tablets, stands, learning stations,
   on-site setup, travel.

Quoting rules:

- Scope from the delivery workflow checklist below — never quote from a
  conversation alone.
- Source-code ownership changes the price materially (see delivery models).
- Maintenance is opt-in per client; recurring subscriptions are NOT imposed.

## 4. Client delivery workflow

1. Receive customer requirements (audience, content, languages, branding).
2. Identify the target audience (ages, RTL needs, accessibility).
3. Determine required activities from the catalog + new content.
4. Define branding and language requirements.
5. Select the appropriate package (A–D).
6. Prepare a proposal and quotation using the pricing framework.
7. Agree scope and deliverables in writing (content list, devices, support).
8. Create the client configuration (white-label guide).
9. Prepare client assets (logo, worksheets, characters, audio).
10. Customize the platform (config-only; avoid core forks).
11. Test all activities (validation checklist).
12. Test on the client's actual mobile devices.
13. Test camera and AR compatibility on those devices.
14. Deploy the client version (GitHub Pages or client hosting).
15. Connect the client's domain if requested.
16. Deliver documentation (developer guide only if in scope).
17. Train the client's team if included.
18. Provide agreed support (maintenance plan).

## 5. Delivery models

**Model 1 — Vortigate-Managed Deployment**
Vortigate maintains and updates the client version. Client gets a URL, not
source code.

**Model 2 — Client-Owned Deployment**
Client receives the agreed source code and deployment files. Requires a
contract defining: source ownership, usage rights, redistribution rights,
asset licensing (3D models and worksheets may be licensed, not sold), and
maintenance responsibilities.

**Model 3 — Custom Project Delivery**
Vortigate develops a customized version with specifically agreed features —
statement of work drives everything.

> Never assume source transfer. It is a negotiable, priced, contractual
> matter.

## 6. Client handover checklist

- [ ] Customized website deployed and reachable on the final URL
- [ ] Approved branding everywhere (header, PWA manifest, hero)
- [ ] Approved content (activities, worksheets, books, contact info)
- [ ] Mobile testing done on the client's devices (iOS + Android)
- [ ] Camera scanning tested on-site lighting conditions
- [ ] AR compatibility verified per device; fallback confirmed elsewhere
- [ ] PWA installation tested on client phones
- [ ] Deployment details documented (repo, branch, base path, domain)
- [ ] Domain configuration complete + HTTPS enforced
- [ ] User instructions (one-pager: print, color, scan, play)
- [ ] Developer documentation ONLY if included in the contract
- [ ] Support contact + response windows agreed
- [ ] License and ownership terms signed (assets + source)

## 7. Maintenance & updates

- **Fixes**: validate against the checklist, patch the shared core, rebuild
  ALL client versions from the shared core (that is the point of white
  label).
- **Shared feature updates**: develop once, rebuild clients, never fork the
  core for one client unless Model 3 explicitly says so.
- **New content per client**: content guides keep additions mechanical;
  batch client content into quarterly drops.
- **Compatibility sweeps**: test the latest Chrome (Android), Safari (iOS)
  and one low-end Android per quarter.
- **Versioning**: `public/sw.js` carries `vortigate-vN`. Client builds
  append the client id (`vortigate-v7-clienta`) so caches never collide
  across client domains.
- **Release strategy**: every release = checklist pass → SW version bump →
  rebuild clients → deploy → verify update toast on one device per client.
- **Rollback**: keep the previous `out/` artifact per client; redeploy it to
  roll back within minutes while investigating.
