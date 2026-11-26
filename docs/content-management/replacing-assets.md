# Replacing and Updating Assets

Safe procedures for swapping content without breaking references. The golden
rule everywhere: **keep the id, swap the content behind it**.

## Identity map

| Asset | Identity | Lives in |
| --- | --- | --- |
| Character | `characterId` | `characters.ts`, referenced by worksheets/activities/games |
| Worksheet | `worksheetId` + strip `code` | `worksheets.ts`, `regions.ts` (generated) |
| Animation | animation id per character | character config |
| Audio | track id | `audio.config.ts` |
| Environment | `environmentId` | `environments.ts` |
| Game | `gameId` | `games.ts` |
| Book | book id | `books.ts` |
| Thumbnail | path on the asset | config entry that references it |

## Replacing a character model

1. Keep the `characterId` and all `colorableParts` mesh names identical.
2. Drop the new GLB over the old path (or keep the procedural builder).
3. Verify mesh names in the new model match the registered `mesh` values
   (any mismatch silently falls back to default colors for that part).
4. `#/character?id=<id>` → scan its worksheet → colors must land on the
   same parts as before.
5. If a mesh was renamed, update `colorableParts` in the same commit.

## Replacing a worksheet

1. Edit the drawing in `tools/generate_worksheets.py` under the SAME sheet
   key (id and `code` unchanged).
2. `npm run assets` — regenerates print/preview/photos/thumbnail AND
   `regions.ts`.
3. If regions changed shape but kept their ids, nothing else to update.
   If you added/removed a region: update the sheet's `regionMap` in
   `worksheets.ts` and the character's `colorableParts` in the same commit.
4. Re-test: upload the sample photo → every region recognized.
5. Old printed sheets: after changing a drawing, also verify the strip code
   still decodes (it will, while `code` is unchanged).

## Replacing an animation

- GLB: replace the clip inside the GLB with the same clip name.
- Procedural: edit the branch in `createProceduralUpdate`.
- Never remove an animation that a game relies on (walk/run/jump are used by
  gameplay every frame).

## Replacing audio

1. Overwrite the file at the same path, or add a new file and update `src`
   in `audio.config.ts`.
2. If the id changes, update every reference in the same commit.
3. Confirm nothing downloads when the config entry is removed.

## Replacing an environment

Keep the `environmentId`; tune colors/props inside
`environment-builder.ts` or the config entry. Games keep working unchanged.

## Updating thumbnails

Thumbnails are plain files — overwrite the PNG at the same path
(`public/assets/thumbnails/<name>.png`). For worksheet thumbnails prefer
regenerating with `npm run assets` so the colored version matches the
current drawing.

## Removing obsolete assets

1. Search the config folder for the id/path first:
   `rg "<asset-id>" src/lib/config/`
2. Remove the catalog entry AND all references (activity → worksheet →
   character chain), then delete the files.
3. Never delete a file whose path is still referenced — that breaks the
   page with a missing image at runtime.
4. Unpublished template entries (e.g. `panda-gltf-template`) may stay in the
   catalog as documentation — their files may not exist yet; the engine
   handles missing GLBs gracefully.

## Avoiding broken links

- Config entries reference paths under `/public/...` — after any delete,
  run `rg "<file-name>" src/ public/` to prove zero references remain.
- `npm run lint && npx tsc --noEmit` catches config-shape breaks.
- The generated `regions.ts` must never be edited by hand — regenerate it.

## Testing previous activities after updates

Before publishing any content change:

1. Open every activity listed in `activities.ts` (published ones).
2. For each: preview image loads → scan sample photo → colors correct →
   viewer plays animations → game starts with the scanned character.
3. Run the [validation checklist](validation-checklist.md).
