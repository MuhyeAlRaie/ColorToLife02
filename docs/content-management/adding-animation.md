# Adding an Animation

## Animation categories

| Id | Meaning | Typical use |
| --- | --- | --- |
| `idle` | Breathing, bobbing, tail sway | Default everywhere |
| `walk` | Locomotion | Movement in viewer demos + game |
| `run` | Fast locomotion | Game sprint speed |
| `jump` | One-shot jump pose | Game jumps |
| `wave` | One-shot greeting | Viewer fun button |
| `dance` | Looping celebration | Viewer fun button |
| `celebrate` | One-shot victory | Game completion |

## Path A — skeletal clips (GLB characters)

1. In Maya/Blender, animate on the character's existing rig/skeleton
   (same skeleton as the export, no re-rigging).
2. Export each clip (or one timeline with named ranges) inside the character
   GLB. Clip names must match the ids above (case-insensitive:
   `Idle`, `Walk`, ...).
3. The engine picks clips up automatically
   (`createClipUpdate` in `src/lib/engines/character-factory.ts`) and
   cross-fades between them (0.2 s). Register which animations exist in the
   character's `animations` array — only listed ones appear as buttons.
4. `loop` in the config only drives the UI; looping itself comes from the
   clip's flag in the GLB (set Loop on `idle/walk/run/dance`, No Loop on
   `jump/wave/celebrate`).

Characters that do not support every animation: register only the ones that
exist. During gameplay the clip animator falls back gracefully
(`run → walk → idle`) when a clip is missing. Procedural body-part animation
(wing flaps, flame flicker) still runs when body parts exist but no clips
were exported.

## Path B — procedural animation (built-in characters)

Built-in characters animate through `createProceduralUpdate` in
`src/lib/engines/character-factory.ts`, which drives whichever parts exist:

| Part | idle | walk/run | jump | dance |
| --- | --- | --- | --- | --- |
| `body` | slow bob | bob + lean | squash | bounce + tilt |
| `legs` | still | alternate swing | tuck | tucked |
| `tail` | slow wag | fast wag | still | wide wag |
| `wings` | gentle flap | strong flap | raised | fast flap |
| `flames` | flicker | strong flicker | big flare | flicker |

To add a new procedural animation id:

1. Extend `ProceduralAnimationId` in `src/lib/config/types.ts`.
2. Add a branch in `createProceduralUpdate` (use `animTime` for one-shots,
   `elapsed` for loops).
3. Add its duration to `ANIM_DURATION` (`Infinity` for loops).
4. Add a localized label and register it in the characters that support it.
5. Test in the viewer (`#/character?id=...`): play it, pause it, reset.

## Registering an animation on a character

In `src/lib/config/characters.ts`, the shared `ALL_ANIMS` list covers the
full standard set. For a character that supports only a subset:

```ts
animations: [
  ALL_ANIMS[0], // idle
  ALL_ANIMS[1], // walk
  ALL_ANIMS[6], // celebrate
]
```

## Transitions

- GLB path: automatic cross-fade (0.2 s) handled by the clip animator.
- Procedural path: every frame resets toward the base pose first, so
  switching animations never leaves stuck rotations; one-shots return to
  `idle` automatically when their duration elapses.

## Preview, test, publish

1. `#/character?id=...` — play/pause/reset every animation.
2. `#/game?id=my-character-adventure` — walk, run, jump; confirm the
   completion celebration uses `celebrate`.
3. Validation checklist, bump SW version, publish.
