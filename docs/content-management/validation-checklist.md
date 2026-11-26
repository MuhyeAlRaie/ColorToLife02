# Content Validation Checklist — run before EVERY publish

Print or keep this open. Every line must pass. If any line fails, fix and
restart the checklist — do not publish partial work.

## File & configuration integrity

- [ ] `npm run lint` passes with zero errors.
- [ ] `npx tsc --noEmit` passes with zero errors.
- [ ] `npm run assets` was run if any drawing changed — `regions.ts` is fresh.
- [ ] No hand edits inside `src/lib/config/regions.ts`.
- [ ] Every new asset file exists at the exact path referenced in config.
- [ ] All ids unique (`rg` the new id across `src/lib/config/` — one hit per
      definition, others are references).
- [ ] Every `regionMap` value in the worksheet matches a `colorableParts`
      mesh of the linked character.

## Public website

- [ ] All pages load: Home, Explore, Worksheets, How It Works, Scan, Games,
      Books, Services, About, Contact.
- [ ] All navigation works (header, mobile menu, footer, hash deep links,
      browser refresh on every route — no 404).
- [ ] Language switch EN ⇄ AR works on every page; RTL flips correctly.
- [ ] Worksheet **Download** saves the print PNG; **Print** opens the print
      dialog with the full-page image.
- [ ] WhatsApp buttons open `wa.me` with prefilled text (book + quantity).
- [ ] Contact form opens a mailto draft with name/email/message — no fake
      success message exists anywhere.
- [ ] No technology/library/framework names appear on public pages.
- [ ] Responsive: 390px (phone), 768px (tablet), 1440px (desktop).
- [ ] Footer sticks to the bottom on short pages and pushes down on long
      ones.

## Coloring experience

- [ ] Camera permission prompt appears; **rear camera** used on phones.
- [ ] Camera denial shows the friendly error and offers upload.
- [ ] Upload path works (PNG/JPG/HEIC-exported).
- [ ] "Try a sample photo" runs the real pipeline and identifies the sheet.
- [ ] Worksheet identification: correct sheet id; wrong-sheet case warns.
- [ ] Color extraction: every region chip shows the crayon color; confidence
      displayed; uncolored parts keep defaults with the warning text.
- [ ] Low-confidence / no-markers / not-recognized cases all show their
      specific message and offer retry.
- [ ] Result screen offers View 3D / Launch AR / Play Game and persists the
      customization (reload keeps it — LocalStorage).

## 3D viewer

- [ ] Model/character loads with no console errors.
- [ ] Scanned colors applied to the correct parts.
- [ ] Rotate (drag), zoom (wheel/pinch) work; controls feel right on touch.
- [ ] Every registered animation plays, pauses and resets; one-shots return
      to idle.

## AR

- [ ] On a WebXR-capable device: session starts, character places on a
      surface, rotate/scale buttons work, animations play, exit returns
      cleanly.
- [ ] On non-supported devices: NO AR button shown — fallback panel with
      the honest message + Open the 3D Viewer.

## Games

- [ ] My Character Adventure: full loop on desktop (WASD/arrows + Space) —
      collect all stars, pass checkpoints, portal, completion screen.
- [ ] Same loop on mobile with joystick + jump.
- [ ] Character colors preserved in gameplay (scan first, then play).
- [ ] Rock collision respawns at the last checkpoint; pause/resume works.
- [ ] Color Match and Memory mini-games fully playable, scores + restart.

## PWA

- [ ] Manifest loads with the client name, icons and theme color.
- [ ] Install works (Android/Chrome install prompt or iOS Safari A2HS).
- [ ] `VERSION` in `public/sw.js` was bumped for this release.
- [ ] Offline: with the site visited before, airplane mode still serves the
      shell + cached pages and shows `offline.html` for uncached ones.
- [ ] Update toast appears for returning visitors after the version bump.

## Privacy

- [ ] No image ever leaves the device (network tab stays empty during a
      scan).
- [ ] LocalStorage holds only: language, last scan, per-character
      customization, audio mute.
- [ ] No accounts, no trackers, no external calls beyond own assets.

## Documentation

- [ ] Any new procedure is documented under `/docs` with exact paths and
      examples matching the real code.
- [ ] Docs cross-links still point at existing files.
