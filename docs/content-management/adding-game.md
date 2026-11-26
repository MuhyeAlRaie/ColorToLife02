# Adding a New Game

Games live in the catalog `src/lib/config/games.ts`. Two engines exist:

- `type: 'adventure3d'` — the full 3D collect-and-run engine
  (`src/lib/engines/game-engine.ts`, class `AdventureGame`).
- `type: 'colormatch'` / `type: 'memory'` — lightweight DOM mini-games
  (`src/components/views/ColorMatchView.tsx`, `MemoryView.tsx`).

## Registering an adventure3d game

```ts
{
  id: 'forest-quest',
  title: { en: 'Forest Quest', ar: 'مغامرة الغابة' },
  description: { en: 'Collect acorns in the deep forest.',
                 ar: 'اجمع البلوط في الغابة العميقة.' },
  type: 'adventure3d',
  environmentId: 'sunny-garden',
  characterId: 'any',          // 'any' = the child's scanned character
  collectibles: 12,            // stars to collect
  checkpoints: 3,              // respawn flags
  published: true,
  thumbnail: '/assets/thumbnails/activity-dinosaur-001.png',
}
```

| Field | Effect |
| --- | --- |
| `environmentId` | world (ground, sky, props) — use a large-radius environment |
| `characterId: 'any'` | uses the last scanned character (falls back to the dinosaur with defaults); a concrete id forces that character |
| `collectibles` | number of stars; collecting all opens the portal |
| `checkpoints` | respawn flags activated by walking through them |

Objectives are defined by the engine: **collect every star → portal opens →
reach the portal**. Rocks respawn the player at the last checkpoint. The
completion screen, restart, pause and HUD are automatic.

### Game view wiring

`src/components/AppRoot.tsx` routes `#/game?id=<id>` to `GameView`, which
reads the catalog entry, loads the character + scanned colors and mounts the
engine. New `adventure3d` games need **no new component** — catalog only.

## Adding a new mini-game type

1. Add the type to the `GameConfig['type']` union in
   `src/lib/config/types.ts`.
2. Create `src/components/views/<Name>View.tsx` following
   `ColorMatchView.tsx` (small screen first, big buttons, no text walls).
3. Register the catalog entry with your new type.
4. Add a routing branch in `AppRoot.tsx`:

```tsx
case '/games/<slug>':
  view = <MyGameView />
  break
```

5. Update `GamesView.tsx` if the navigation logic needs the new type.

## Rules for children's games

- No fail states that punish (no timers in the 3D game, scores only in
  mini-games).
- Minimum 44px touch targets; the joystick and jump button already comply.
- No reading required to play the 3D game — icons and shapes carry meaning.
- Preserve the scanned colors everywhere.

## Controls (already implemented)

- Desktop: WASD / arrows move, Space jumps.
- Mobile: left virtual joystick + right jump button (landscape recommended;
  a tip toast appears in portrait).

## Testing

1. Desktop: complete one full loop — collect all stars, pass all
   checkpoints, hit the portal, completion screen, restart.
2. Mobile: same loop with touch controls.
3. Scan a worksheet first and confirm the game uses those colors.
4. Checkpoint respawn: touch a rock, confirm respawn at the last checkpoint.
5. Validation checklist, publish.
