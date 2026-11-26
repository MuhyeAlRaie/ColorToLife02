# Adding a New Environment

Environments are lightweight procedural worlds used by the 3D viewer and the
adventure game. They are pure configuration — no modeling tools required.

## Registering an environment

`src/lib/config/environments.ts`:

```ts
{
  id: 'desert-dunes',
  name: { en: 'Desert Dunes', ar: 'كثبان الصحراء' },
  skyColor: '#FFE0B2',
  groundColor: '#FFE082',
  fogColor: '#FFE0B2',
  fogDensity: 0.012,
  propSet: 'rocks',
  groundRadius: 30,
}
```

| Field | Meaning |
| --- | --- |
| `id` | unique, referenced by characters, activities and games |
| `skyColor` | scene background |
| `groundColor` | ground disc color |
| `fogColor` / `fogDensity` | exponential fog (0.008 far/open, 0.02 cozy/closed) |
| `propSet` | `trees` \| `rocks` \| `flowers` \| `stars` \| `bubbles` |
| `groundRadius` | arena size — 30 for viewer scenes, ~70 for the game |

## Prop sets

Built in `src/lib/engines/environment-builder.ts` (`buildEnvironment`):

- `trees` — trees + scattered rocks (default game world)
- `rocks` — boulders + one volcano (dinosaur worlds)
- `flowers` — flowers + a few trees (gardens)
- `stars` — glowing stars + planets (space)
- `bubbles` — translucent bubbles + seaweed cones (underwater)

### Adding a new prop set

1. Add the id to the `propSet` union in `src/lib/config/types.ts`.
2. Add a `case` in `buildEnvironment` building the props from simple
   geometry (spheres, cones, dodecahedrons). Keep every prop under ~500
   triangles; place them between `R*0.3` and `R*0.85` from the center so the
   playable middle stays clear.
3. Keep materials `MeshStandardMaterial` with roughness ≥ 0.8 (cheap on
   mobile GPUs).

## Linking an environment

- **Character viewer**: set `environmentId` on the character
  (`src/lib/config/characters.ts`).
- **Game**: set `environmentId` on the game config
  (`src/lib/config/games.ts`). For game worlds use `groundRadius: 60..70`
  so checkpoints (radius 14/28/42) and the portal fit inside.

## Testing

1. `#/character?id=<character>` — the environment renders behind the
   character; rotate the camera fully and check the ground has no gaps.
2. `#/game?id=my-character-adventure` — walk to the arena edge; the character
   must be stopped by the boundary, never walk off the ground disc.
3. Test on a low-end phone (or DevTools 4x CPU throttle): prop count should
   keep the scene at 60 fps.
4. Validation checklist, publish.
