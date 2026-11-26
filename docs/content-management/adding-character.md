# Adding a New Character

Two supported paths: a **GLB/GLTF model** prepared in Maya or Blender, or a
**procedural character** built in code. Both use the same registration and
the same `Character_*` mesh naming so scanned colors land on the right parts.

## Naming convention (mandatory)

Independently colorable meshes are named:

```
Character_Head   Character_Body   Character_Arms   Character_Legs
Character_Tail   Character_Wings  Character_Ears   Character_Accessories
```

Additional names (e.g. `Character_Belly`, `Character_Window`, `Character_Fins`)
are allowed — keep the `Character_` prefix and register them in the
character's `colorableParts`. Eyes, noses and other tiny details may be
non-colorable decoration.

## Path A — GLB character (Maya/Blender)

1. Model and UV-unwrap the character; separate every colorable part into its
   own mesh named per the convention above.
2. Assign one material per colorable part (simple base-color material);
   textures are preserved where present.
3. Rig + skin if you want skeletal animations. Export clips named
   `Idle`, `Walk`, `Run`, `Jump`, `Wave`, `Dance`, `Celebrate` (see
   [adding-animation.md](adding-animation.md)).
4. Optimize for mobile: ≤ 30k triangles, ≤ 4 materials, textures ≤ 1024px,
   embed textures into the GLB.
5. Export **glTF Binary (.glb)**, Y-up.
6. Save to `public/assets/characters/<category>/<character-id>.glb`
   (e.g. `public/assets/characters/animals/panda-main.glb`).
7. Register in `src/lib/config/characters.ts`:

```ts
{
  id: 'panda-main',
  name: { en: 'Panda', ar: 'الباندا' },
  source: 'gltf',
  glbPath: '/assets/characters/animals/panda-main.glb',
  category: 'animals',
  colorableParts: [
    { mesh: 'Character_Head', region: 'head', defaultColor: '#FFFFFF',
      label: { en: 'Head', ar: 'الرأس' } },
    // ...one entry per colorable mesh
  ],
  animations: ALL_ANIMS,          // same import as the built-in characters
  environmentId: 'sunny-garden',
  thumbnail: '/assets/thumbnails/activity-panda-001.png',
}
```

Rules: `id` must be unique; every `region` must match a region id that a
worksheet will produce (see `regions.ts`); `region` → mesh mapping must be
1:1 inside this character. If the GLB is missing at runtime the engine falls
back to a neutral placeholder capsule — the site keeps working.

## Path B — procedural character (code)

Add a builder in `src/lib/engines/character-factory.ts`:

```ts
function buildPanda(colors: Record<string, string>): { group: THREE.Group; parts: RigParts } {
  const c = (region: string, fallback: string) => colors[region] ?? fallback
  const group = new THREE.Group()
  const parts: RigParts = { legs: [], wings: [], ears: [], flames: [], accessories: [] }

  const body = mesh(new THREE.SphereGeometry(1, 20, 16), c('body', '#FFFFFF'), 'Character_Body', 'body')
  body.scale.set(0.9, 1.0, 0.8)
  body.position.y = 1.0
  group.add(body)
  // ... head, ears (cones), legs (cylinders)
  addEyes(0.5, 1.8, 0.24, group)
  parts.body = body
  addShadowBlob(group, 0.8)
  return { group, parts }
}
```

Register it in `BUILDERS` at the bottom of the factory:

```ts
const BUILDERS = { 'panda-main': buildPanda, /* ... */ }
```

The second argument of `mesh(geo, color, name, region)` sets `userData.region`
— this is what color application matches on. Every colorable mesh MUST set
it. Reuse the existing builders (dinosaur/cat/rocket/fish/butterfly) as
templates; keep triangle counts low (spheres at 16-22 segments are enough).

## Connect the character to content

1. **Worksheet**: add/choose a worksheet whose `regionMap` maps every region
   to this character's meshes (see adding-worksheet.md).
2. **Activity**: register an activity in `src/lib/config/activities.ts`
   with `characterId: '<id>'`, plus a square thumbnail at
   `public/assets/thumbnails/`.
3. **Environment**: set `environmentId` to an entry in
   `src/lib/config/environments.ts`.
4. **Animations**: list them in `animations` (procedural ids are
   `idle walk run jump wave dance celebrate`; the procedural animator adapts
   to whatever body parts exist).

## Preview, test, publish

1. `npm run dev` → `#/character?id=<id>`: rotate, zoom, play every animation.
2. Scan its worksheet (upload the sample photo) → colors must land on the
   right parts.
3. `#/game?id=my-character-adventure` — the character must walk, jump and
   keep colors.
4. Run the [validation checklist](validation-checklist.md), then publish.
